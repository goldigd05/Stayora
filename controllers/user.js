const crypto = require("crypto");
const User = require("../models/user.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const Report = require("../models/report.js");
const Feedback = require("../models/feedback.js");
const { cloudinary } = require("../cloudConfig.js");
const { sendEmail } = require("../utils/email.js");
const { keepForm } = require("../utils/form.js");

const EMAIL_UNAVAILABLE = "We could not use that email. If you already have an account, log in or use Forgot password.";
// "Goldi" aur "goldi" ko ek hi username maano
const sameUsername = (name) =>
  new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
const createToken = () => crypto.randomBytes(32).toString("hex");
const appUrl = () => {
  if (!process.env.APP_URL) throw new Error("APP_URL is not configured");
  return process.env.APP_URL.replace(/\/+$/, "");
};

const sendVerificationEmail = async (user, token) => {
  const link = `${appUrl()}/verify-email/${token}`;
  await sendEmail({
    to: user.email,
    subject: "Verify your Stayora email",
    text: `Verify your email within 24 hours: ${link}`,
    html: `<p>Verify your email within 24 hours: <a href="${link}">Verify email</a></p>`,
  });
};

const sendPasswordResetEmail = async (user, token) => {
  const link = `${appUrl()}/reset-password/${token}`;
  await sendEmail({
    to: user.email,
    subject: "Reset your Stayora password",
    text: `Reset your password within 30 minutes: ${link}`,
    html: `<p>Reset your password within 30 minutes: <a href="${link}">Reset password</a></p>`,
  });
};

const uploadProfilePhoto = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "Stayora/profiles", allowed_formats: ["jpg", "jpeg", "png"] },
      (err, result) => err
        ? reject(err)
        : resolve({ url: result.secure_url, filename: result.public_id })
    );
    stream.end(file.buffer);
  });

// Photo delete fail ho to bhi baaki kaam nahi rukta
const removeProfilePhoto = async (photo) => {
  if (!photo?.filename) return;
  try {
    await cloudinary.uploader.destroy(photo.filename);
  } catch (err) {
    console.error("Profile photo cleanup failed:", err.message);
  }
};

const removePhotos = async (images = []) => {
  const filenames = [...new Set(
    images
      .filter((image) => image?.filename && image.filename !== "listingimage")
      .map((image) => image.filename)
  )];
  const results = await Promise.allSettled(
    filenames.map((filename) => cloudinary.uploader.destroy(filename))
  );
  const failed = results.find((result) => result.status === "rejected");
  if (failed) console.error("Photo cleanup failed:", failed.reason?.message);
};

module.exports.isUserSignedIn = (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.createUser = async (req, res, next) => {
  try {
    const {
      fullName, email, username, password, phone, profession, city, state, addressLine,
    } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      keepForm(req, req.body);
      req.flash("error", EMAIL_UNAVAILABLE);
      return res.redirect("/signup");
    }
    const existingUsername = await User.findOne({ username: sameUsername(username.trim()) });
    if (existingUsername) {
      keepForm(req, req.body);
      req.flash("error", "That username is already taken.");
      return res.redirect("/signup");
    }
    let profilePhoto;
    if (req.file) profilePhoto = await uploadProfilePhoto(req.file);
    const token = createToken();
    const newUser = new User({
      fullName,
      email: normalizedEmail,
      username: username.trim(),
      phone,
      profession,
      city,
      state,
      addressLine,
      profilePhoto,
      isVerified: false,
      verificationTokenHash: hashToken(token),
      verificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    let registeredUser;
    try {
      registeredUser = await User.register(newUser, password);
    } catch (err) {
      await removeProfilePhoto(profilePhoto);
      throw err;
    }
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      sendVerificationEmail(registeredUser, token)
        .then(() => {
          req.flash("success", "Welcome to Stayora. Please check your email to verify your account.");
          res.redirect(res.locals.redirectUrl || "/listings");
        })
        .catch((emailError) => {
          console.error("Signup verification email failed:", emailError.message);
          req.flash("error", "Your account was created, but we could not send the verification email. Please try again.");
          res.redirect(res.locals.redirectUrl || "/listings");
        });
    });
  } catch (e) {
    keepForm(req, req.body);
    if (e.code === 11000) {
      const field = e.keyPattern?.email ? "email" : e.keyPattern?.username ? "username" : null;
      if (field === "email") req.flash("error", EMAIL_UNAVAILABLE);
      else if (field === "username") req.flash("error", "That username is already taken.");
      else req.flash("error", "An account already exists with that email or username.");
    } else if (e.name === "UserExistsError") {
      req.flash("error", "That username is already taken.");
    } else {
      console.error("Signup failed:", e.message);
      req.flash("error", "Signup failed. Please try again.");
    }
    res.redirect("/signup");
  }
};

