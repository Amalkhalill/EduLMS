const { Op } = require("sequelize");

const Class = require("../models/Class");
const School = require("../models/School");
const User = require("../models/User");
const ClassSubject = require("../models/ClassSubject");

const AppError = require("../utils/AppError");

// =====================================================
// CREATE CLASS
// =====================================================

const createClassService = async ({
  creator,
  name,
  code,
}) => {
  // Only Admin can create classes
  if (creator.role !== "admin") {
    throw new AppError(
      "Only school admin can create a class.",
      403,
      "FORBIDDEN"
    );
  }

  if (!creator.schoolId) {
    throw new AppError(
      "Admin is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }

  // Check school
  const school = await School.findByPk(
    creator.schoolId
  );

  if (!school) {
    throw new AppError(
      "School not found.",
      404,
      "SCHOOL_NOT_FOUND"
    );
  }

  if (school.status !== "active") {
    throw new AppError(
      "Cannot create a class unless the school is active.",
      400,
      "SCHOOL_INACTIVE"
    );
  }

  // Check duplicate class code inside same school
  const existingClass = await Class.findOne({
    where: {
      schoolId: creator.schoolId,
      code,
    },
  });

  if (existingClass) {
    throw new AppError(
      "A class with this code already exists in your school.",
      409,
      "CLASS_CODE_ALREADY_EXISTS"
    );
  }

  const newClass = await Class.create({
    name,
    code,
    schoolId: creator.schoolId,
    teacherId: null,
    status: "active",
  });

  return newClass;
};

// =====================================================
// GET CLASSES
// =====================================================

const getClassesService = async (currentUser) => {
  let where = {};

  // SUPER ADMIN
  if (currentUser.role === "super_admin") {
    where = {};
  }

  // ADMIN
  else if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where = {
      schoolId: currentUser.schoolId,
    };
  }

  // TEACHER
 // TEACHER
else if (currentUser.role === "teacher") {
  if (!currentUser.schoolId) {
    throw new AppError(
      "Teacher is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }

  const teacherClassSubjects = await ClassSubject.findAll({
    where: {
      teacherId: currentUser.id,
      status: "active",
    },
    attributes: ["classId"],
  });

  if (teacherClassSubjects.length === 0) {
    throw new AppError(
      "Teacher is not assigned to any class or subject.",
      400,
      "CLASS_NOT_ASSIGNED"
    );
  }

  const classIds = [
    ...new Set(
      teacherClassSubjects.map(
        (item) => item.classId
      )
    ),
  ];

  where = {
    id: {
      [Op.in]: classIds,
    },
    schoolId: currentUser.schoolId,
    status: "active",
  };
}

  // STUDENT
  else if (currentUser.role === "student") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Student is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    if (!currentUser.classId) {
      throw new AppError(
        "Student is not assigned to a class.",
        400,
        "CLASS_NOT_ASSIGNED"
      );
    }

    where = {
      id: currentUser.classId,
      schoolId: currentUser.schoolId,
    };
  }

  else {
    throw new AppError(
      "You do not have permission to view classes.",
      403,
      "FORBIDDEN"
    );
  }

  const classes = await Class.findAll({
    where,

    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name"],
      },
      {
        model: User,
        as: "teacher",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
        ],
      },
    ],

    order: [["createdAt", "DESC"]],
  });

  return classes;
};

// =====================================================
// GET ONE CLASS
// =====================================================

const getClassByIdService = async (
  currentUser,
  classId
) => {
  const classRecord = await Class.findByPk(classId, {
    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name"],
      },
      {
        model: User,
        as: "teacher",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
        ],
      },
      {
        model: User,
        as: "students",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "isActive",
        ],
      },
    ],
  });

  if (!classRecord) {
    throw new AppError(
      "Class not found.",
      404,
      "CLASS_NOT_FOUND"
    );
  }

  // SUPER ADMIN
  if (currentUser.role === "super_admin") {
    return classRecord;
  }

  // ADMIN
  if (currentUser.role === "admin") {
    if (
      !currentUser.schoolId ||
      classRecord.schoolId !== currentUser.schoolId
    ) {
      throw new AppError(
        "You do not have permission to view this class.",
        403,
        "FORBIDDEN"
      );
    }

    return classRecord;
  }

  // TEACHER
  // TEACHER
if (currentUser.role === "teacher") {
  if (
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You do not have permission to view this class.",
      403,
      "FORBIDDEN"
    );
  }

  const teacherAssignment =
    await ClassSubject.findOne({
      where: {
        classId,
        teacherId: currentUser.id,
        status: "active",
      },
    });

  if (!teacherAssignment) {
    throw new AppError(
      "You do not have permission to view this class.",
      403,
      "FORBIDDEN"
    );
  }

  return classRecord;
}

  // STUDENT
  if (currentUser.role === "student") {
    if (
      classRecord.schoolId !== currentUser.schoolId ||
      classRecord.id !== currentUser.classId
    ) {
      throw new AppError(
        "You do not have permission to view this class.",
        403,
        "FORBIDDEN"
      );
    }

    return classRecord;
  }

  throw new AppError(
    "You do not have permission to view this class.",
    403,
    "FORBIDDEN"
  );
};

// =====================================================
// UPDATE CLASS
// =====================================================

