const TOPIC_LABELS: Record<string, string> = {
  technical: "Technical opportunity",
  website: "Website or product project",
  collaboration: "Project collaboration",
  other: "Other",
};

const BUDGET_LABELS: Record<string, string> = {
  under_1k: "Under $1k",
  "1k_5k": "$1k–$5k",
  "5k_15k": "$5k–$15k",
  "15k_plus": "$15k+",
  not_sure: "Not sure",
  contribution: "Open to contribution",
};

export type ContactPayload = {
  name: string;
  email: string;
  organisation?: string;
  topic: string;
  launchDate?: string;
  budget?: string;
  involved?: string;
  message: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value?: string) {
  if (!value) return "";
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid #e8e4dc;width:38%;font-size:13px;color:#6b6a64;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:10px 0;border-bottom:1px solid #e8e4dc;font-size:14px;color:#0a0a0b;font-weight:600;">${escapeHtml(value)}</td>
  </tr>`;
}

export function buildContactEmail(data: ContactPayload) {
  const topic = TOPIC_LABELS[data.topic] || data.topic;
  const budget = data.budget ? BUDGET_LABELS[data.budget] || data.budget : "";
  const logo = "https://shen-haoming.com/icon_dark.png";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>New enquiry</title>
</head>
<body style="margin:0;padding:0;background:#f7f5f0;font-family:Georgia,'Times New Roman',serif;color:#0a0a0b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f5f0;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e8e4dc;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background:#05060a;padding:22px 28px;text-align:left;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align:middle;padding-right:14px;">
                    <img src="${logo}" width="36" height="36" alt="" style="display:block;border-radius:8px;border:0;" />
                  </td>
                  <td style="vertical-align:middle;">
                    <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#8aa0ff;">New enquiry</div>
                    <div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:700;color:#ffffff;margin-top:2px;">shen-haoming.com</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="height:3px;background:linear-gradient(90deg,#0a0a0b 0%,#2457ff 48%,#6e4dff 62%,#0a0a0b 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <span style="display:inline-block;background:#2457ff;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.04em;padding:6px 10px;border-radius:999px;">${escapeHtml(topic)}</span>
              <h1 style="margin:16px 0 8px;font-size:24px;line-height:1.2;font-weight:700;">Message from ${escapeHtml(data.name)}</h1>
              <p style="margin:0 0 20px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#6b6a64;">Reply directly to this email to reach them.</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                ${row("Name", data.name)}
                ${row("Email", data.email)}
                ${row("Organisation", data.organisation)}
                ${row("Topic", topic)}
                ${row("Target launch date", data.launchDate)}
                ${row("Budget range", budget)}
                ${row("Roughly what is involved", data.involved)}
              </table>
              <div style="margin-top:22px;padding:16px 18px;background:#f7f5f0;border-left:3px solid #2457ff;border-radius:0 10px 10px 0;">
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6b6a64;margin-bottom:8px;">Message</div>
                <p style="margin:0;font-size:15px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(data.message)}</p>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px 22px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#6b6a64;border-top:1px solid #e8e4dc;">
              Sent from the contact form on shen-haoming.com
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines = [
    `New enquiry from ${data.name}`,
    `Topic: ${topic}`,
    `Email: ${data.email}`,
    data.organisation ? `Organisation: ${data.organisation}` : "",
    data.launchDate ? `Target launch date: ${data.launchDate}` : "",
    budget ? `Budget range: ${budget}` : "",
    data.involved ? `Roughly what is involved: ${data.involved}` : "",
    "",
    "Message:",
    data.message,
    "",
    "Sent from the contact form on shen-haoming.com",
  ].filter((line) => line !== "");

  return {
    subject: `[${topic}] ${data.name}`,
    html,
    text: textLines.join("\n"),
  };
}
