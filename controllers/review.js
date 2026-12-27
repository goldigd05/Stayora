const mongoose = require("mongoose");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

// POST /listings/:id/reviews
module.exports.createReview = async (req, res) => {
  const { id } = req.params;
  const listing = mongoose.isValidObjectId(id) ? await Listing.findById(id) : null;
  if (!listing) {
    req.flash("error", "This listing does not exist");
    return res.redirect("/listings");
  }
  if (listing.owner?.equals(req.user._id)) {
    req.flash("error", "You cannot review your own place");
    return res.redirect(`/listings/${id}`);
  }
  const existingReview = await Review.findOne({
    $or: [{ place: listing._id, author: req.user._id }, { _id: { $in: listing.reviews }, author: req.user._id }],
  });
  if (existingReview) {
    req.flash("error", "You have already reviewed this place");
    return res.redirect(`/listings/${id}`);
  }
  const newReview = new Review(req.body.review);
  newReview.author = req.user._id;
  newReview.place = listing._id;
  listing.reviews.push(newReview);
  try {
    await newReview.save();
  } catch (err) {
    // Double click: database doosra review rok deta hai
    if (err.code !== 11000) throw err;
    req.flash("error", "You have already reviewed this place");
    return res.redirect(`/listings/${id}`);
  }
  await listing.save();
  req.flash("success", "Review added");
  res.redirect(`/listings/${id}`);
};

// DELETE /listings/:id/reviews/:reviewId
module.exports.deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;
  // $pull: listing ke reviews array se is review ki id hatata hai
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);
  req.flash("success", "Review deleted");
  res.redirect(`/listings/${id}`);
};