const mongoose = require("mongoose");
const Listing = require("../models/listing.js");

module.exports.index = async (req, res) => {
  const places = await Listing.find({ _id: { $in: req.user.wishlist || [] } });
  res.render("users/wishlist.ejs", { places });
};

module.exports.add = async (req, res) => {
  const listing = mongoose.isValidObjectId(req.params.id)
    ? await Listing.findById(req.params.id)
    : null;
  if (!listing) {
    req.flash("error", "This place does not exist.");
    return res.redirect("/listings");
  }
  await req.user.updateOne({ $addToSet: { wishlist: listing._id } });
  req.flash("success", "Place added to your wishlist.");
  const returnTo = typeof req.body.returnTo === "string" ? req.body.returnTo : "";
  const safeReturn = /^\/listings(?:\/[a-f\d]{24})?$/i.test(returnTo) ? returnTo : "/wishlist";
  res.redirect(safeReturn);
};

module.exports.remove = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    req.flash("error", "This place does not exist.");
    return res.redirect("/wishlist");
  }
  await req.user.updateOne({ $pull: { wishlist: req.params.id } });
  req.flash("success", "Place removed from your wishlist.");
  const returnTo = typeof req.body.returnTo === "string" ? req.body.returnTo : "";
  const safeReturn = /^\/listings(?:\/[a-f\d]{24})?$/i.test(returnTo) ? returnTo : "/wishlist";
  res.redirect(safeReturn);
};
