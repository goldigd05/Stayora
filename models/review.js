// Review schema
const mongoose = require("mongoose");
const { Schema } = mongoose;

const reviewSchema = new Schema({
  place: { type: Schema.Types.ObjectId, ref: "Listing" },
  comment: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  createdAT: {
    type: Date,
    required: true,
    default: Date.now, // bina (), taaki har review ko apna time mile
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  amountSpent: { type: Number, min: 0, default: 0 },
});

reviewSchema.index({ place: 1, author: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("Review", reviewSchema);