module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

// ADMIN_OTP=on ho to admin ko password ke baad email par aaya code bhi dena padta hai
const startAdminOtp = (req, res, next) => {
  const admin = req.user;
  const redirectUrl = res.locals.redirectUrl;
  req.logout(async (err) => {
    if (err) return next(err);
    const code = String(crypto.randomInt(100000, 1000000));
    try {
      await sendEmail({
        to: admin.email,
        subject: "Your Stayora admin login code",
        text: `Your login code is ${code}. It expires in 10 minutes.`,
        html: `<p>Your login code is <strong>${code}</strong>. It expires in 10 minutes.</p>`,
      });
    } catch (emailError) {
      console.error("Admin OTP email failed:", emailError.message);
      req.flash("error", "We could not send the login code. Please try again later.");
      return res.redirect("/login");
    }
    req.session.adminOtp = {
      userId: String(admin._id),
      hash: hashToken(code),
      expires: Date.now() + 10 * 60 * 1000,
      tries: 0,
      redirectUrl,
    };
    res.redirect("/login/otp");
  });
};

module.exports.renderOtpForm = (req, res) => {
  if (!req.session.adminOtp) return res.redirect("/login");
  res.render("users/otp.ejs");
};

module.exports.verifyOtp = async (req, res, next) => {
  const pending = req.session.adminOtp;
  if (!pending || pending.expires < Date.now() || pending.tries >= 5) {
    delete req.session.adminOtp;
    req.flash("error", "Your login code expired. Please log in again.");
    return res.redirect("/login");
  }
  pending.tries += 1;
  const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
  if (hashToken(code) !== pending.hash) {
    req.flash("error", "Incorrect code. Please try again.");
    return res.redirect("/login/otp");
  }
  delete req.session.adminOtp;
  const user = await User.findById(pending.userId);
  if (!user) return res.redirect("/login");
  req.login(user, (err) => {
    if (err) return next(err);
    req.flash("success", "Welcome back to Stayora!");
    res.redirect(pending.redirectUrl || "/admin");
  });
};

module.exports.loginUser = (req, res, next) => {
  if (process.env.ADMIN_OTP === "on" && req.user.isAdmin) return startAdminOtp(req, res, next);
  if (req.user.isVerified === false) {
    req.flash("success", "Welcome back. Please verify your email to unlock account actions.");
  } else {
    req.flash("success", "Welcome back to Stayora!");
  }
  res.redirect(res.locals.redirectUrl || "/listings");
};

module.exports.logoutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "Logged out successfully");
    res.redirect("/listings");
  });
};

module.exports.dashboard = async (req, res) => {
  const myPlaces = await Listing.find({ owner: req.user._id }).sort({ _id: -1 });
  const myReviews = await Review.find({ author: req.user._id })
    .populate("place")
    .sort({ createdAT: -1 });

  // Purane reviews jinme place save nahi tha: sirf unki listings dhoondo
  const orphanIds = myReviews.filter((r) => !r.place).map((r) => r._id);
  if (orphanIds.length) {
    const places = await Listing.find({ reviews: { $in: orphanIds } });
    for (const review of myReviews.filter((r) => !r.place)) {
      review.place = places.find((p) => p.reviews.some((id) => id.equals(review._id)));
    }
  }

  const myWishlist = await Listing.find({ _id: { $in: req.user.wishlist || [] } });
  const profileComplete = ["fullName"]
    .every((field) => typeof req.user[field] === "string" && req.user[field].trim());
  res.render("users/dashboard.ejs", { myPlaces, myReviews, myWishlist, profileComplete });
};

