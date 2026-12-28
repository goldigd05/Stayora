// Joi se form ka data validate hota hai, database me jaane se pehle.
const Joi = require("joi");
const { CATEGORIES } = require("./models/listing.js");

// Khali chhode gaye optional text box ko bhi allow karta hai.
const optionalText = (max) => Joi.string().trim().max(max).allow("");

// Kharcha: khali chhodo to 0.
const cost = Joi.number().integer().min(0).max(100000).empty("").default(0);

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().max(100).required(),
    description: Joi.string().trim().max(2000).required(),
    category: Joi.string().valid(...CATEGORIES).required(),
    location: Joi.string().trim().max(100).required(),
    state: Joi.string().trim().max(50).required(),
    country: Joi.string().trim().max(50).empty("").default("India"),

    ticket: cost,
    foodCost: cost,
    localCost: cost,

    // Ghoomne ka time: kam se kam (visitHours) aur zyada se zyada (visitHoursMax)
    visitHours: Joi.number().min(0).max(72).empty(""),
    visitHoursMax: Joi.number().min(0).max(72).empty(""),
    bestTime: optionalText(100),
    timing: optionalText(100),
    howToReach: optionalText(500),
    safetyTip: optionalText(500),
  }).required().custom((value, helpers) => {
    const { visitHours: from, visitHoursMax: to } = value;
    if (to !== undefined && (from === undefined || to < from)) return helpers.message({ custom: "Hours needed: fill both values, with 'to' equal to or more than 'from'" });
    return value;
  }),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().integer().min(1).max(5).empty("").required()
      .messages({ "any.required": "Please choose a star rating" }),
    comment: Joi.string().trim().min(5).max(500).required(),
    amountSpent: Joi.number().integer().min(0).max(10000000).empty("").default(0),
  }).required(),
});

module.exports.reportSchema = Joi.object({
  reason: Joi.string().trim().min(3).max(500).required(),
  reportType: Joi.string()
    .valid("Info is outdated", "Incorrect information", "Safety concern", "Other")
    .default("Other"),
});

module.exports.lastVerifiedSchema = Joi.object({
  lastVerified: Joi.date().max("now").required()
    .messages({ "date.max": "Last verified date cannot be in the future" }),
});

module.exports.changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref("newPassword")).required(),
});

module.exports.deleteAccountSchema = Joi.object({
  currentPassword: Joi.string().required(),
  confirmAccountDeletion: Joi.string().valid("DELETE").required(),
});

module.exports.feedbackSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required(),
  message: Joi.string().trim().min(5).max(500).required(),
});

module.exports.signupSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  username: Joi.string().trim().min(3).max(50).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).max(100).required(),
  password: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).allow("").default(""),
  profession: Joi.string().trim().min(2).max(80).allow("").default(""),
  city: Joi.string().trim().min(2).max(100).allow("").default(""),
  state: Joi.string().trim().min(2).max(100).allow("").default(""),
  addressLine: Joi.string().trim().max(250).allow("").default(""),
}).unknown(false);

module.exports.profileSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  username: Joi.string().trim().min(3).max(50).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).max(100).required(),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).allow("").default(""),
  profession: Joi.string().trim().min(2).max(80).allow("").default(""),
  city: Joi.string().trim().min(2).max(100).allow("").default(""),
  state: Joi.string().trim().min(2).max(100).allow("").default(""),
  addressLine: Joi.string().trim().max(250).allow("").default(""),
  // Sirf email badalte waqt zaroori (controller check karta hai)
  currentPassword: Joi.string().max(128).allow(""),
}).unknown(false);