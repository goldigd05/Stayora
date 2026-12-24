const Listing = require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

// GET /listings (optional search q)
module.exports.index = async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const searchRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const filter = q
        ? { $or: [{ title: searchRegex }, { location: searchRegex }, { country: searchRegex }] }
        : {};
    const allListings = await Listing.find(filter);
    res.render("./listings/index.ejs", { allListings, q });
};

// GET /listings/new
module.exports.renderNewForm = async (req, res) => {
    res.render("./listings/new.ejs");
};
// GET /listings/:id
module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");
    if (!listing) {
        req.flash("error", "This listing does not exist");
        return res.redirect("/listings");
    }
    res.render("./listings/show.ejs", { listing });
};

// POST /listings
module.exports.createListing = async (req, res ,next) => {

 let response =await   geocodingClient.forwardGeocode({
  query:req.body.listing.location,
  limit: 2,
})
  .send()

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.geometry = response.body.features[0].geometry;
    if (req.file) {
        newListing.image = { url: req.file.path, filename: req.file.filename };
    }
   let savedListings = await newListing.save();
    req.flash("success", "New Listing Created");
    res.redirect("/listings");
};

// GET /listings/:id/edit
module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "This listing does not exist");
        return res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
  originalImageUrl =  originalImageUrl.replace("/upload", "/upload/w_250")//ye image ki qaity ko km kr rha hai

    res.render("./listings/edit.ejs", { listing,originalImageUrl });
};

// PUT /listings/:id
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    if (!listing) {
        req.flash("error", "This listing does not exist");
        return res.redirect("/listings");
    }
    if (typeof req.file != "undefined") {
        listing.image = { url: req.file.path, filename: req.file.filename };
        await listing.save();
    }
    req.flash("success", "Listing Updated");
    res.redirect(`/listings/${id}`);
};

// DELETE /listings/:id
module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted");
    res.redirect("/listings");
};
module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body || {});
  if (error) {
    const errMsg = error.details.map((el) => el.message).join(", ");
    throw new ExpressError(400, errMsg);
  }
  next();
};