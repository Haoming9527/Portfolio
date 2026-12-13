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

function multiline(value: string) {
  return escapeHtml(value).replace(/\r\n?|\n/g, "<br>");
}

function row(label: string, value?: string) {
  if (!value) return "";
  return `<tr>
    <th scope="row" align="left" valign="top" width="36%" style="padding:13px 8px 13px 0;border-top:1px solid #dce0f1;font-size:14px;line-height:22px;font-weight:400;color:#545d7b;">${label}</th>
    <td valign="top" style="padding:13px 0;border-top:1px solid #dce0f1;font-size:15px;line-height:22px;color:#161b37;overflow-wrap:anywhere;word-break:break-word;">${multiline(value)}</td>
  </tr>`;
}

export function buildContactEmail(data: ContactPayload) {
  const topic = TOPIC_LABELS[data.topic] || data.topic;
  const budget = data.budget ? BUDGET_LABELS[data.budget] || data.budget : "";
  const site = "https://www.shen-haoming.com";
  const details = row("Target launch", data.launchDate) + row("Budget", budget) + row("Scope", data.involved);
  const reply = "mailto:" + encodeURIComponent(data.email).replace(/%40/g, "@");
  const preview = escapeHtml(`${data.name} — ${data.message.replace(/\s+/g, " ")}`.slice(0, 145));

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>New enquiry from ${escapeHtml(data.name)}</title>
  <style>
    @media only screen and (max-width: 520px) {
      .outer { padding: 12px 8px !important; }
      .inset { padding: 22px 20px !important; }
      .topic { font-size: 25px !important; line-height: 29px !important; letter-spacing: -1px !important; }
      .mark { width: 58px !important; }
      .mark img { width: 42px !important; height: 42px !important; }
      .sender { font-size: 22px !important; line-height: 28px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#eef0fa;font-family:Arial,Helvetica,sans-serif;color:#101633;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef0fa">
    <tr><td align="center" class="outer" style="padding:36px 16px;">
      <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;border-radius:20px;overflow:hidden;table-layout:fixed;font-family:Arial,Helvetica,sans-serif;">
        <tr><td class="inset" bgcolor="#eef0ff" style="padding:32px 38px;border-radius:20px 20px 0 0;border-bottom:1px solid #dce0f1;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="table-layout:fixed;">
            <tr>
              <td class="mark" width="88" valign="middle">
                <img src="${site}/email-monogram.gif" alt="SH" width="62" height="62" style="display:block;border:0;">
              </td>
              <td valign="middle">
                <h1 class="topic" style="margin:0;color:#101633;font-size:35px;line-height:39px;letter-spacing:-1.4px;font-weight:700;overflow-wrap:anywhere;">${escapeHtml(topic)}</h1>
              </td>
            </tr>
          </table>
        </td></tr>
        <tr><td class="inset" style="padding:32px 38px 34px;overflow-wrap:anywhere;word-break:break-word;">
          <h2 class="sender" style="margin:0 0 5px;font-size:26px;line-height:32px;letter-spacing:-0.8px;color:#101633;">${escapeHtml(data.name)}</h2>
          ${data.organisation ? `<p style="margin:0 0 5px;font-size:16px;line-height:22px;color:#545d7b;">${escapeHtml(data.organisation)}</p>` : ""}
          <a href="${reply}" style="color:#4134c5;font-size:15px;line-height:24px;text-decoration:underline;word-break:break-all;">${escapeHtml(data.email)}</a>
          <p dir="auto" style="margin:24px 0 0;padding-top:22px;border-top:1px solid #dce0f1;font-size:17px;line-height:27px;color:#171d38;">${multiline(data.message)}</p>
          ${details ? `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;margin-top:26px;">
            <caption style="padding:0 0 12px;text-align:left;font-weight:bold;font-size:17px;color:#101633;">Project details</caption>
            ${details}
          </table>` : ""}
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:26px;">
            <tr><td bgcolor="#4430d8" align="center" style="border-radius:28px;mso-padding-alt:14px 25px;">
              <a href="${reply}" style="display:inline-block;padding:14px 25px;color:#ffffff;font-size:16px;line-height:20px;font-weight:bold;text-decoration:none;">Reply to sender &nbsp; &#8599;</a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td bgcolor="#f8f9ff" align="center" style="border-top:1px solid #e1e4f1;padding:18px 20px;border-radius:0 0 20px 20px;font-size:13px;line-height:20px;color:#545d7b;">
          Sent via the contact form on <a href="${site}" style="color:#4134c5;text-decoration:none;font-weight:bold;">shen-haoming.com</a>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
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
