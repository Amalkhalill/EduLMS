const express = require("express");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const {
  getDashboard,
  getRecentSchools,
} = require("../controllers/dashboardController");


const router = express.Router();


router.get(
  "/",
  protect,
  getDashboard
);

router.get(
  "/recent-schools",
  protect,
  authorize("super_admin"),
  getRecentSchools
);


module.exports = router;