const express = require("express");
const multer = require("multer");
const wrapAsync = require("../utils/wrapAsync.js");
const {
  isLoggedIn,
  isVerified,
  isOwner,
  validateListing,
  validateReport,
} = require("../middleware.js");
const uploadGate = require("../utils/uploadGate.js");
const listingController = require("../controllers/listing.js");

const router = express.Router();

// Photos pehle memory me aati hain. Cloudinary par upload validation ke BAAD hota hai.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png"].includes(file.mimetype)) return cb(null, true);
    cb(new Error("ONLY_IMAGES"));
  },
});

// Upload ki galti par error page ke bajay form par message dikhata hai.
const uploadPhotos = (req, res, next) => {
  upload.array("listing[images]", 5)(req, res, (err) => {
    if (!err) return next();
    let message;
    if (err.message === "ONLY_IMAGES") message = "Only JPG or PNG photos are allowed";
    else if (err.code === "LIMIT_FILE_SIZE") message = "Each photo must be smaller than 5 MB";
    else if (["LIMIT_FILE_COUNT", "LIMIT_UNEXPECTED_FILE"].includes(err.code))
      message = "Maximum 5 photos allowed";
    else return next(err);
    req.flash("error", message);
    res.redirect(req.get("Referrer") || "/listings");
  });
};

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(isLoggedIn, isVerified, uploadGate, uploadPhotos, validateListing, wrapAsync(listingController.createListing));

router.get("/new", isLoggedIn, isVerified, wrapAsync(listingController.renderNewForm));

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(isLoggedIn, isOwner, isVerified, uploadGate, uploadPhotos, validateListing, wrapAsync(listingController.updateListing))
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

router.get("/:id/edit", isLoggedIn, isOwner, isVerified, wrapAsync(listingController.renderEditForm));
router.post("/:id/report", isLoggedIn, isVerified, validateReport, wrapAsync(listingController.createReport));

module.exports = router;