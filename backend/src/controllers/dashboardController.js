

const {
  getDashboardService,
  getRecentSchoolsService,
  getTenantGrowthService,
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


const getTenantGrowth = asyncHandler(async (req, res) => {
  const data = await getTenantGrowthService();

  return res.status(200).json({ success: true, data });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getDashboard,
  getRecentSchools,
  getTenantGrowth,
};
