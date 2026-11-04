const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");
const { loadAssessmentForStudent } = require("../services/assessmentService");
const { assertWindowOpen } = require("../services/submissionService");

const gateManagerUpload = async (req, res, next) => {
  try {
    const assessment = await access.loadAssessmentForManager(
      req.user,
      req.params.id
    );

    if (assessment.status === "archived") {
      throw new AppError(
        "Files cannot be added to an archived assessment.",
        409,
        "ASSESSMENT_NOT_EDITABLE"
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

const gateStudentUpload = async (req, res, next) => {
  try {
    const { windowState } = await loadAssessmentForStudent(
      req.user,
      req.params.id
    );

    assertWindowOpen(windowState);

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { gateManagerUpload, gateStudentUpload };