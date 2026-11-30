const express = require("express");

const {
  login,
  superAdminLogin,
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

const { updateMyTheme } = require("../controllers/themeController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const {
  loginLimiter,
  loginIpLimiter,
  forgotPasswordLimiter,
  emailResendLimiter,
  verifyEmailLimiter,
  passwordTokenLimiter,
  refreshTokenLimiter,
} = require("../middleware/rateLimiters")

const router = express.Router();


// =====================================================
// EMAIL VERIFICATION
// =====================================================

router.get(
  "/verify-email/:token",
  verifyEmailLimiter,
  verifyEmail
);


// =====================================================
// AUTH
// =====================================================

// School portal: admin, teacher, student (needs schoolCode)
router.post(
  "/login",
  loginIpLimiter,
  loginLimiter,
  login
);

// Super Admin portal
router.post(
  "/super-admin/login",
  loginIpLimiter,
  loginLimiter,
  superAdminLogin
);

router.post(
  "/refresh-token",
  refreshTokenLimiter,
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

// Logged-in user apna theme (light/dark) badal sakta hai.
router.patch(
  "/me/theme",
  protect,
  updateMyTheme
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
  forgotPasswordLimiter,
  forgotPassword
);

router.post(
  "/reset-password/:token",
  passwordTokenLimiter,
  resetPassword
);

router.post(
  "/set-password/:token",
  passwordTokenLimiter,
  setPassword
);

router.post(
  "/resend-password-setup",
  emailResendLimiter,
  resendPasswordSetupEmail
);


// =====================================================
// EMAIL VERIFICATION
// =====================================================

router.post(
  "/resend-verification-email",
  emailResendLimiter,
  resendVerificationEmail
);


module.exports = router;

// const express = require("express");

// const {
//   login,
//   superAdminLogin,
//   getProfile,
//   refreshToken,
//   logout,
//   forgotPassword,
//   resetPassword,
//   verifyEmail,
//   setPassword,
//   resendVerificationEmail,
//   resendPasswordSetupEmail,
// } = require("../controllers/authController");

// const { updateMyTheme } = require("../controllers/themeController");

// const protect = require("../middleware/authMiddleware");
// const authorize = require("../middleware/roleMiddleware");

// const router = express.Router();


// // =====================================================
// // EMAIL VERIFICATION
// // =====================================================

// router.get(
//   "/verify-email/:token",
//   verifyEmail
// );


// // =====================================================
// // AUTH
// // =====================================================

// // School portal: admin, teacher, student (needs schoolCode)
// router.post(
//   "/login",
//   login
// );

// // Super Admin portal
// router.post(
//   "/super-admin/login",
//   superAdminLogin
// );

// router.post(
//   "/refresh-token",
//   refreshToken
// );

// router.post(
//   "/logout",
//   logout
// );


// // =====================================================
// // PROFILE
// // =====================================================

// router.get(
//   "/profile",
//   protect,
//   getProfile
// );

// // Logged-in user apna theme (light/dark) badal sakta hai.
// // Sab roles allowed hain, is liye sirf protect lagaya hai.
// router.patch(
//   "/me/theme",
//   protect,
//   updateMyTheme
// );


// // =====================================================
// // ADMIN
// // =====================================================

// router.get(
//   "/admin",
//   protect,
//   authorize("admin"),
//   getProfile
// );


// // =====================================================
// // PASSWORD
// // =====================================================

// router.post(
//   "/forgot-password",
//   forgotPassword
// );

// router.post(
//   "/reset-password/:token",
//   resetPassword
// );
// // =====================================================
// // SET PASSWORD
// // =====================================================

// router.post(
//   "/set-password/:token",
//   setPassword
// );


// // =====================================================
// // RESEND PASSWORD SETUP EMAIL
// // =====================================================

// router.post(
//   "/resend-password-setup",
//   resendPasswordSetupEmail
// );

// // =====================================================
// // EMAIL VERIFICATION
// // =====================================================

// router.post(
//   "/resend-verification-email",
//   resendVerificationEmail
// );


// module.exports = router;
