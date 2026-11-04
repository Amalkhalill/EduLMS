
const { rateLimit } = require("express-rate-limit");
const { ContactMessage } = require("../models");

// Common response when a limit is exceeded
const createRateLimiter = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      code: "RATE_LIMIT_EXCEEDED",
      message,
    },
  });

// LOGIN: 5 requests per 15 minutes per IP
const loginLimiter = createRateLimiter(
  15 * 60 * 1000,
  5,
  "Too many login requests. Please try again later."
);

// FORGOT PASSWORD: 3 requests per 15 minutes per IP
const forgotPasswordLimiter = createRateLimiter(
  15 * 60 * 1000,
  3,
  "Too many password reset requests. Please try again later."
);

// EMAIL RESEND: 5 requests per hour per IP
const emailResendLimiter = createRateLimiter(
  60 * 60 * 1000,
  5,
  "Too many email requests. Please try again later."
);

// TOKEN VERIFICATION: 10 requests per 15 minutes per IP
const verifyEmailLimiter = createRateLimiter(
  15 * 60 * 1000,
  10,
  "Too many verification attempts. Please try again later."
);

// PASSWORD SETUP / RESET: 5 requests per 15 minutes per IP
const passwordTokenLimiter = createRateLimiter(
  15 * 60 * 1000,
  5,
  "Too many attempts. Please try again later."
);

// REFRESH TOKEN: 30 requests per minute per IP
const refreshTokenLimiter = createRateLimiter(
  60 * 1000,
  30,
  "Too many token refresh requests. Please try again later."
);



const demoRequestLimiter = createRateLimiter(
  60 * 60 * 1000,
  5,
  "Too many demo requests. Please try again later."
);

const contactMessageLimiter = createRateLimiter(
  60 * 60 * 1000,
  5,
  "Too many contact submissions. Please try again later."
);


module.exports = {
  loginLimiter,
  forgotPasswordLimiter,
  emailResendLimiter,
  verifyEmailLimiter,
  passwordTokenLimiter,
  refreshTokenLimiter,
  contactMessageLimiter,
  demoRequestLimiter,
};