const updateClassService = async (
  currentUser,
  classId,
  updateData
) => {
  if (currentUser.role !== "admin") {
    throw new AppError(
      "Only school admin can update classes.",
      403,
      "FORBIDDEN"
    );
  }

  if (!currentUser.schoolId) {
    throw new AppError(
      "Admin is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }

  const classRecord = await Class.findByPk(classId);

  if (!classRecord) {
    throw new AppError(
      "Class not found.",
      404,
      "CLASS_NOT_FOUND"
    );
  }

  if (
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You do not have permission to update this class.",
      403,
      "FORBIDDEN"
    );
  }

  // Check duplicate code
  if (
    updateData.code &&
    updateData.code !== classRecord.code
  ) {
    const existingClass = await Class.findOne({
      where: {
        schoolId: currentUser.schoolId,
        code: updateData.code,
        id: {
          [Op.ne]: classId,
        },
      },
    });

    if (existingClass) {
      throw new AppError(
        "A class with this code already exists.",
        409,
        "CLASS_CODE_ALREADY_EXISTS"
      );
    }
  }

  // Only allow these fields
  const allowedData = {};

  if (updateData.name !== undefined) {
    allowedData.name = updateData.name;
  }

  if (updateData.code !== undefined) {
    allowedData.code = updateData.code;
  }

  await classRecord.update(allowedData);

  return classRecord;
};

// =====================================================
// ASSIGN TEACHER
// =====================================================

const assignTeacherService = async (
  currentUser,
  classId,
  teacherId
) => {
  if (currentUser.role !== "admin") {
    throw new AppError(
      "Only school admin can assign teachers.",
      403,
      "FORBIDDEN"
    );
  }

  if (!currentUser.schoolId) {
    throw new AppError(
      "Admin is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }

  const classRecord = await Class.findByPk(classId);

  if (!classRecord) {
    throw new AppError(
      "Class not found.",
      404,
      "CLASS_NOT_FOUND"
    );
  }

  if (classRecord.status === "inactive") {
    throw new AppError(
      "Cannot assign a teacher to an inactive class.",
      400,
      "CLASS_INACTIVE"
    );
  }

  if (
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "This class does not belong to your school.",
      403,
      "FORBIDDEN"
    );
  }

  const teacher = await User.findOne({
    where: {
      id: teacherId,
      role: "teacher",
      schoolId: currentUser.schoolId,
      isActive: true,
      isVerified: true,
    },
  });

  if (!teacher) {
    throw new AppError(
      "Teacher not found in your school.",
      404,
      "TEACHER_NOT_FOUND"
    );
  }

  // const existingClass = await Class.findOne({
  //   where: {
  //     teacherId: teacher.id,
  //     id: {
  //       [Op.ne]: classId,
  //     },
  //   },
  // });

  // if (existingClass) {
  //   throw new AppError(
  //     "This teacher is already assigned to another class.",
  //     409,
  //     "TEACHER_ALREADY_ASSIGNED"
  //   );
  // }

  await classRecord.update({
    teacherId: teacher.id,
  });

  return classRecord;
};

// =====================================================
// REMOVE TEACHER
// =====================================================

const removeTeacherService = async (
  currentUser,
  classId
) => {
  if (currentUser.role !== "admin") {
    throw new AppError(
      "Only school admin can remove teachers.",
      403,
      "FORBIDDEN"
    );
  }

  if (!currentUser.schoolId) {
    throw new AppError(
      "Admin is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }

  const classRecord = await Class.findByPk(classId);

  if (!classRecord) {
    throw new AppError(
      "Class not found.",
      404,
      "CLASS_NOT_FOUND"
    );
  }

  if (
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You do not have permission to modify this class.",
      403,
      "FORBIDDEN"
    );
  }

  await classRecord.update({
    teacherId: null,
  });

  return classRecord;
};

// =====================================================
// DEACTIVATE CLASS
// =====================================================

const deactivateClassService = async (
  currentUser,
  classId
) => {
  if (currentUser.role !== "admin") {
    throw new AppError(
      "Only school admin can deactivate classes.",
      403,
      "FORBIDDEN"
    );
  }

  if (!currentUser.schoolId) {
    throw new AppError(
      "Admin is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }

  const classRecord = await Class.findByPk(classId);

  if (!classRecord) {
    throw new AppError(
      "Class not found.",
      404,
      "CLASS_NOT_FOUND"
    );
  }

  if (
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You do not have permission to deactivate this class.",
      403,
      "FORBIDDEN"
    );
  }

  if (classRecord.status === "inactive") {
    throw new AppError(
      "Class is already inactive.",
      400,
      "CLASS_ALREADY_INACTIVE"
    );
  }

  await classRecord.update({
    status: "inactive",
  });

  return {
    message: "Class deactivated successfully.",
  };
};

// =====================================================
// ACTIVATE CLASS
// =====================================================

const activateClassService = async (
  currentUser,
  classId
) => {
  if (currentUser.role !== "admin") {
    throw new AppError(
      "Only school admin can activate classes.",
      403,
      "FORBIDDEN"
    );
  }

  if (!currentUser.schoolId) {
    throw new AppError(
      "Admin is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }

  const classRecord = await Class.findByPk(classId);

  if (!classRecord) {
    throw new AppError(
      "Class not found.",
      404,
      "CLASS_NOT_FOUND"
    );
  }

  if (
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You do not have permission to activate this class.",
      403,
      "FORBIDDEN"
    );
  }

  if (classRecord.status === "active") {
    throw new AppError(
      "Class is already active.",
      400,
      "CLASS_ALREADY_ACTIVE"
    );
  }

  await classRecord.update({
    status: "active",
  });

  return {
    message: "Class activated successfully.",
  };
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createClassService,
  getClassesService,
  getClassByIdService,
  updateClassService,
  assignTeacherService,
  removeTeacherService,
  deactivateClassService,
  activateClassService,
};