module.exports.renderSettings = (req, res) => {
  res.render("users/settings.ejs");
};

module.exports.renderProfile = (req, res) => {
  res.render("users/profile.ejs");
};

module.exports.updateProfile = async (req, res) => {
  const { fullName, username, email, phone, profession, city, state, addressLine } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const existingEmail = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user._id } });
  const existingUsername = await User.findOne({ username: sameUsername(username.trim()), _id: { $ne: req.user._id } });
  if (existingEmail) {
    req.flash("error", EMAIL_UNAVAILABLE);
    return res.redirect("/profile");
  }
  if (existingUsername && username.trim() !== req.user.username) {
    req.flash("error", "That username is already taken.");
    return res.redirect("/profile");
  }

  const emailChanged = normalizedEmail !== req.user.email;
  // Email badalne se pehle password confirm karo, warna khula session account le sakta hai
  if (emailChanged) {
    const { currentPassword } = req.body;
    const user = currentPassword ? (await req.user.authenticate(currentPassword)).user : false;
    if (!user) {
      req.flash("error", "Enter your current password to change your email.");
      return res.redirect("/profile");
    }
  }

  const oldPhoto = req.user.profilePhoto?.filename
    ? { filename: req.user.profilePhoto.filename }
    : null;
  const newPhoto = req.file ? await uploadProfilePhoto(req.file) : null;
  req.user.set({
    fullName,
    username: username.trim(),
    email: normalizedEmail,
    phone,
    profession,
    city,
    state,
    addressLine,
  });
  if (newPhoto) req.user.profilePhoto = newPhoto;
  let token;
  if (emailChanged) {
    token = createToken();
    req.user.isVerified = false;
    req.user.verificationTokenHash = hashToken(token);
    req.user.verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }
  try {
    await req.user.save();
  } catch (err) {
    await removeProfilePhoto(newPhoto);
    throw err;
  }
  if (emailChanged) {
    await User.updateOne(
      { _id: req.user._id },
      { $unset: { passwordResetTokenHash: "", passwordResetTokenExpiresAt: "" } }
    );
  }
  if (newPhoto) await removeProfilePhoto(oldPhoto);
  if (emailChanged) {
    try {
      await sendVerificationEmail(req.user, token);
      req.flash("success", "Profile updated. Verify your new email address.");
    } catch (err) {
      console.error("Profile verification email failed:", err.message);
      req.flash("error", "Profile updated, but we could not send the verification email. Please resend it.");
    }
  } else {
    req.flash("success", "Profile updated.");
  }
  res.redirect("/dashboard");
};

module.exports.verifyEmail = async (req, res) => {
  const user = await User.findOneAndUpdate({
    verificationTokenHash: hashToken(req.params.token),
    verificationTokenExpiresAt: { $gt: new Date() },
    isVerified: false,
  }, {
    $set: { isVerified: true },
    $unset: { verificationTokenHash: "", verificationTokenExpiresAt: "" },
  }, { returnDocument: "after" });
  if (!user) {
    req.flash("error", "This verification link is invalid, expired, or already used.");
    return res.redirect("/login");
  }
  req.flash("success", "Your email is verified.");
  res.redirect("/dashboard");
};

module.exports.resendVerification = async (req, res) => {
  if (req.user.isVerified !== false) {
    req.flash("success", "Your email is already verified.");
    return res.redirect("/dashboard");
  }
  const token = createToken();
  req.user.verificationTokenHash = hashToken(token);
  req.user.verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await req.user.save();
  try {
    await sendVerificationEmail(req.user, token);
    req.flash("success", "Verification email sent.");
  } catch (err) {
    console.error("Resend verification email failed:", err.message);
    req.flash("error", "We could not send the verification email right now. Please try again later.");
  }
  res.redirect("/dashboard");
};

