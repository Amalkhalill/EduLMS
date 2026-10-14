const express = require("express");

const router = express.Router();

const {
  createDemoRequest,
  getDemoRequests,
  getDemoRequestID,
  updateDemoRequestStatus
} = require("../controllers/demoRequestController");
const authorize =require("../middleware/roleMiddleware")
const protect =require ("../middleware/authMiddleware")


// Create  Demo Request
router.post("/", createDemoRequest);


// get all demo request only suoer admin can get 
router.get(
  "/",
  protect,
  authorize("super_admin"),
  getDemoRequests
);
router.get(
    "/:id",
    protect,
    authorize("super_admin"),
    getDemoRequestID,
)


router.patch(
  "/:id/status",
  protect,
  authorize("super_admin"),
  updateDemoRequestStatus
);


module.exports = router;