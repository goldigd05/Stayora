const mongoose = require("mongoose");
const { Schema } = mongoose;

const reportSchema = new Schema({
  place: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
  reporter: { type: Schema.Types.ObjectId, ref: "User", required: true },
  reportType: {
    type: String,
    enum: ["Info is outdated", "Incorrect information", "Safety concern", "Other"],
    default: "Other",
  },
  reason: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

reportSchema.index({ place: 1, reporter: 1 }, { unique: true });

module.exports = mongoose.model("Report", reportSchema);
