const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isAdmin, validateLastVerified } = require("../middleware.js");
const adminController = require("../controllers/admin.js");

const router = express.Router();

router.get("/", isLoggedIn, isAdmin, wrapAsync(adminController.dashboard));
router.post("/reports/:reportId/resolve", isLoggedIn, isAdmin, wrapAsync(adminController.resolveReport));
router.post("/listings/:id/delete", isLoggedIn, isAdmin, wrapAsync(adminController.deletePlace));
router.post("/users/:id/delete", isLoggedIn, isAdmin, wrapAsync(adminController.deleteUser));
router.post("/reviews/:id/delete", isLoggedIn, isAdmin, wrapAsync(adminController.deleteReview));
router.post("/feedback/:id/approve", isLoggedIn, isAdmin, wrapAsync(adminController.approveFeedback));
router.post("/feedback/:id/delete", isLoggedIn, isAdmin, wrapAsync(adminController.deleteFeedback));
router.post(
  "/listings/:id/verify",
  isLoggedIn,
  isAdmin,
  validateLastVerified,
  wrapAsync(adminController.verifyPlace)
);

module.exports = router;
