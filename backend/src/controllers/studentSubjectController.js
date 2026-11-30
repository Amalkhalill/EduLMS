const {
  enrollStudentService,
  removeStudentSubjectService,
  getStudentSubjectsService,
  enrollClassBulkService,
} = require("../services/studentSubjectService");

// =====================================================
// ENROLL STUDENT IN SUBJECT
// =====================================================

const enrollStudent = async (req, res, next) => {
  try {
    const { studentId, classSubjectId } = req.body;

    const enrollment = await enrollStudentService(
      req.user,
      studentId,
      classSubjectId
    );

    res.status(201).json({
      success: true,
      message: "Student enrolled in subject successfully.",
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
};


const enrollClassBulk = async (req, res, next) => {
  try {
    const { classSubjectId, studentIds } = req.body;

    const result = await enrollClassBulkService(
      req.user,
      classSubjectId,
      { studentIds }
    );

    res.status(200).json({
      success: true,
      message: `${result.enrolled} student(s) enrolled, ${result.reactivated} re-activated, ${result.alreadyEnrolled} already enrolled.`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
// =====================================================
// REMOVE STUDENT FROM SUBJECT
// =====================================================

const removeStudentSubject = async (req, res, next) => {
  try {
    const { studentId, classSubjectId } = req.params;

    const result = await removeStudentSubjectService(
      req.user,
      studentId,
      classSubjectId
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================================
// GET STUDENT SUBJECTS
// =====================================================

const getStudentSubjects = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    const subjects = await getStudentSubjectsService(
      req.user,
      studentId
    );

    res.status(200).json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  enrollStudent,
  removeStudentSubject,
  getStudentSubjects,
  enrollClassBulk,
};