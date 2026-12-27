// Listing = ek tourist place. Screen par ise "Place" dikhayenge.
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");
const Report = require("./report.js");

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e";

// Category ki list ek hi jagah: model, schema.js aur forms sab yahin se lenge.
const CATEGORIES = [
  "Temple",
  "Historical",
  "Nature",
  "Hill Station",
  "Beach",
  "Museum",
  "Market",
  "Other",
];

const listingSchema = new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },

  category: { type: String, enum: CATEGORIES, default: "Other" },
  location: { type: String, trim: true },
  state: { type: String, trim: true },
  country: { type: String, trim: true, default: "India" },

  // Kharcha (rupaye me, ek aadmi ke liye)
  ticket: { type: Number, min: 0, default: 0 },
  foodCost: { type: Number, min: 0, default: 0 },
  localCost: { type: Number, min: 0, default: 0 },

  // Ghoomne ki jaankari
  visitHours: { type: Number, min: 0, max: 72 },
  visitHoursMax: { type: Number, min: 0, max: 72 },
  bestTime: { type: String, trim: true },
  timing: { type: String, trim: true },
  howToReach: { type: String, trim: true },
  safetyTip: { type: String, trim: true },

  // 1 se 5 photos
  images: {
    type: [{ url: String, filename: String }],
    validate: {
      validator: (arr) => arr.length <= 5,
      message: "Maximum 5 photos allowed",
    },
  },

  // Purane fields: views aur controller update hone tak rakhe hain, baad me hatayenge.
  image: {
    filename: { type: String, default: "listingimage" },
    url: {
      type: String,
      default: DEFAULT_IMAGE,
      set: (v) => (v === "" ? DEFAULT_IMAGE : v),
    },
  },
  price: Number,

  reviews: [{ type: Schema.Types.ObjectId, ref: "Review" }],
  owner: { type: Schema.Types.ObjectId, ref: "User" },
  lastVerified: { type: Date },
  geometry: {
    type: { type: String, enum: ["Point"] },
    coordinates: { type: [Number] },
  },
});

// Place delete hone par uske reviews bhi delete ho jayein.
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
    await Report.deleteMany({ place: listing._id });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
Listing.CATEGORIES = CATEGORIES;

module.exports = Listing;