const asyncHandler = require("../middleware/asyncHandler");

const {
  getMyGradesService,
  getClassSubjectGradebookService,
} = require("../services/gradeService");

const getMyGrades = asyncHandler(async (req, res) => {
  const data = await getMyGradesService(req.user);

  return res.status(200).json({ success: true, data });
});

const getClassSubjectGradebook = asyncHandler(async (req, res) => {
  const result = await getClassSubjectGradebookService(
    req.user,
    req.params.classSubjectId,
    req.query
  );

  return res.status(200).json({
    success: true,
    data: {
      classSubject: result.classSubject,
      assessments: result.assessments,
      students: result.students,
    },
    pagination: result.pagination,
    summary: result.summary,
  });
});

module.exports = { getMyGrades, getClassSubjectGradebook };