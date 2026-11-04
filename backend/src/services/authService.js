
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateToken");

const sanitizeUser = require("../utils/sanitizeUser");
const sendEmail = require("../utils/sendEmail");
const verificationEmail = require("../utils/verificationEmail");
const passwordSetupEmail = require("../utils/passwordSetupEmail");
const AppError = require("../utils/AppError");

// =====================================================
// CONSTANTS
// =====================================================
const MIN_PASSWORD_LENGTH = 8;
// bcrypt sirf pehle 72 bytes use karta hai
const MAX_PASSWORD_BYTES = 72;

const assertValidPassword = (password) => {
  if (
    typeof password !== "string" ||
    password.length < MIN_PASSWORD_LENGTH
  ) {
    throw new AppError(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      400,
      "INVALID_PASSWORD"
    );
  }

  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    throw new AppError(
      "Password is too long.",
      400,
      "INVALID_PASSWORD"
    );
  }
};

const BCRYPT_SALT_ROUNDS = 10;
const RESET_PASSWORD_TOKEN_EXPIRY = 10 * 60 * 1000;
const EMAIL_TOKEN_EXPIRY = 24 * 60 * 60 * 1000;
const VERIFICATION_EMAIL_RATE_LIMIT = 60 * 1000;

// =====================================================
// PASSWORD SETUP TOKEN HELPER
// =====================================================

const generatePasswordSetupToken = () => ({
  passwordSetupToken: crypto.randomBytes(32).toString("hex"),
  passwordSetupExpiry: new Date(
    Date.now() + EMAIL_TOKEN_EXPIRY
  ),
});

// =====================================================
// LOGIN USER
// =====================================================

