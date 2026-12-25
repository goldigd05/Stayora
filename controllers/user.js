const User = require("../models/user.js");

module.exports.isUserSignedIn = (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.createUser = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    if (!password || password.length < 8) {
  req.flash("error", "Password must be at least 8 characters");
  return res.redirect("/signup");
}
    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);
    // Signup ke baad seedha login
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to Stayora");
      res.redirect(res.locals.redirectUrl || "/listings");
    });
  } catch (e) {
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};

module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

module.exports.loginUser = (req, res) => {
  req.flash("success", "Welcome back to Stayora!");
  res.redirect(res.locals.redirectUrl || "/listings");
};

module.exports.logoutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "Logged out successfully");
    res.redirect("/listings");
  });
};