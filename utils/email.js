const sendEmail = async ({ to, subject, text, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const appUrl = process.env.APP_URL;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email service is not configured");
    }
    console.log(`Email link for ${to}: ${text}`);
    return;
  }
  if (!appUrl) throw new Error("APP_URL is not configured");

  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM is not configured");
  const match = from.match(/^(.*?)\s*<([^<>]+)>$/);
  const sender = match
    ? { name: match[1].replace(/^["']|["']$/g, "").trim(), email: match[2].trim() }
    : { email: from.trim() };

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Email delivery failed (${response.status}): ${detail}`);
  }
};

module.exports = { sendEmail };
