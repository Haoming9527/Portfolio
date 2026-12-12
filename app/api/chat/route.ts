import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { Content } from "@google/genai";
import { runPortfolioAgent } from "@/app/lib/portfolioAgent";
import { createPortfolioToolRunner, portfolioTools } from "@/app/lib/portfolioTools";

const MAX_HISTORY = 10;

type ChatMessage = { role: "user" | "assistant"; content: string };

function trimTo100Words(text: string): string {
  const words = text.split(/\s+/);
  
  if (words.length <= 100) return text;

  const limited = words.slice(0, 100).join(" ");

  // Only cut at completed sentences, never at a dot inside a source URL.
  const sentences = limited.match(/^.*[.!?](?=\s|$)/s);
  return sentences?.[0] ?? limited.replace(/\[[^\]]*\]\([^)]*$/, "").trimEnd();
}

function parseMessages(body: {
  messages?: unknown;
  message?: unknown;
}): ChatMessage[] | null {
  if (Array.isArray(body.messages)) {
    const parsed: ChatMessage[] = [];
    for (const item of body.messages) {
      if (
        !item ||
        typeof item !== "object" ||
        (item.role !== "user" && item.role !== "assistant") ||
        typeof item.content !== "string" ||
        !item.content.trim()
      ) {
        return null;
      }
      parsed.push({ role: item.role, content: item.content.trim() });
    }
    return parsed.slice(-MAX_HISTORY);
  }

  if (typeof body.message === "string" && body.message.trim()) {
    return [{ role: "user", content: body.message.trim() }];
  }

  return null;
}

function toGeminiContents(messages: ChatMessage[]): Content[] | null {
  if (messages.length === 0) return null;
  if (messages[messages.length - 1].role !== "user") return null;

  return messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { messages?: unknown; message?: unknown };
    const messages = body && typeof body === "object" ? parseMessages(body) : null;
    const contents = messages ? toGeminiContents(messages) : null;

    if (!contents) {
      return NextResponse.json(
        { error: { message: "Message is required." } },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const answer = await runPortfolioAgent({
      model: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite-preview",
      contents,
      tools: portfolioTools,
      generate: (request) => ai.models.generateContent(request),
      runTool: createPortfolioToolRunner(),
      signal: req.signal,
    });
    const reply = trimTo100Words(answer);
    return NextResponse.json({ reply });
  } catch (err: unknown) {
    console.error("Gemini error:", err);
    
    const errorObj = err as { status?: number; response?: { status?: number } };
    const status = errorObj?.status || errorObj?.response?.status;
    
    if (status == 503) {
      return NextResponse.json(
        { 
          error: { 
            message: "The AI model is currently overloaded. Please try again in a moment." 
          } 
        },
        { status: 503 }
      );
    }

    if (status == 429) {
      return NextResponse.json(
        { 
          error: { 
            message: "I've reached my rate limit and am temporarily unavailable." 
          } 
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: { message: "Unexpected error occur" } },
      { status: 500 }
    );
  }
}
