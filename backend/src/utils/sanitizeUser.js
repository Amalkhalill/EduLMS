const sanitizeUser = (user) => {
  const userObject = user.toJSON();

  delete userObject.password;
  delete userObject.refreshToken;

  delete userObject.passwordSetupToken;
  delete userObject.passwordSetupExpiry;

  delete userObject.emailVerificationToken;
  delete userObject.emailVerificationExpiry;
  delete userObject.lastVerificationEmailSent;

  delete userObject.resetPasswordToken;
  delete userObject.resetPasswordExpiry;

  return userObject;
};

module.exports = sanitizeUser;