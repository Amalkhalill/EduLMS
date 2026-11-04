

const {
  getDashboardService,
  getRecentSchoolsService,
} = require("../services/dashboardService");

const asyncHandler = require("../middleware/asyncHandler");
// =====================================================
// GET DASHBOARD
// =====================================================

const getDashboard = asyncHandler(async (req, res) => {
  const dashboardData =
    await getDashboardService(req.user);

  return res.status(200).json({
    success: true,
    data: dashboardData,
  });
});

// =====================================================
// GET RECENT SCHOOLS
// =====================================================

const getRecentSchools = asyncHandler(async (req, res) => {
  const schools =
    await getRecentSchoolsService();

  return res.status(200).json({
    success: true,
    data: schools,
  });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getDashboard,
  getRecentSchools,
};
