const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const Report = require("../models/report.js");
const { cloudinary } = require("../cloudConfig.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const { keepForm } = require("../utils/form.js");
const { pageNumber, pageCount } = require("../utils/paginate.js");
const PAGE_SIZE = 12;
let geocodingClient;

// Location se map coordinates; na mile to undefined
const findGeometry = async ({ location, state, country }) => {
  const query = [location, state, country].filter(Boolean).join(", ");
  try {
    // Token na ho to app start hote hi crash nahi hoti
    geocodingClient ||= mbxGeocoding({ accessToken: process.env.MAP_TOKEN });
    const response = await geocodingClient.forwardGeocode({ query, limit: 1 }).send();
    return response.body.features[0]?.geometry;
  } catch (err) {
    console.error("Geocoding failed:", err.message);
    return undefined;
  }
};

// Ek photo (memory se) Cloudinary par bhejta hai
const uploadOne = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "Stayora_DEV", allowed_formats: ["jpg", "jpeg", "png"] },
      (err, result) =>
        err ? reject(err) : resolve({ url: result.secure_url, filename: result.public_id })
    );
    stream.end(file.buffer);
  });

// Cloudinary se photos hatata hai; koi fail ho to bhi app nahi rukti
const removePhotos = (images = []) =>
  Promise.allSettled(images.map((img) => cloudinary.uploader.destroy(img.filename)));

// Saari photos upload; ek bhi fail ho to baaki bhi hata deta hai
const uploadAll = async (files) => {
  const results = await Promise.allSettled(files.map(uploadOne));
  const uploaded = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
  const failed = results.find((r) => r.status === "rejected");
  if (failed) {
    await removePhotos(uploaded);
    throw failed.reason;
  }
  return uploaded;
};

// GET /listings: search (q) aur filters (city, category, budget)
module.exports.index = async (req, res) => {
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  const like = (v) => new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

  const q = text(req.query.q);
  const city = text(req.query.city);
  const category = Listing.CATEGORIES.includes(req.query.category) ? req.query.category : "";
  const budget = Number(req.query.budget) > 0 ? Number(req.query.budget) : "";

  const filter = {};
  const andFilters = [];
  if (q) {
    andFilters.push({
      $or: ["title", "location", "state", "country", "category"].map((f) => ({ [f]: like(q) })),
    });
  }
  if (city) {
    andFilters.push({ $or: [{ location: like(city) }, { state: like(city) }] });
  }
  if (andFilters.length) filter.$and = andFilters;
  if (category) filter.category = category;

  let page = pageNumber(req.query.page);
  let allListings;
  let total;

  // Budget = ek aadmi ka ek din ka total kharcha
  // Jis place ka kharcha pata nahi (0), use budget filter me nahi dikhate
  if (budget) {
    const perDay = (l) => (l.ticket || 0) + (l.foodCost || 0) + (l.localCost || 0);
    const matches = (await Listing.find(filter)).filter((l) => perDay(l) > 0 && perDay(l) <= budget);
    total = matches.length;
    page = Math.min(page, pageCount(total, PAGE_SIZE));
    allListings = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  } else {
    total = await Listing.countDocuments(filter);
    page = Math.min(page, pageCount(total, PAGE_SIZE));
    allListings = await Listing.find(filter).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE);
  }

  res.render("./listings/index.ejs", {
    allListings, q, city, category, budget,
    total, page, totalPages: pageCount(total, PAGE_SIZE),
    query: Object.fromEntries(Object.entries({ q, city, category, budget }).filter(([, v]) => v)),
    categories: Listing.CATEGORIES,
  });
};

// GET /listings/new (async rehne do, wrapAsync ko Promise chahiye)
module.exports.renderNewForm = async (req, res) => {
  res.render("./listings/new.ejs", { categories: Listing.CATEGORIES });
};

// GET /listings/:id
module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listing = mongoose.isValidObjectId(id)
    ? await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author", select: "username" } })
        .populate("owner", "username")
    : null;
  if (!listing) {
    req.flash("error", "This place does not exist");
    return res.redirect("/listings");
  }
  const hasReported = req.user
    ? await Report.exists({ place: listing._id, reporter: req.user._id })
    : false;
  res.render("./listings/show.ejs", { listing, hasReported: Boolean(hasReported) });
};

// POST /listings
module.exports.createListing = async (req, res) => {
  if (!req.files?.length) {
    keepForm(req, req.body.listing);
    req.flash("error", "Add at least 1 photo");
    return res.redirect("/listings/new");
  }
  const geometry = await findGeometry(req.body.listing);
  if (!geometry) {
    keepForm(req, req.body.listing);
    req.flash("error", "Location not found or map service unavailable. Please check the city name and try again");
    return res.redirect("/listings/new");
  }
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.geometry = geometry;
  newListing.images = await uploadAll(req.files);
  newListing.image = newListing.images[0]; // cover photo
  try {
    await newListing.save();
  } catch (err) {
    await removePhotos(newListing.images);
    throw err;
  }
  req.flash("success", "New place added");
  res.redirect("/listings");
};

// GET /listings/:id/edit (listing ka check isOwner mein ho chuka hai)
module.exports.renderEditForm = async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  res.render("./listings/edit.ejs", { listing, categories: Listing.CATEGORIES });
};

// PUT /listings/:id (nayi photos chuni to purani sab replace hoti hain)
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  const data = req.body.listing;
  if (["location", "state", "country"].some((f) => data[f] !== listing[f])) {
    const geometry = await findGeometry(data);
    if (!geometry) {
      keepForm(req, data);
      req.flash("error", "Location not found or map service unavailable. Please check the city name and try again");
      return res.redirect(`/listings/${id}/edit`);
    }
    listing.geometry = geometry;
  }
  // visitHours khali kiya ho to purani value bhi hat jaye
  listing.set({ ...data, visitHours: data.visitHours, visitHoursMax: data.visitHoursMax });
  let oldImages = [];
  if (req.files?.length) {
    oldImages = listing.images.map((img) => ({ filename: img.filename }));
    listing.images = await uploadAll(req.files);
    listing.image = listing.images[0];
  }
  await listing.save();
  await removePhotos(oldImages);
  req.flash("success", "Place updated");
  res.redirect(`/listings/${id}`);
};

// DELETE /listings/:id
module.exports.destroyListing = async (req, res) => {
  const listing = await Listing.findByIdAndDelete(req.params.id);
  if (listing) {
    const User = require("../models/user.js");
    await User.updateMany({}, { $pull: { wishlist: listing._id } });
  }
  await removePhotos(listing?.images);
  if (listing && !listing.images?.length && listing.image?.filename && listing.image.filename !== "listingimage") {
    await removePhotos([listing.image]);
  }
  req.flash("success", "Place deleted");
  res.redirect("/listings");
};

module.exports.createReport = async (req, res) => {
  const { id } = req.params;
  const listing = mongoose.isValidObjectId(id) ? await Listing.findById(id) : null;
  if (!listing) {
    req.flash("error", "This place does not exist");
    return res.redirect("/listings");
  }
  try {
    await Report.create({
      place: listing._id,
      reporter: req.user._id,
      reason: req.body.reason,
      reportType: req.body.reportType,
    });
    req.flash("success", "Report submitted");
  } catch (err) {
    if (err.code === 11000) {
      req.flash("error", "You have already reported this place");
    } else {
      throw err;
    }
  }
  res.redirect(`/listings/${id}`);
};