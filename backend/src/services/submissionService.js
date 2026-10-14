const { Op } = require("sequelize");

const {
  Submission,
  SubmissionAttachment,
  Assignment,
  AssignmentAttachment,
  ClassSubject,
  Class,
  Subject,
  User,
  StudentSubject,
} = require("../models");

const AppError = require("../utils/AppError");


const createSubmissionService = async (assignmentId, data, currentUser, files = []) => {
  // 1. Find the assignment
  const assignment = await Assignment.findByPk(assignmentId, {
    include: [
      {
        model: ClassSubject,
        as: "classSubject",
        include: [
          {
            model: Class,
            as: "class",
          },
          {
            model: Subject,
            as: "subject",
          },
        ],
      },
    ],
  });

  // 2. Assignment must exist
  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }

  // 3. Assignment must be published
  if (assignment.status !== "published") {
    throw new AppError(
      "This assignment is not available for submission",
      400
    );
  }

  // 4. Check school isolation
  if (
    currentUser.role !== "super_admin" &&
    assignment.classSubject.class.schoolId !== currentUser.schoolId
  ) {
    throw new AppError("You do not have access to this assignment", 403);
  }

  // 5. Check student enrollment
  const enrollment = await StudentSubject.findOne({
    where: {
      studentId: currentUser.id,
      classSubjectId: assignment.classSubjectId,
      status: "active",
    },
  });

  if (!enrollment) {
    throw new AppError(
      "You are not enrolled in this subject",
      403
    );
  }

  // 6. Check due date
  if (new Date() > new Date(assignment.dueDate)) {
    throw new AppError(
      "The submission deadline has passed",
      400
    );
  }

  // 7. Check if student already submitted
  const existingSubmission = await Submission.findOne({
    where: {
      assignmentId,
      studentId: currentUser.id,
    },
  });

  if (existingSubmission) {
    throw new AppError(
      "You have already submitted this assignment",
      400
    );
  }

  // 8. Create submission
  const submission = await Submission.create({
    assignmentId,
    studentId: currentUser.id,
    content: data.content || null,
    status: "submitted",
    submittedAt: new Date(),
  });

  // 9. Save uploaded files
  if (files.length > 0) {
    const attachments = files.map((file) => ({
      submissionId: submission.id,
      fileName: file.originalname,
      fileUrl: `/uploads/submissions/${file.filename}`,
      fileKey: null,
      mimeType: file.mimetype,
      fileSize: file.size,
    }));

    await SubmissionAttachment.bulkCreate(attachments);
  }

  // 10. Return complete submission
  return Submission.findByPk(submission.id, {
    include: [
      {
        model: SubmissionAttachment,
        as: "attachments",
      },
      {
        model: Assignment,
        as: "assignment",
      },
      {
        model: User,
        as: "student",
        attributes: ["id", "firstName", "lastName", "email"],
      },
    ],
  });
};


const getMySubmissionService = async (assignmentId, currentUser) => {
  const submission = await Submission.findOne({
    where: {
      assignmentId,
      studentId: currentUser.id,
    },
    include: [
      {
        model: SubmissionAttachment,
        as: "attachments",
      },
      {
        model: Assignment,
        as: "assignment",
      },
    ],
  });

  if (!submission) {
    throw new AppError(
      "You have not submitted this assignment yet",
      404
    );
  }

  return submission;
};

const getAssignmentSubmissionsService = async (
  assignmentId,
  currentUser
) => {
  const assignment = await Assignment.findByPk(assignmentId, {
    include: [
      {
        model: ClassSubject,
        as: "classSubject",
        include: [
          {
            model: Class,
            as: "class",
          },
          {
            model: Subject,
            as: "subject",
          },
        ],
      },
    ],
  });

  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }

  if (
    currentUser.role !== "super_admin" &&
    assignment.classSubject.class.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You do not have access to this assignment",
      403
    );
  }

  const submissions = await Submission.findAll({
    where: {
      assignmentId,
    },
    include: [
      {
        model: SubmissionAttachment,
        as: "attachments",
      },
      {
        model: User,
        as: "student",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
        ],
      },
    ],
    order: [["submittedAt", "DESC"]],
  });

  return submissions;
};
const gradeSubmissionService = async (
  assignmentId,
  submissionId,
  data,
  currentUser
) => {
  // 1. Find the assignment
  const assignment = await Assignment.findByPk(assignmentId, {
    include: [
      {
        model: ClassSubject,
        as: "classSubject",
        include: [
          {
            model: Class,
            as: "class",
          },
          {
            model: Subject,
            as: "subject",
          },
        ],
      },
    ],
  });

  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }

  // 2. Check school access
  if (
    currentUser.role !== "super_admin" &&
    assignment.classSubject.class.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You do not have access to this assignment",
      403
    );
  }

  // 3. Find the submission
  const submission = await Submission.findOne({
    where: {
      id: submissionId,
      assignmentId,
    },
  });

  if (!submission) {
    throw new AppError("Submission not found", 404);
  }

  // 4. Validate marks
  if (data.marks === undefined || data.marks === null) {
    throw new AppError("Marks are required", 400);
  }

  if (!Number.isInteger(Number(data.marks))) {
    throw new AppError("Marks must be a whole number", 400);
  }

  if (
    Number(data.marks) < 0 ||
    Number(data.marks) > assignment.totalMarks
  ) {
    throw new AppError(
      `Marks must be between 0 and ${assignment.totalMarks}`,
      400
    );
  }

  // 5. Update submission
  submission.marks = Number(data.marks);
  submission.feedback = data.feedback || null;
  submission.status = "graded";

  await submission.save();

  // 6. Return updated submission
  return Submission.findByPk(submission.id, {
    include: [
      {
        model: SubmissionAttachment,
        as: "attachments",
      },
      {
        model: User,
        as: "student",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
        ],
      },
      {
        model: Assignment,
        as: "assignment",
      },
    ],
  });
};

module.exports = {
  createSubmissionService,
  getMySubmissionService,
  getAssignmentSubmissionsService,
  gradeSubmissionService,
};