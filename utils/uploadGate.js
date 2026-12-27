// Ek saath sirf kuch hi photo uploads memory me aayein, warna server ki RAM bhar sakti hai
const MAX_ACTIVE = 3;
let active = 0;

module.exports = (req, res, next) => {
  if (!req.is("multipart/form-data")) return next();
  if (active >= MAX_ACTIVE) {
    req.flash("error", "Server is busy with other uploads. Please try again in a moment.");
    return res.redirect(req.get("Referrer") || "/listings");
  }
  active += 1;
  res.once("close", () => { active -= 1; });
  next();
};