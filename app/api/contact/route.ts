import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import logger from "../../lib/logger";
import { validateAndSanitize, securityHeaders } from "../../lib/security";
import { buildContactEmail } from "../../lib/contactEmail";

export const runtime = "nodejs";

const TO = process.env.CONTACT_TO || "hello@shen-haoming.com";
const FROM = process.env.RESEND_FROM || "Shen Haoming <beth.t@example.com>";
const TOPICS = new Set(["technical", "website", "collaboration", "other"]);
const BUDGETS = new Set(["", "under_1k", "1k_5k", "5k_15k", "15k_plus", "not_sure", "contribution"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_HITS = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function clientIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

function withHeaders(res: NextResponse) {
  Object.entries(securityHeaders).forEach(([key, value]) => {
    res.headers.set(key, value);
  });
  return res;
}

function optionalField(value: unknown, max: number) {
  if (value == null || value === "") return "";
  if (typeof value !== "string") return null;
  const result = validateAndSanitize(value, max);
  if (!result.isValid) return null;
  return result.sanitized || "";
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    if (rateLimited(ip)) {
      logger.warn("Contact rate limited", { ip });
      return withHeaders(
        NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 })
      );
    }

    const body = await req.json();

    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return withHeaders(NextResponse.json({ ok: true }));
    }

    const name = validateAndSanitize(body.name, 80);
    const emailRaw = validateAndSanitize(String(body.email || "").toLowerCase(), 120);
    const message = validateAndSanitize(body.message, 4000);
    const topicRaw = typeof body.topic === "string" ? body.topic.trim() : "";

    if (!name.isValid || !emailRaw.isValid || !message.isValid) {
      return withHeaders(
        NextResponse.json(
          { error: name.error || emailRaw.error || message.error || "Invalid input" },
          { status: 400 }
        )
      );
    }

    const email = emailRaw.sanitized!;
    if (!EMAIL_RE.test(email)) {
      return withHeaders(NextResponse.json({ error: "Enter a valid email address" }, { status: 400 }));
    }

    if (!TOPICS.has(topicRaw)) {
      return withHeaders(NextResponse.json({ error: "Please choose what this is about" }, { status: 400 }));
    }

    const organisation = optionalField(body.organisation, 120);
    const involved = optionalField(body.involved, 1000);
    const launchDate = optionalField(body.launchDate, 32);
    const budgetRaw = typeof body.budget === "string" ? body.budget.trim() : "";

    if (organisation === null || involved === null || launchDate === null) {
      return withHeaders(NextResponse.json({ error: "One of the optional fields is too long" }, { status: 400 }));
    }

    if (!BUDGETS.has(budgetRaw)) {
      return withHeaders(NextResponse.json({ error: "Invalid budget range" }, { status: 400 }));
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      logger.error("RESEND_API_KEY is missing");
      return withHeaders(
        NextResponse.json({ error: "Mail is not configured yet. Please try again later." }, { status: 503 })
      );
    }

    const payload = {
      name: name.sanitized!,
      email,
      organisation: organisation || undefined,
      topic: topicRaw,
      launchDate: topicRaw === "website" ? launchDate || undefined : undefined,
      budget: topicRaw === "website" && budgetRaw ? budgetRaw : undefined,
      involved: topicRaw === "website" ? involved || undefined : undefined,
      message: message.sanitized!,
    };

    const emailBody = buildContactEmail(payload);
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: FROM,
      to: TO,
      replyTo: email,
      subject: emailBody.subject,
      html: emailBody.html,
      text: emailBody.text,
      attachments: [{
        filename: "monogram.gif",
        contentId: "portfolio-mark",
        contentType: "image/gif",
        content: await readFile(join(process.cwd(), "app/lib/email-monogram.gif")),
      }],
    });

    if (error) {
      logger.error("Resend send failed", { error: error.message });
      return withHeaders(NextResponse.json({ error: "Could not send. Please try again." }, { status: 502 }));
    }

    logger.info("Contact enquiry sent", { topic: topicRaw, ip });
    return withHeaders(NextResponse.json({ ok: true }));
  } catch (error) {
    logger.error("Contact POST failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return withHeaders(NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}
