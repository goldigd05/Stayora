// Signup par CAPTCHA (Cloudflare Turnstile). Dono keys .env me na hon to ye band rehta hai.
const { keepForm } = require("./form.js");

module.exports = async (req, res, next) => {
  const { TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY } = process.env;
  const token = req.body?.["cf-turnstile-response"];
  if (req.body) delete req.body["cf-turnstile-response"]; // Joi schema ko ye field nahi chahiye
  if (!TURNSTILE_SITE_KEY || !TURNSTILE_SECRET_KEY) return next();

  let passed = false;
  if (typeof token === "string" && token) {
    try {
      const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token, remoteip: req.ip }),
        signal: AbortSignal.timeout(8000),
      });
      passed = (await response.json()).success === true;
    } catch (err) {
      console.error("CAPTCHA check failed:", err.message);
    }
  }
  if (passed) return next();
  keepForm(req, req.body);
  req.flash("error", "Please complete the CAPTCHA and try again.");
  res.redirect("/signup");
};