module.exports.renderForgotPassword = (req, res) => res.render("users/forgot-password.ejs");

module.exports.forgotPassword = async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const user = email ? await User.findOne({ email }) : null;
  if (user) {
    const token = createToken();
    user.passwordResetTokenHash = hashToken(token);
    user.passwordResetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    try {
      await sendPasswordResetEmail(user, token);
    } catch (err) {
      console.error("Password reset email failed:", err.message);
    }
  }
  req.flash("success", "If an account exists for that email, password reset instructions will be sent.");
  res.redirect("/forgot-password");
};

module.exports.renderResetPassword = async (req, res) => {
  const user = await User.findOne({
    passwordResetTokenHash: hashToken(req.params.token),
    passwordResetTokenExpiresAt: { $gt: new Date() },
  });
  if (!user) {
    req.flash("error", "This password reset link is invalid or expired.");
    return res.redirect("/forgot-password");
  }
  res.render("users/reset-password.ejs", { token: req.params.token });
};

module.exports.resetPassword = async (req, res) => {
  const user = await User.findOneAndUpdate({
    passwordResetTokenHash: hashToken(req.params.token),
    passwordResetTokenExpiresAt: { $gt: new Date() },
  }, {
    $unset: { passwordResetTokenHash: "", passwordResetTokenExpiresAt: "" },
    $inc: { sessionVersion: 1 },
  }, { returnDocument: "after" });
  if (!user) {
    req.flash("error", "This password reset link is invalid or expired.");
    return res.redirect("/forgot-password");
  }
  await user.setPassword(req.body.password);
  user.attempts = 0; // reset ke baad lock khul jata hai
  await user.save();
  req.flash("success", "Your password has been reset. Please log in.");
  res.redirect("/login");
};

module.exports.changePassword = async (req, res, next) => {
  try {
    await req.user.changePassword(req.body.currentPassword, req.body.newPassword);
  } catch (err) {
    if (["IncorrectPasswordError", "TooManyAttemptsError", "AttemptTooSoonError"].includes(err.name)) {
      req.flash("error", err.name === "IncorrectPasswordError" ? "Current password is incorrect" : err.message);
      return res.redirect("/settings");
    }
    throw err;
  }
  await User.updateOne({ _id: req.user._id }, { $inc: { sessionVersion: 1 } });
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "Password changed. Please log in again.");
    res.redirect("/login");
  });
};

module.exports.deleteAccount = async (req, res, next) => {
  if (req.user.isAdmin) {
    req.flash("error", "Administrator accounts cannot be deleted");
    return res.redirect("/settings");
  }
  const { user } = await req.user.authenticate(req.body.currentPassword);
  if (!user) {
    req.flash("error", "Current password is incorrect");
    return res.redirect("/settings");
  }

  const userId = req.user._id;
  const listings = await Listing.find({ owner: userId });
  const authoredReviews = await Review.find({ author: userId }).select("_id");
  const reviewIds = authoredReviews.map((review) => review._id);
  const listingPhotos = listings.flatMap((listing) => [
    ...(listing.images || []),
    listing.image,
  ]);
  await removeProfilePhoto(req.user.profilePhoto);
  await removePhotos(listingPhotos);

  if (reviewIds.length) {
    await Listing.updateMany(
      { reviews: { $in: reviewIds } },
      { $pull: { reviews: { $in: reviewIds } } }
    );
  }
  await Review.deleteMany({ author: userId });
  await Promise.all(listings.map((listing) => Listing.findByIdAndDelete(listing._id)));
  await Report.deleteMany({ reporter: userId });
  await Feedback.deleteMany({ user: userId });
  await User.updateMany({}, { $pull: { wishlist: { $in: listings.map((item) => item._id) } } });
  await User.findByIdAndDelete(userId);

  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "Your account and its content have been deleted");
    res.redirect("/listings");
  });
};