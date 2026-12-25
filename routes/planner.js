const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js");
const plannerController = require("../controllers/planner.js");

const router = express.Router();

// GET /planner: login ke bina bhi chalta hai
router.get("/", wrapAsync(plannerController.showPlanner));

module.exports = router;