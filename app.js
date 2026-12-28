// Express server: DB, session, auth aur routes ka setup
require("dotenv").config();
const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const ExpressError = require("./utils/ExpressError.js");
const Listing = require("./models/listing.js");
const User = require("./models/user.js");
const Feedback = require("./models/feedback.js");
const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const adminRouter = require("./routes/admin.js");

const app = express();
const MONGO_URL = process.env.MONGO_URL;
const isProduction = process.env.NODE_ENV === "production";

// Render proxy ke peeche HTTPS pehchanne ke liye
app.set("trust proxy", 1);

// Views aur static files
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
// CSRF protection: dusri website se aayi POST/PUT/DELETE request block karo.
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const origin = req.get("origin");
  if (origin) {
    let originHost = null;
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = null;
    }
    if (originHost !== req.get("host")) {
      return next(new ExpressError(403, "Request blocked"));
    }
  }
  next();
});
app.use((req, res, next) => {
  res.locals.cspNonce = crypto.randomBytes(16).toString("base64");
  next();
});
const cspNonceSource = (req, res) => `'nonce-${res.locals.cspNonce}'`;
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      connectSrc: [
        "'self'",
        "https://api.mapbox.com",
        "https://events.mapbox.com",
      ],
      frameSrc: ["'self'", "https://challenges.cloudflare.com"],
      fontSrc: ["'self'", "data:", "https://cdnjs.cloudflare.com"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      imgSrc: [
        "'self'",
        "data:",
        "blob:",
        "https://images.unsplash.com",
        "https://res.cloudinary.com",
      ],
      objectSrc: ["'none'"],
      scriptSrc: [
        "'self'",
        cspNonceSource,
        "https://cdn.jsdelivr.net",
        "https://api.mapbox.com",
        "https://challenges.cloudflare.com",
      ],
      scriptSrcAttr: ["'none'"],
      styleSrc: [
        "'self'",
        cspNonceSource,
        "https://cdn.jsdelivr.net",
        "https://cdnjs.cloudflare.com",
        "https://api.mapbox.com",
      ],
      styleSrcAttr: ["'unsafe-inline'"],
      workerSrc: ["blob:"],
      childSrc: ["blob:"],
    },
  },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
}));
app.use(express.static(path.join(__dirname, "public")));

// Session MongoDB mein save hota hai
const store = process.env.NODE_ENV === "test"
  ? new session.MemoryStore()
  : MongoStore.create({
      mongoUrl: MONGO_URL,
      crypto: { secret: process.env.SECRET },
      touchAfter: 24 * 3600,
    });
if (process.env.NODE_ENV !== "test") {
  store.on("error", (err) => console.log("ERROR in MONGO SESSION", err));
}

app.use(session({
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction, // live par cookie sirf HTTPS par
  },
}));
app.use(flash());

// Passport (session ke baad hi)
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser((user, done) => {
  done(null, {
    id: user._id.toString(),
    sessionVersion: user.sessionVersion || 0,
  });
});
passport.deserializeUser(async (serializedUser, done) => {
  try {
    const versionedSession =
      serializedUser &&
      typeof serializedUser === "object" &&
      Object.hasOwn(serializedUser, "sessionVersion");
    const userId = versionedSession ? serializedUser.id : serializedUser;
    const sessionVersion = versionedSession ? serializedUser.sessionVersion : 0;
    if (!mongoose.isValidObjectId(userId)) return done(null, false);

    const user = await User.findById(userId);
    if (!user || (user.sessionVersion || 0) !== sessionVersion) {
      return done(null, false);
    }
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// Har view ko milne wale variables
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user;
  res.locals.currentPath = req.path;
  const [form] = req.flash("form");
  res.locals.old = form ? JSON.parse(form) : {};
  next();
});

// Home: 8 sabse nayi listings
app.get("/", async (req, res) => {
  const recentListings = await Listing.find({}).sort({ _id: -1 }).limit(8);
  res.render("home.ejs", { recentListings, categories: Listing.CATEGORIES });
});

app.get("/index", (req, res) => res.redirect("/listings"));
app.get("/contact", (req, res) => res.render("contact.ejs"));
app.get("/privacy", (req, res) => res.render("privacy.ejs"));
app.get("/terms", (req, res) => res.render("terms.ejs"));
app.get("/about", async (req, res) => {
  const feedback = await Feedback.find({ approved: true })
    .populate("user", "username")
    .sort({ createdAt: -1 });
  const averageRating = feedback.length
    ? feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length
    : 0;
  res.render("about.ejs", { feedback, averageRating });
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === "test" ? 100 : 20,
  skip: (req) => req.method === "GET",
  message: "Too many attempts. Please try again after 15 minutes.",
});
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  skip: (req) => req.method === "GET",
  message: "Too many requests. Please try again later.",
});
const isTest = process.env.NODE_ENV === "test";
// Pages baar-baar maang kar server slow na kiya ja sake
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: isTest ? 1000 : 300,
  skip: (req) => req.method !== "GET",
  message: "Too many requests. Please try again later.",
}));
app.use("/planner/download", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: isTest ? 100 : 10,
  message: "Too many PDF downloads. Please try again after 15 minutes.",
}));
// Email quota bachane ke liye signup par alag, sakht limit
app.post("/signup", rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: isTest ? 100 : 10,
  message: "Too many signups from this network. Please try again later.",
}));
app.post(
  "/feedback",
  require("./middleware.js").isLoggedIn,
  require("./middleware.js").isVerified,
  require("./middleware.js").validateFeedback,
  writeLimiter,
  async (req, res) => {
    await Feedback.create({
      user: req.user._id,
      rating: req.body.rating,
      message: req.body.message,
    });
    req.flash("success", "Thank you! Your feedback will appear after review.");
    res.redirect("/about");
  }
);
app.use(["/login", "/signup"], authLimiter);
app.use("/listings", writeLimiter);
app.use("/admin", writeLimiter);
app.use("/settings", writeLimiter);
app.use("/chat", require("./routes/chat.js"));
app.use("/planner", require("./routes/planner.js"));
app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);
app.use("/admin", adminRouter);

// Koi route match na ho to 404
app.all("/*splat", (req, res, next) => {
  console.log("404:", req.method, req.originalUrl);
  next(new ExpressError(404, "Page Not Found"));
});

app.use((err, req, res, next) => {
  console.log(err);
  if (res.headersSent) return next(err);
  if (err.code === "LIMIT_FILE_SIZE") {
  req.flash("error", "Image must be smaller than 5 MB");
  return res.redirect(req.get("Referrer") || "/listings");
}
  const { statusCode = 500 } = err;
  const message = statusCode < 500 ? err.message : "Something went wrong. Please try again.";
res.status(statusCode).render("error.ejs", { err: { statusCode, message } });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  // Database ke bina server chalu nahi karte
  mongoose.connect(MONGO_URL)
    .then(() => {
      console.log("Connected to db");
      app.listen(PORT, () => console.log(`Server listening at port ${PORT}`));
    })
    .catch((err) => {
      console.error("Database connection failed:", err.message);
      process.exit(1);
    });
}

module.exports = app;