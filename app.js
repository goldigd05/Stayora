// Express server: DB, session, auth aur routes ka setup
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const ExpressError = require("./utils/ExpressError.js");
const Listing = require("./models/listing.js");
const User = require("./models/user.js");
const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const app = express();
const MONGO_URL = process.env.MONGO_URL;
const isProduction = process.env.NODE_ENV === "production";

mongoose.connect(MONGO_URL)
  .then(() => console.log("Connected to db"))
  .catch((err) => console.log(err));

// Render proxy ke peeche HTTPS pehchanne ke liye
app.set("trust proxy", 1);

// Views aur static files
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// Session MongoDB mein save hota hai
const store = MongoStore.create({
  mongoUrl: MONGO_URL,
  crypto: { secret: process.env.SECRET },
  touchAfter: 24 * 3600,
});
store.on("error", (err) => console.log("ERROR in MONGO SESSION", err));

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
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Har view ko milne wale variables
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user;
  res.locals.currentPath = req.path;
  next();
});

// Home: 8 sabse nayi listings
app.get("/", async (req, res) => {
  const recentListings = await Listing.find({}).sort({ _id: -1 }).limit(8);
  res.render("home.ejs", { recentListings });
});

app.get("/index", (req, res) => res.redirect("/listings"));
app.get("/contact", (req, res) => res.render("contact.ejs"));
app.get("/about", (req, res) => res.render("about.ejs"));

app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);

// Koi route match na ho to 404
app.all("/*splat", (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

app.use((err, req, res, next) => {
  console.log(err);
  if (res.headersSent) return next(err);
  const { statusCode = 500 } = err;
  res.status(statusCode).render("error.ejs", { err });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening at port ${PORT}`));