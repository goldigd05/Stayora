// Error ke baad form dobara bharne ke liye values sambhalta hai (password kabhi nahi)
const SECRET_FIELDS = ["password", "confirmPassword", "currentPassword"];

module.exports.keepForm = (req, data) => {
  const safe = {};
  for (const [key, value] of Object.entries(data || {})) {
    if (!SECRET_FIELDS.includes(key) && typeof value !== "object") {
      safe[key] = String(value).slice(0, 2000);
    }
  }
  req.flash("form", JSON.stringify(safe));
};