const Review = require("../models/review.js");
const Listing = require("../models/listing.js");


module.exports.createReview = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    // Form data se Review document banata hai; models/review.js me schema defined hai.
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id; // Logged-in user ko review author banata hai.
    // Naye review ka reference listing ke reviews array me jodta hai.
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    req.flash("success", "new review created");
    res.redirect(`/listings/${id}`);

};
module.exports.deleteReview =async (req, res) => {
    let id = req.params.id.trim();
    let reviewId = req.params.reviewId.trim();
    // $pull array se diye gaye reviewId ko remove karta hai; filter me id parent listing ki hai.
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } }); //kya kiyA KI PULL KE ACCORDING GIVE REVIEW ARRAYSE ID NIKALO AUR USSE BHEJO UPDAT EKO VO US  ID KI BVALUSE KO DELETE KRENEG ur updat eme jo  id hai vo listing ki id hai vol rha hai  id id ki lisritng me jao uska review aray se ye delete kr do review 
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "new review deleted");
    res.redirect(`/listings/${id}`);
};