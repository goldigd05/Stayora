const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const geocodingClient = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });

// Location se map coordinates; na mile to undefined
const findGeometry = async ({ location, country }) => {
  const response = await geocodingClient
    .forwardGeocode({ query: `${location}, ${country}`, limit: 1 })
    .send();
  return response.body.features[0]?.geometry;
};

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

// GET /listings/new (async rehne do, wrapAsync ko Promise chahiye)
module.exports.renderNewForm = async (req, res) => {
  res.render("./listings/new.ejs");
};

// GET /listings/:id
module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listing = mongoose.isValidObjectId(id)
    ? await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner")
    : null;
  if (!listing) {
    req.flash("error", "This listing does not exist");
    return res.redirect("/listings");
  }
  res.render("./listings/show.ejs", { listing });
};

// POST /listings
module.exports.createListing = async (req, res) => {
  const geometry = await findGeometry(req.body.listing);
  if (!geometry) {
    req.flash("error", "Location not found. Please enter a city or area name");
    return res.redirect("/listings/new");
  }
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.geometry = geometry;
  if (req.file) {
    newListing.image = { url: req.file.path, filename: req.file.filename };
  }
  await newListing.save();
  req.flash("success", "New Listing Created");
  res.redirect("/listings");
};

// GET /listings/:id/edit (listing ka check isOwner mein ho chuka hai)
module.exports.renderEditForm = async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  // Cloudinary se chhoti preview image
  const originalImageUrl = listing.image.url.replace("/upload", "/upload/w_250");
  res.render("./listings/edit.ejs", { listing, originalImageUrl });
};

// PUT /listings/:id
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  const data = req.body.listing;
  // Jagah badli ho tabhi map dobara dhoondo
  if (data.location !== listing.location || data.country !== listing.country) {
    const geometry = await findGeometry(data);
    if (!geometry) {
      req.flash("error", "Location not found. Please enter a city or area name");
      return res.redirect(`/listings/${id}/edit`);
    }
    listing.geometry = geometry;
  }
  listing.set(data);
  if (req.file) {
    listing.image = { url: req.file.path, filename: req.file.filename };
  }
  await listing.save();
  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

// DELETE /listings/:id
module.exports.destroyListing = async (req, res) => {
  await Listing.findByIdAndDelete(req.params.id);
  req.flash("success", "Listing Deleted");
  res.redirect("/listings");
};