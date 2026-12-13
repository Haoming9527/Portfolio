import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildContactEmail } from "../app/lib/contactEmail.ts";

const enquiry = {
  name: "Lee & Co",
  email: "lee+work@example.com",
  topic: "collaboration",
  message: "Hello,\r\n\r\nCan we discuss <design> & engineering?",
};

test("contact notification escapes content, preserves paragraphs and links to the sender", () => {
  const { html, text, subject } = buildContactEmail(enquiry);
  assert.equal(subject, "[Project collaboration] Lee & Co");
  assert.ok(html.includes("Lee &amp; Co"));
  assert.ok(html.includes("Hello,<br><br>Can we discuss &lt;design&gt; &amp; engineering?"));
  assert.ok(html.includes('href="mailto:lee%2Bwork@example.com"'));
  assert.doesNotMatch(html, /New portfolio enquiry|iris\.png|icon_dark\.png/);
  assert.ok(!html.includes("Project details"));
  assert.ok(text.includes(enquiry.message));
});

test("the animated monogram uses a public HTTPS image without a CID attachment", () => {
  const { html } = buildContactEmail(enquiry);
  assert.doesNotMatch(html, /cid:/i);
  const src = html.match(/<img src="([^"]+)"/)?.[1];
  assert.equal(src, "https://www.shen-haoming.com/email-monogram.gif");
  const image = readFileSync(new URL("../public/email-monogram.gif", import.meta.url));
  assert.equal(image.toString("ascii", 0, 6), "GIF89a");
});

test("website enquiries include only the supplied project details", () => {
  const { html, text } = buildContactEmail({
    ...enquiry, topic: "website", budget: "5k_15k", involved: "Site\nCMS",
  });
  assert.ok(html.includes("Project details"));
  assert.ok(html.includes("Site<br>CMS"));
  assert.ok(html.includes("$5k–$15k"));
  assert.ok(text.includes("$5k–$15k"));
  assert.ok(!html.includes("Target launch"));
});
