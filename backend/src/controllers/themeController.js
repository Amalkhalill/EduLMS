"use strict";

const asyncHandler = require("../middleware/asyncHandler");
const {
  updateThemePreferenceService,
} = require("../services/themeService");

// =====================================================
// UPDATE MY THEME
// =====================================================

const updateMyTheme = asyncHandler(async (req, res) => {
  // userId HAMESHA token se aati hai, body se kabhi nahi
  const result = await updateThemePreferenceService(
    req.user.id,
    req.body?.themePreference
  );

  return res.status(200).json({
    success: true,
    message: "Theme preference updated successfully.",
    data: result,
  });
});

module.exports = {
  updateMyTheme,
};