const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isAdmin } = require("../middleware.js");
const adminController = require("../controllers/admin.js");

const router = express.Router();

router.get("/", isLoggedIn, isAdmin, wrapAsync(adminController.dashboard));
router.post("/reports/:reportId/resolve", isLoggedIn, isAdmin, wrapAsync(adminController.resolveReport));
router.post("/listings/:id/delete", isLoggedIn, isAdmin, wrapAsync(adminController.deletePlace));
router.post("/users/:id/delete", isLoggedIn, isAdmin, wrapAsync(adminController.deleteUser));
router.post("/reviews/:id/delete", isLoggedIn, isAdmin, wrapAsync(adminController.deleteReview));

module.exports = router;
