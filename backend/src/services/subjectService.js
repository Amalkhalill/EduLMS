const { Subject, School } = require("../models");
const AppError = require("../utils/AppError");

// =========================
// CREATE SUBJECT
// =========================

const createSubjectService = async (data, currentUser) => {
  // Only Super Admin and Admin can create subjects
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError("You are not allowed to create subjects", 403);
  }

  let schoolId;

  // Super Admin must provide schoolId
  if (currentUser.role === "super_admin") {
    schoolId = data.schoolId;

    if (!schoolId) {
      throw new AppError("schoolId is required", 400);
    }
  }

  // Admin can only create subjects in own school
  if (currentUser.role === "admin") {
    schoolId = currentUser.schoolId;

    if (!schoolId) {
      throw new AppError("Admin is not assigned to a school", 400);
    }
  }

  // Check school
  const school = await School.findByPk(schoolId);

  if (!school) {
    throw new AppError("School not found", 404);
  }

  if (school.status !== "active") {
    throw new AppError("School is not active", 400);
  }

  // Check duplicate subject code inside same school
  const existingSubject = await Subject.findOne({
    where: {
      schoolId,
      code: data.code,
    },
  });

  if (existingSubject) {
    throw new AppError(
      "Subject code already exists in this school",
      409
    );
  }

  return await Subject.create({
    name: data.name,
    code: data.code,
    description: data.description || null,
    schoolId,
    status: "active",
  });
};


// =========================
// GET ALL SUBJECTS
// =========================

const getSubjectsService = async (currentUser) => {
  const where = {};

  // Super Admin → all schools
  if (currentUser.role === "super_admin") {
    // no school filter
  }

  // Admin → own school
  else if (currentUser.role === "admin") {
    where.schoolId = currentUser.schoolId;
  }

  // Teacher / Student → own school
  else if (["teacher", "student"].includes(currentUser.role)) {
    where.schoolId = currentUser.schoolId;
    where.status = "active";
  }

  else {
    throw new AppError("You are not allowed to view subjects", 403);
  }

  return await Subject.findAll({
    where,
    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name", "code"],
      },
    ],
    order: [["name", "ASC"]],
  });
};


// =========================
// GET SUBJECT BY ID
// =========================

const getSubjectByIdService = async (subjectId, currentUser) => {
  const subject = await Subject.findByPk(subjectId, {
    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name", "code"],
      },
    ],
  });

  if (!subject) {
    throw new AppError("Subject not found", 404);
  }

  // Super Admin → can access any school
  if (currentUser.role === "super_admin") {
    return subject;
  }

  // Other roles → own school only
  if (subject.schoolId !== currentUser.schoolId) {
    throw new AppError("You are not allowed to access this subject", 403);
  }

  // Teacher / Student cannot access inactive subjects
  if (
    ["teacher", "student"].includes(currentUser.role) &&
    subject.status !== "active"
  ) {
    throw new AppError("Subject is not available", 404);
  }

  return subject;
};


// =========================
// UPDATE SUBJECT
// =========================

const updateSubjectService = async (
  subjectId,
  data,
  currentUser
) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError("You are not allowed to update subjects", 403);
  }

  const subject = await Subject.findByPk(subjectId);

  if (!subject) {
    throw new AppError("Subject not found", 404);
  }

  // Admin → own school only
  if (
    currentUser.role === "admin" &&
    subject.schoolId !== currentUser.schoolId
  ) {
    throw new AppError("You are not allowed to update this subject", 403);
  }

  // Check duplicate code
  if (data.code && data.code !== subject.code) {
    const existingSubject = await Subject.findOne({
      where: {
        schoolId: subject.schoolId,
        code: data.code,
      },
    });

    if (existingSubject) {
      throw new AppError(
        "Subject code already exists in this school",
        409
      );
    }
  }

  await subject.update({
    name: data.name ?? subject.name,
    code: data.code ?? subject.code,
    description:
      data.description !== undefined
        ? data.description
        : subject.description,
  });

  return subject;
};


// =========================
// DELETE SUBJECT
// =========================

const deleteSubjectService = async (subjectId, currentUser) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError("You are not allowed to delete subjects", 403);
  }

  const subject = await Subject.findByPk(subjectId);

  if (!subject) {
    throw new AppError("Subject not found", 404);
  }

  if (
    currentUser.role === "admin" &&
    subject.schoolId !== currentUser.schoolId
  ) {
    throw new AppError("You are not allowed to delete this subject", 403);
  }

  // Soft delete
  await subject.update({
    status: "inactive",
  });

  return subject;
};


// =========================
// ACTIVATE SUBJECT
// =========================

const activateSubjectService = async (
  subjectId,
  currentUser
) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError("You are not allowed to activate subjects", 403);
  }

  const subject = await Subject.findByPk(subjectId);

  if (!subject) {
    throw new AppError("Subject not found", 404);
  }

  if (
    currentUser.role === "admin" &&
    subject.schoolId !== currentUser.schoolId
  ) {
    throw new AppError("You are not allowed to activate this subject", 403);
  }

  await subject.update({
    status: "active",
  });

  return subject;
};


// =========================
// DEACTIVATE SUBJECT
// =========================

const deactivateSubjectService = async (
  subjectId,
  currentUser
) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError(
      "You are not allowed to deactivate subjects",
      403
    );
  }

  const subject = await Subject.findByPk(subjectId);

  if (!subject) {
    throw new AppError("Subject not found", 404);
  }

  if (
    currentUser.role === "admin" &&
    subject.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You are not allowed to deactivate this subject",
      403
    );
  }

  await subject.update({
    status: "inactive",
  });

  return subject;
};


module.exports = {
  createSubjectService,
  getSubjectsService,
  getSubjectByIdService,
  updateSubjectService,
  deleteSubjectService,
  activateSubjectService,
  deactivateSubjectService,
};