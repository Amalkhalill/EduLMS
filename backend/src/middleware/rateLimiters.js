const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const MINUTE = 60 * 1000;

// IPv6 ke liye safe IP key (agar helper maujood na ho to simple req.ip)
const ipKey = (req) =>
  typeof ipKeyGenerator === "function" ? ipKeyGenerator(req.ip) : req.ip;

const emailOf = (req) =>
  String(req.body?.email ?? "").trim().toLowerCase();

// IP + email: ek school ke bohot saare students ek IP se aate hain,
// isliye sirf IP par limit lagane se sab block ho jate.
const ipAndEmailKey = (req) => `${ipKey(req)}|${emailOf(req)}`;

const createRateLimiter = (windowMs, limit, message, options = {}) =>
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
    ...options,
  });

// LOGIN (per IP + email): sirf NAKAM attempts ginti hain
const loginLimiter = createRateLimiter(
  15 * MINUTE,
  10,
  "Too many failed login attempts. Please try again in 15 minutes.",
  {
    keyGenerator: ipAndEmailKey,
    skipSuccessfulRequests: true,
  }
);

// LOGIN (per IP, bohot zyada limit): alag alag emails try karne walay
// attacker ke liye. School ke normal students is tak nahi pahunchte.
const loginIpLimiter = createRateLimiter(
  15 * MINUTE,
  200,
  "Too many failed login attempts from this network. Please try again later.",
  {
    keyGenerator: (req) => ipKey(req),
    skipSuccessfulRequests: true,
  }
);

// FORGOT PASSWORD: 3 requests / 15 min per IP + email
const forgotPasswordLimiter = createRateLimiter(
  15 * MINUTE,
  3,
  "Too many password reset requests. Please try again later.",
  { keyGenerator: ipAndEmailKey }
);

// EMAIL RESEND: 5 requests / hour per IP + email
const emailResendLimiter = createRateLimiter(
  60 * MINUTE,
  5,
  "Too many email requests. Please try again later.",
  { keyGenerator: ipAndEmailKey }
);

// TOKEN VERIFICATION: tokens 64-hex hain (guess nahi ho sakte),
// is liye limit zyada hai taake naye students ek sath verify kar sakein.
const verifyEmailLimiter = createRateLimiter(
  15 * MINUTE,
  60,
  "Too many verification attempts. Please try again later."
);

// PASSWORD SETUP / RESET
const passwordTokenLimiter = createRateLimiter(
  15 * MINUTE,
  30,
  "Too many attempts. Please try again later."
);

// REFRESH TOKEN: har user 15 min mein ek baar refresh karta hai,
// is liye ek bade school ke liye 120/min kaafi hai.
const refreshTokenLimiter = createRateLimiter(
  MINUTE,
  120,
  "Too many token refresh requests. Please try again later."
);

const demoRequestLimiter = createRateLimiter(
  60 * MINUTE,
  5,
  "Too many demo requests. Please try again later."
);

const contactMessageLimiter = createRateLimiter(
  60 * MINUTE,
  5,
  "Too many contact submissions. Please try again later."
);

module.exports = {
  loginLimiter,
  loginIpLimiter,
  forgotPasswordLimiter,
  emailResendLimiter,
  verifyEmailLimiter,
  passwordTokenLimiter,
  refreshTokenLimiter,
  contactMessageLimiter,
  demoRequestLimiter,
};