const loginUser = async (userData) => {
  const { email, password } = userData;

  const user = await User.findOne({
    where: { email },
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "Your account is inactive. Please contact the administrator.",
      403,
      "ACCOUNT_INACTIVE"
    );
  }

  if (!user.isVerified) {
    throw new AppError(
      "Please verify your email before logging in.",
      403,
      "ACCOUNT_NOT_VERIFIED"
    );
  }

  if (!user.password) {
    throw new AppError(
      "Please create your password before logging in.",
      400,
      "PASSWORD_NOT_SET"
    );
  }

  const isMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!isMatch) {
    throw new AppError(
      "Invalid credentials.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await user.update({ refreshToken });

  return {
    ...sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

// =====================================================
// REFRESH ACCESS TOKEN
// =====================================================

const refreshAccessToken = async (token) => {
  if (!token) {
    throw new AppError(
      "Refresh token required.",
      401,
      "REFRESH_TOKEN_REQUIRED"
    );
  }

  const user = await User.findOne({
    where: { refreshToken: token },
  });

  if (!user) {
    throw new AppError(
      "Invalid refresh token.",
      401,
      "INVALID_REFRESH_TOKEN"
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "User account is inactive.",
      403,
      "ACCOUNT_INACTIVE"
    );
  }

  try {
    jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET
    );
  } catch (error) {
    throw new AppError(
      "Refresh token expired.",
      401,
      "REFRESH_TOKEN_EXPIRED"
    );
  }

  const accessToken = generateAccessToken(user);

  return { accessToken };
};

// =====================================================
// LOGOUT USER
// =====================================================

const logoutUser = async (token) => {
  if (!token) {
    throw new AppError(
      "Refresh token required.",
      401,
      "REFRESH_TOKEN_REQUIRED"
    );
  }

  const user = await User.findOne({
    where: { refreshToken: token },
  });

  if (!user) {
    throw new AppError(
      "Invalid refresh token.",
      401,
      "INVALID_REFRESH_TOKEN"
    );
  }

  await user.update({ refreshToken: null });

  return true;
};

// =====================================================
// FORGOT PASSWORD
// =====================================================

const forgotPasswordService = async (email) => {
  const user = await User.findOne({
    where: { email },
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  const resetTokenExpiry = new Date(
    Date.now() + RESET_PASSWORD_TOKEN_EXPIRY
  );

  await user.update({
    resetPasswordToken: resetToken,
    resetPasswordExpiry: resetTokenExpiry,
  });

  const resetLink =
    `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  const message = `
    <p>
      Click the link below to reset your password:
    </p>

    <p>
      <a href="${resetLink}">
        Reset Password
      </a>
    </p>

    <p>
      This link will expire in 10 minutes.
    </p>
  `;

  await sendEmail(
    user.email,
    "Password Reset Request",
    message
  );

  return "Password reset email sent successfully.";
};

// =====================================================
// RESET PASSWORD
// =====================================================

const resetPasswordService = async (
  token,
  newPassword
) => {
  assertValidPassword(newPassword);

  const user = await User.findOne({
    where: { resetPasswordToken: token },
  });

  if (!user) {
    throw new AppError(
      "Invalid reset token.",
      400,
      "INVALID_RESET_TOKEN"
    );
  }

  if (
    !user.resetPasswordExpiry ||
    user.resetPasswordExpiry < new Date()
  ) {
    throw new AppError(
      "Reset token expired.",
      400,
      "RESET_TOKEN_EXPIRED"
    );
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    BCRYPT_SALT_ROUNDS
  );

  await user.update({
    password: hashedPassword,
    resetPasswordToken: null,
    resetPasswordExpiry: null,
  });

  return "Password reset successfully.";
};

// =====================================================
// VERIFY EMAIL
// =====================================================

const verifyEmailService = async (token) => {
  const user = await User.findOne({
    where: { emailVerificationToken: token },
  });

  if (!user) {
    throw new AppError(
      "Invalid verification token.",
      400,
      "INVALID_VERIFICATION_TOKEN"
    );
  }

  if (
    !user.emailVerificationExpiry ||
    user.emailVerificationExpiry < new Date()
  ) {
    throw new AppError(
      "Verification token has expired.",
      400,
      "VERIFICATION_TOKEN_EXPIRED"
    );
  }

  const {
    passwordSetupToken,
    passwordSetupExpiry,
  } = generatePasswordSetupToken();

  // Preserve the existing verification update behavior.
  user.isVerified = true;
  user.emailVerificationToken = null;
  user.emailVerificationExpiry = null;

  await user.save();

  await user.update({
    passwordSetupToken,
    passwordSetupExpiry,
  });

  const passwordSetupLink =
    `${process.env.CLIENT_URL}/set-password/${passwordSetupToken}`;

  const emailBody = passwordSetupEmail(
    user.firstName,
    passwordSetupLink
  );

  await sendEmail(
    user.email,
    "Create your LMS password",
    emailBody
  );

  return {
    message:
      "Email verified successfully. A password setup email has been sent.",
  };
};

// =====================================================
// RESEND VERIFICATION EMAIL
// =====================================================

const resendVerificationEmailService = async (
  email
) => {
  const user = await User.findOne({
    where: { email },
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (user.isVerified) {
    throw new AppError(
      "Email is already verified.",
      400,
      "EMAIL_ALREADY_VERIFIED"
    );
  }

  const now = new Date();

  if (
    user.lastVerificationEmailSent &&
    now - user.lastVerificationEmailSent <
    VERIFICATION_EMAIL_RATE_LIMIT
  ) {
    throw new AppError(
      "Please wait before requesting another verification email.",
      429,
      "VERIFICATION_EMAIL_RATE_LIMIT"
    );
  }

  const verificationToken = crypto.randomBytes(32).toString("hex");

  const verificationExpiry = new Date(
    Date.now() + EMAIL_TOKEN_EXPIRY
  );

  await user.update({
    emailVerificationToken: verificationToken,
    emailVerificationExpiry: verificationExpiry,
    lastVerificationEmailSent: new Date(),
  });

  const verificationLink =
    `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

  const emailBody = verificationEmail(
    user.firstName,
    verificationLink
  );

  await sendEmail(
    user.email,
    "Verify your email",
    emailBody
  );

  return {
    message: "Verification email sent successfully.",
  };
};

// =====================================================
// SET PASSWORD FOR NEWLY VERIFIED USER
// =====================================================

const setPasswordService = async (
  token,
  newPassword
) => {
  assertValidPassword(newPassword);
  const user = await User.findOne({
    where: { passwordSetupToken: token },
  });

  if (!user) {
    throw new AppError(
      "Invalid or expired password setup link.",
      400,
      "INVALID_PASSWORD_SETUP_TOKEN"
    );
  }

  if (
    !user.passwordSetupExpiry ||
    user.passwordSetupExpiry < new Date()
  ) {
    throw new AppError(
      "Password setup link has expired.",
      400,
      "PASSWORD_SETUP_TOKEN_EXPIRED"
    );
  }

  if (!user.isVerified) {
    throw new AppError(
      "Please verify your email before creating a password.",
      403,
      "EMAIL_NOT_VERIFIED"
    );
  }

  if (user.password) {
    throw new AppError(
      "Password has already been created.",
      400,
      "PASSWORD_ALREADY_CREATED"
    );
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    BCRYPT_SALT_ROUNDS
  );

  await user.update({
    password: hashedPassword,
    passwordSetupToken: null,
    passwordSetupExpiry: null,
  });

  return {
    message:
      "Password created successfully. You can now log in.",
  };
};

// =====================================================
// RESEND PASSWORD SETUP EMAIL
// =====================================================

const resendPasswordSetupEmailService = async (email) => {
  const user = await User.findOne({
    where: { email },
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (!user.isVerified) {
    throw new AppError(
      "Please verify your email before requesting a password setup link.",
      403,
      "EMAIL_NOT_VERIFIED"
    );
  }

  if (user.password) {
    throw new AppError(
      "Password has already been created.",
      400,
      "PASSWORD_ALREADY_CREATED"
    );
  }

  const {
    passwordSetupToken,
    passwordSetupExpiry,
  } = generatePasswordSetupToken();

  await user.update({
    passwordSetupToken,
    passwordSetupExpiry,
  });

  const passwordSetupLink =
    `${process.env.CLIENT_URL}/set-password/${passwordSetupToken}`;

  const emailBody = passwordSetupEmail(
    user.firstName,
    passwordSetupLink
  );

  await sendEmail(
    user.email,
    "Create your LMS password",
    emailBody
  );

  return {
    message: "A new password setup email has been sent.",
  };
};

// =====================================================
// GET PROFILE
// =====================================================

const getProfileService = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  return sanitizeUser(user);
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  loginUser,
  refreshAccessToken,
  logoutUser,
  forgotPasswordService,
  resetPasswordService,
  verifyEmailService,
  setPasswordService,
  resendPasswordSetupEmailService,
  resendVerificationEmailService,
  getProfileService,
};
