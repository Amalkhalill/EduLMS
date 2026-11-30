const express = require("express");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const {
  getDashboard,
  getRecentSchools,
  getTenantGrowth,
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

router.get(
  "/tenant-growth",
  protect,
  authorize("super_admin"),
  getTenantGrowth
);


module.exports = router;