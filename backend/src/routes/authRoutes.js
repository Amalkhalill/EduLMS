
const express = require("express");

const {
  login,
  getProfile,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  setPassword,
  resendVerificationEmail,
  resendPasswordSetupEmail,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();


// =====================================================
// EMAIL VERIFICATION
// =====================================================

router.get(
  "/verify-email/:token",
  verifyEmail
);


// =====================================================
// AUTH
// =====================================================



router.post(
  "/login",
  login
);

router.post(
  "/refresh-token",
  refreshToken
);

router.post(
  "/logout",
  logout
);


// =====================================================
// PROFILE
// =====================================================

router.get(
  "/profile",
  protect,
  getProfile
);


// =====================================================
// ADMIN
// =====================================================

router.get(
  "/admin",
  protect,
  authorize("admin"),
  getProfile
);


// =====================================================
// PASSWORD
// =====================================================

router.post(
  "/forgot-password",
  forgotPassword
);

router.post(
  "/reset-password/:token",
  resetPassword
);
// =====================================================
// SET PASSWORD
// =====================================================

router.post(
  "/set-password/:token",
  setPassword
);


// =====================================================
// RESEND PASSWORD SETUP EMAIL
// =====================================================

router.post(
  "/resend-password-setup",
  resendPasswordSetupEmail
);

// =====================================================
// EMAIL VERIFICATION
// =====================================================

router.post(
  "/resend-verification-email",
  resendVerificationEmail
);


module.exports = router;
