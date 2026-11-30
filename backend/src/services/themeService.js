"use strict";

const User = require("../models/User");
const AppError = require("../utils/AppError");

// Sirf yehi do values allowed hain (DB ENUM ke barabar)
const ALLOWED_THEMES = ["light", "dark"];

// =====================================================
// UPDATE THEME PREFERENCE (logged-in user ka apna)
// =====================================================

const updateThemePreferenceService = async (userId, themePreference) => {
  // typeof check zaroori hai, warna array/object bhi includes() se guzar sakte hain
  if (
    typeof themePreference !== "string" ||
    !ALLOWED_THEMES.includes(themePreference)
  ) {
    throw new AppError(
      'themePreference must be either "light" or "dark".',
      400,
      "INVALID_THEME_PREFERENCE"
    );
  }

  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  // Sirf ek field update hoti hai, baqi user data ko haath nahi lagta
  await user.update({ themePreference });

  return { themePreference: user.themePreference };
};

module.exports = {
  updateThemePreferenceService,
};