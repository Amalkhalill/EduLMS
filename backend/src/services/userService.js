
const crypto = require("crypto");
const User = require("../models/User");
const School = require("../models/School");
const Class = require("../models/Class");
const ClassSubject = require("../models/ClassSubject");
const { Op } = require("sequelize");

const sendEmail = require("../utils/sendEmail");
const verificationEmail = require("../utils/verificationEmail");
const AppError = require("../utils/AppError");

// =====================================================
// CREATE USER
// =====================================================

const createUserService = async ({
  creator,
  firstName,
  lastName,
  email,
  phone,
  address,
  role,
  schoolCode,
  classId,
}) => {
  // ===================================================
  // 1. CHECK CREATOR PERMISSION
  // ===================================================

  // Super Admin can only create Admin
  if (
    creator.role === "super_admin" &&
    role !== "admin"
  ) {
    throw new AppError(
      "Super admin can only create admin users.",
      403,
      "FORBIDDEN"
    );
  }

  // Admin can create Teacher or Student
  if (
    creator.role === "admin" &&
    !["teacher", "student"].includes(role)
  ) {
    throw new AppError(
      "Admin can only create teacher or student users.",
      403,
      "FORBIDDEN"
    );
  }

  // Teacher can only create Student
  if (
    creator.role === "teacher" &&
    role !== "student"
  ) {
    throw new AppError(
      "Teacher can only create student users.",
      403,
      "FORBIDDEN"
    );
  }

  // ===================================================
  // 2. DETERMINE SCHOOL
  // ===================================================

  let finalSchoolId = null;

  // ===================================================
  // SUPER ADMIN CREATES ADMIN
  // ===================================================

  if (creator.role === "super_admin") {
    if (!schoolCode) {
      throw new AppError(
        "School is required when creating an admin.",
        400,
        "SCHOOL_REQUIRED"
      );
    }

    const school = await School.findOne({
      where: {
        code: schoolCode,
      },
    });

    if (!school) {
      throw new AppError(
        "Selected school does not exist.",
        404,
        "SCHOOL_NOT_FOUND"
      );
    }

    if (school.status !== "active") {
      throw new AppError(
        "Cannot create an admin unless the school is active.",
        400,
        "SCHOOL_INACTIVE"
      );
    }

    // Check school already has an admin
    const existingAdmin = await User.findOne({
      where: {
        schoolId: school.id,
        role: "admin",
      },
    });

    if (existingAdmin) {
      throw new AppError(
        "An admin already exists for this school.",
        409,
        "SCHOOL_ADMIN_EXISTS"
      );
    }

    finalSchoolId = school.id;
  }

  // ===================================================
  // ADMIN CREATES TEACHER/STUDENT
  // ===================================================

  if (creator.role === "admin") {
    if (!creator.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    finalSchoolId = creator.schoolId;

    // If Admin is creating a Student,
    // class is required.
    if (role === "student") {
      if (!classId) {
        throw new AppError(
          "Class is required when creating a student.",
          400,
          "CLASS_REQUIRED"
        );
      }

      // Make sure selected class belongs
      // to Admin's school.
      const studentClass = await Class.findOne({
        where: {
          id: classId,
          schoolId: creator.schoolId,
          status: "active",
        },
      });

      if (!studentClass) {
        throw new AppError(
          "Selected class does not belong to your school.",
          400,
          "INVALID_CLASS"
        );
      }
    }
  }

  // ===================================================
  // TEACHER CREATES STUDENT
  // ===================================================

  if (creator.role === "teacher") {
    if (!creator.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    if (role !== "student") {
      throw new AppError(
        "Teacher can only create student users.",
        403,
        "FORBIDDEN"
      );
    }

    if (!classId) {
      throw new AppError(
        "Class is required when creating a student.",
        400,
        "CLASS_REQUIRED"
      );
    }

    // Check whether teacher is assigned
    // to the selected class through ClassSubject.
    const teacherAssignment =
      await ClassSubject.findOne({
        where: {
          teacherId: creator.id,
          classId,
          status: "active",
        },
      });

    if (!teacherAssignment) {
      throw new AppError(
        "You are not assigned to this class.",
        403,
        "CLASS_NOT_ASSIGNED"
      );
    }

    // Make sure class belongs to teacher's school.
    const studentClass = await Class.findOne({
      where: {
        id: classId,
        schoolId: creator.schoolId,
        status: "active",
      },
    });

    if (!studentClass) {
      throw new AppError(
        "Selected class does not belong to your school.",
        400,
        "INVALID_CLASS"
      );
    }

    finalSchoolId = creator.schoolId;
  }

  // ===================================================
  // 3. CHECK EMAIL DUPLICATION
  // ===================================================

  const existingUser = await User.findOne({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new AppError(
      "A user with this email already exists.",
      409,
      "USER_EMAIL_EXISTS"
    );
  }

  // ===================================================
  // 4. GENERATE EMAIL VERIFICATION TOKEN
  // ===================================================

  /*
   * At this stage we ONLY verify the user's email.
   *
   * Password setup token is NOT generated here.
   *
   * After the user verifies their email,
   * verifyEmailService() will generate a NEW
   * password setup token and send a separate email.
   */

  const emailVerificationToken =
    crypto.randomBytes(32).toString("hex");

  const emailVerificationExpiry = new Date(
    Date.now() + 24 * 60 * 60 * 1000
  );

  // ===================================================
  // 5. CREATE USER
  // ===================================================

  const user = await User.create({
    firstName,
    lastName,
    email,
    phone,
    address,
    role,
    schoolId: finalSchoolId,

    // Only students belong to a class.
    classId: role === "student" ? classId : null,

    // Password will be created later
    // after email verification.
    password: null,

    // Account is not verified yet.
    isVerified: false,

    // Email verification fields
    emailVerificationToken,
    emailVerificationExpiry,
    lastVerificationEmailSent: new Date(),

    // Password setup fields remain empty
    // until email verification is completed.
    passwordSetupToken: null,
    passwordSetupExpiry: null,
  });

  // ===================================================
  // 6. CREATE EMAIL VERIFICATION LINK
  // ===================================================

  const verificationLink =
    `${process.env.CLIENT_URL}/verify-email/${emailVerificationToken}`;

  // ===================================================
  // 7. CREATE VERIFICATION EMAIL
  // ===================================================

  const emailBody = verificationEmail(
    user.firstName,
    verificationLink
  );

  // ===================================================
  // 8. SEND VERIFICATION EMAIL
  // ===================================================

  await sendEmail(
    user.email,
    "Verify your LMS email address",
    emailBody
  );

  // ===================================================
  // 9. RETURN SAFE DATA
  // ===================================================

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
    schoolId: user.schoolId,
    isVerified: user.isVerified,
  };
};

// =====================================================
// GET USERS
// =====================================================

const getUsersService = async (currentUser) => {
  let where = {};

  // ===================================================
  // SUPER ADMIN
  // ===================================================

  if (currentUser.role === "super_admin") {
    // Super Admin can see/manage all users
    // except other Super Admin accounts.

    where = {
      role: {
        [Op.ne]: "super_admin",
      },
    };
  }

  // ===================================================
  // ADMIN
  // ===================================================

  else if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    // Admin can see all users
    // belonging to their own school.

    where = {
      schoolId: currentUser.schoolId,
    };
  }

  // ===================================================
  // TEACHER
  // ===================================================

  else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const teacherClassSubjects =
      await ClassSubject.findAll({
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
      schoolId: currentUser.schoolId,
      classId: {
        [Op.in]: classIds,
      },
      role: "student",
    };
  }

  // ===================================================
  // OTHER ROLES
  // ===================================================

  else {
    throw new AppError(
      "You do not have permission to view users.",
      403,
      "FORBIDDEN"
    );
  }

  // ===================================================
  // FETCH USERS
  // ===================================================

  const users = await User.findAll({
    where,

    // Never return sensitive information.

    attributes: {
      exclude: [
        "password",
        "refreshToken",
        "passwordSetupToken",
        "passwordSetupExpiry",
        "emailVerificationToken",
        "emailVerificationExpiry",
        "lastVerificationEmailSent",
        "resetPasswordToken",
        "resetPasswordExpiry",
      ],
    },

    // Include school information.

    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name"],
      },
      {
        model: Class,
        as: "class",
        attributes: ["id", "name"],
      },
    ],

    order: [["createdAt", "DESC"]],
  });

  return users;
};

// =====================================================
// GET ONE USER
// =====================================================

const getUserByIdService = async (
  currentUser,
  userId
) => {
  const user = await User.findByPk(userId, {
    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name"],
      },
      {
        model: Class,
        as: "class",
        attributes: ["id", "name"],
      },
    ],
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  // ===================================================
  // SUPER ADMIN
  // ===================================================

  if (currentUser.role === "super_admin") {
    // Super Admin can view any user.
  }

  // ===================================================
  // ADMIN
  // ===================================================

  else if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    if (user.schoolId !== currentUser.schoolId) {
      throw new AppError(
        "You do not have permission to view this user.",
        403,
        "FORBIDDEN"
      );
    }
  }

  // ===================================================
  // TEACHER
  // ===================================================

  else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const teacherClassSubjects =
      await ClassSubject.findAll({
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

    if (
      user.schoolId !== currentUser.schoolId ||
      user.role !== "student" ||
      !classIds.includes(user.classId)
    ) {
      throw new AppError(
        "You do not have permission to view this student.",
        403,
        "FORBIDDEN"
      );
    }
  }

  // ===================================================
  // STUDENT
  // ===================================================

  else {
    throw new AppError(
      "You do not have permission to view users.",
      403,
      "FORBIDDEN"
    );
  }

  // ===================================================
  // REMOVE SENSITIVE DATA
  // ===================================================

  const userObject = user.toJSON();

  delete userObject.password;
  delete userObject.refreshToken;
  delete userObject.passwordSetupToken;
  delete userObject.passwordSetupExpiry;
  delete userObject.emailVerificationToken;
  delete userObject.emailVerificationExpiry;
  delete userObject.lastVerificationEmailSent;
  delete userObject.resetPasswordToken;
  delete userObject.resetPasswordExpiry;

  return userObject;
};

// =====================================================
// UPDATE USER
// =====================================================

const updateUserService = async (
  currentUser,
  userId,
  updateData
) => {
  // ===================================================
  // 1. COPY REQUEST DATA
  // ===================================================

  const updateFields = { ...updateData };

  // ===================================================
  // 2. FIND USER
  // ===================================================

  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  // ===================================================
  // 3. CHECK IF USER IS UPDATING OWN PROFILE
  // ===================================================

  const isUpdatingOwnProfile =
    String(currentUser.id) === String(userId);

  // ===================================================
  // 4. FIELDS THAT CAN NEVER BE UPDATED HERE
  // ===================================================

  delete updateFields.id;

  // Password must be changed using a separate endpoint
  delete updateFields.password;

  // Authentication/security fields
  delete updateFields.refreshToken;

  // Password setup fields
  delete updateFields.passwordSetupToken;
  delete updateFields.passwordSetupExpiry;

  // Email verification fields
  delete updateFields.emailVerificationToken;
  delete updateFields.emailVerificationExpiry;
  delete updateFields.lastVerificationEmailSent;

  // Reset password fields
  delete updateFields.resetPasswordToken;
  delete updateFields.resetPasswordExpiry;

  // Account security/status fields
  delete updateFields.isVerified;
  delete updateFields.isActive;

  // ===================================================
  // 5. USER UPDATING OWN PROFILE
  // ===================================================

  if (isUpdatingOwnProfile) {
    // Users can update only their personal information.

    delete updateFields.role;
    delete updateFields.schoolId;
    delete updateFields.classId;

    // Email change should be handled separately
    // with verification.
    delete updateFields.email;

    await user.update(updateFields);

    return user;
  }

  // ===================================================
  // 6. SUPER ADMIN ACCOUNT PROTECTION
  // ===================================================

  if (user.role === "super_admin") {
    throw new AppError(
      "Super admin cannot be updated by another user.",
      403,
      "FORBIDDEN"
    );
  }

  // Nobody can assign the Super Admin role.

  if (
    updateFields.role &&
    updateFields.role === "super_admin"
  ) {
    throw new AppError(
      "Super admin role cannot be assigned.",
      403,
      "FORBIDDEN"
    );
  }

  // ===================================================
  // 7. SUPER ADMIN
  // ===================================================

  if (currentUser.role === "super_admin") {
    delete updateFields.schoolId;
  }

  // ===================================================
  // 8. ADMIN
  // ===================================================

  else if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    if (user.schoolId !== currentUser.schoolId) {
      throw new AppError(
        "You do not have permission to update this user.",
        403,
        "FORBIDDEN"
      );
    }

    if (
      updateFields.role &&
      !["teacher", "student"].includes(
        updateFields.role
      )
    ) {
      throw new AppError(
        "Admin can only assign teacher or student roles.",
        403,
        "FORBIDDEN"
      );
    }

    delete updateFields.schoolId;

    // ===============================================
    // ADMIN → CHANGE STUDENT CLASS
    // ===============================================

    if (updateFields.classId) {
      if (user.role !== "student") {
        throw new AppError(
          "Only students can be assigned to a class.",
          400,
          "INVALID_CLASS_ASSIGNMENT"
        );
      }

      const studentClass = await Class.findOne({
        where: {
          id: updateFields.classId,
          schoolId: currentUser.schoolId,
          status: "active",
        },
      });

      if (!studentClass) {
        throw new AppError(
          "Selected class does not belong to your school.",
          400,
          "INVALID_CLASS"
        );
      }
    }
  }

  // ===================================================
  // 9. TEACHER
  // ===================================================

  else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const teacherClassSubjects =
      await ClassSubject.findAll({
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

    if (
      user.schoolId !== currentUser.schoolId ||
      user.role !== "student" ||
      !classIds.includes(user.classId)
    ) {
      throw new AppError(
        "You do not have permission to update this student.",
        403,
        "FORBIDDEN"
      );
    }

    // Teacher cannot change student's role.
    delete updateFields.role;

    // Teacher cannot change student's school.
    delete updateFields.schoolId;

    // Teacher cannot move student to another class.
    delete updateFields.classId;

    // Teacher should not change student's email.
    delete updateFields.email;
  }

  // ===================================================
  // 10. STUDENT
  // ===================================================

  else {
    throw new AppError(
      "You do not have permission to update other users.",
      403,
      "FORBIDDEN"
    );
  }

  // ===================================================
  // 11. UPDATE USER
  // ===================================================

  await user.update(updateFields);

  return user;
};

// =====================================================
// DEACTIVATE USER
// =====================================================

const deactivateUserService = async (
  currentUser,
  userId
) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (user.role === "super_admin") {
    throw new AppError(
      "Super admin cannot be deactivated.",
      403,
      "FORBIDDEN"
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "User is already inactive.",
      400,
      "USER_ALREADY_INACTIVE"
    );
  }

  // Super Admin can deactivate anyone
  if (currentUser.role === "super_admin") {
    // allowed
  }

  // Admin can deactivate own-school users
  else if (currentUser.role === "admin") {
    if (
      !currentUser.schoolId ||
      user.schoolId !== currentUser.schoolId
    ) {
      throw new AppError(
        "You do not have permission to deactivate this user.",
        403,
        "FORBIDDEN"
      );
    }
  }

  // Teacher can deactivate students only
  else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const teacherClassSubjects =
      await ClassSubject.findAll({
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

    if (
      user.schoolId !== currentUser.schoolId ||
      user.role !== "student" ||
      !classIds.includes(user.classId)
    ) {
      throw new AppError(
        "You do not have permission to deactivate this student.",
        403,
        "FORBIDDEN"
      );
    }
  }

  else {
    throw new AppError(
      "You do not have permission to deactivate users.",
      403,
      "FORBIDDEN"
    );
  }

  await user.update({
    isActive: false,
    refreshToken: null,
  });

  return {
    message: "User deactivated successfully.",
  };
};

// =====================================================
// ACTIVATE USER
// =====================================================

const activateUserService = async (
  currentUser,
  userId
) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (user.role === "super_admin") {
    throw new AppError(
      "Super admin cannot be activated.",
      403,
      "FORBIDDEN"
    );
  }

  if (user.isActive) {
    throw new AppError(
      "User is already active.",
      400,
      "USER_ALREADY_ACTIVE"
    );
  }

  // ===================================================
  // SUPER ADMIN
  // ===================================================

  if (currentUser.role === "super_admin") {
    // Super Admin can activate any user
  }

  // ===================================================
  // ADMIN
  // ===================================================

  else if (currentUser.role === "admin") {
    if (
      !currentUser.schoolId ||
      user.schoolId !== currentUser.schoolId
    ) {
      throw new AppError(
        "You do not have permission to activate this user.",
        403,
        "FORBIDDEN"
      );
    }
  }

  // ===================================================
  // TEACHER
  // ===================================================

  else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const teacherClassSubjects =
      await ClassSubject.findAll({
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

    if (
      user.schoolId !== currentUser.schoolId ||
      user.role !== "student" ||
      !classIds.includes(user.classId)
    ) {
      throw new AppError(
        "You do not have permission to activate this student.",
        403,
        "FORBIDDEN"
      );
    }
  }

  // ===================================================
  // OTHER ROLES
  // ===================================================

  else {
    throw new AppError(
      "You do not have permission to activate users.",
      403,
      "FORBIDDEN"
    );
  }

  await user.update({
    isActive: true,
  });

  return {
    message: "User activated successfully.",
  };
};

// =====================================================
// DELETE USER
// =====================================================

const deleteUserService = async (
  currentUser,
  userId
) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (user.role === "super_admin") {
    throw new AppError(
      "Super admin cannot be deleted.",
      403,
      "FORBIDDEN"
    );
  }

  // Only Super Admin can permanently delete
  // users.
  if (currentUser.role !== "super_admin") {
    throw new AppError(
      "Only super admin can permanently delete users.",
      403,
      "FORBIDDEN"
    );
  }

  await user.destroy();

  return {
    message: "User deleted successfully.",
  };
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createUserService,
  getUsersService,
  getUserByIdService,
  updateUserService,
  deactivateUserService,
  activateUserService,
  deleteUserService,
};

// const crypto = require("crypto");
// const User = require("../models/User");
// const School = require("../models/School");
// const Class = require("../models/Class");
// const ClassSubject = require("../models/ClassSubject");
// const { Op } = require("sequelize");

// const sendEmail = require("../utils/sendEmail");
// const verificationEmail = require("../utils/verificationEmail");
// const AppError = require("../utils/AppError");


// // =====================================================
// // CREATE USER
// // =====================================================

// const createUserService = async ({
//   creator,
//   firstName,
//   lastName,
//   email,
//   phone,
//   address,
//   role,
//   schoolCode,
//   classId,
// }) => {
//   // ===================================================
//   // 1. CHECK CREATOR PERMISSION
//   // ===================================================

//   // Super Admin can only create Admin
//   if (
//     creator.role === "super_admin" &&
//     role !== "admin"
//   ) {
//     throw new AppError(
//       "Super admin can only create admin users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // Admin can create Teacher or Student
//   if (
//     creator.role === "admin" &&
//     !["teacher", "student"].includes(role)
//   ) {
//     throw new AppError(
//       "Admin can only create teacher or student users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // Teacher can only create Student
//   if (
//     creator.role === "teacher" &&
//     role !== "student"
//   ) {
//     throw new AppError(
//       "Teacher can only create student users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // ===================================================
//   // 2. DETERMINE SCHOOL
//   // ===================================================

//   let finalSchoolId = null;

//   // Super Admin creates Admin
//   if (creator.role === "super_admin") {
//     if (!schoolCode) {
//       throw new AppError(
//         "School is required when creating an admin.",
//         400,
//         "SCHOOL_REQUIRED"
//       );
//     }

//     const school = await School.findOne({
//       where: {
//         code: schoolCode,
//       },
//     });

//     if (!school) {
//       throw new AppError(
//         "Selected school does not exist.",
//         404,
//         "SCHOOL_NOT_FOUND"
//       );
//     }

//     if (school.status !== "active") {
//       throw new AppError(
//         "Cannot create an admin unless the school is active.",
//         400,
//         "SCHOOL_INACTIVE"
//       );
//     }

//     // 3. Check school already has an admin
//     const existingAdmin = await User.findOne({
//       where: {
//         schoolId: school.id,
//         role: "admin",
//       },
//     });

//     if (existingAdmin) {
//       throw new AppError(
//         "An admin already exists for this school.",
//         409,
//         "SCHOOL_ADMIN_EXISTS"
//       );
//     }

//     finalSchoolId = school.id;
//   }

//   // Admin creates Teacher/Student
//   if (creator.role === "admin") {
//     if (!creator.schoolId) {
//       throw new AppError(
//         "Admin is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     finalSchoolId = creator.schoolId;

//     // If Admin is creating a Student,
//     // class is required.
//     if (role === "student") {
//       if (!classId) {
//         throw new AppError(
//           "Class is required when creating a student.",
//           400,
//           "CLASS_REQUIRED"
//         );
//       }

//       // Make sure selected class belongs
//       // to Admin's school.
//       const studentClass = await Class.findOne({
//         where: {
//           id: classId,
//           schoolId: creator.schoolId,
//           status: "active",
//         },
//       });

//       if (!studentClass) {
//         throw new AppError(
//           "Selected class does not belong to your school.",
//           400,
//           "INVALID_CLASS"
//         );
//       }
//     }
//   }

//   // Teacher creates Student
//   if (creator.role === "teacher") {
//     if (!creator.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     if (role !== "student") {
//       throw new AppError(
//         "Teacher can only create student users.",
//         403,
//         "FORBIDDEN"
//       );
//     }

//     if (!classId) {
//       throw new AppError(
//         "Class is required when creating a student.",
//         400,
//         "CLASS_REQUIRED"
//       );
//     }

//     // Check whether teacher is assigned
//     // to the selected class through ClassSubject.
//     const teacherAssignment =
//       await ClassSubject.findOne({
//         where: {
//           teacherId: creator.id,
//           classId,
//           status: "active",
//         },
//       });

//     if (!teacherAssignment) {
//       throw new AppError(
//         "You are not assigned to this class.",
//         403,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     // Make sure class belongs to teacher's school.
//     const studentClass = await Class.findOne({
//       where: {
//         id: classId,
//         schoolId: creator.schoolId,
//         status: "active",
//       },
//     });

//     if (!studentClass) {
//       throw new AppError(
//         "Selected class does not belong to your school.",
//         400,
//         "INVALID_CLASS"
//       );
//     }

//     finalSchoolId = creator.schoolId;
//   }
  
 

//   // ===================================================
//   // 3. CHECK EMAIL DUPLICATION
//   // ===================================================

//   const existingUser = await User.findOne({
//     where: {
//       email,
//     },
//   });

//   if (existingUser) {
//     throw new AppError(
//       "A user with this email already exists.",
//       409,
//       "USER_EMAIL_EXISTS"
//     );
//   }

//   // ===================================================
//   // 4. GENERATE PASSWORD SETUP TOKEN
//   // ===================================================

//   const passwordSetupToken =
//     crypto.randomBytes(32).toString("hex");

//   const passwordSetupExpiry = new Date(
//     Date.now() + 24 * 60 * 60 * 1000
//   );

//   // ===================================================
//   // 5. CREATE USER
//   // ===================================================

//   const user = await User.create({
//     firstName,
//     lastName,
//     email,
//     phone,
//     address,
//     role,
//     schoolId: finalSchoolId,

//     // Only students belong to a class.
//     classId: role === "student" ? classId : null,

//     password: null,
//     isVerified: false,
//     passwordSetupToken,
//     passwordSetupExpiry,
//   });

//   // ===================================================
//   // 6. CREATE PASSWORD SETUP LINK
//   // ===================================================

//   const passwordSetupLink =
//     `${process.env.CLIENT_URL}/set-password/${passwordSetupToken}`;

//   // ===================================================
//   // 7. CREATE INVITATION EMAIL
//   // ===================================================

//   const emailBody = verificationEmail(
//     user.firstName,
//     passwordSetupLink
//   );

//   // ===================================================
//   // 8. SEND INVITATION EMAIL
//   // ===================================================

//   await sendEmail(
//     user.email,
//     "You are invited to join the LMS",
//     emailBody
//   );

//   // ===================================================
//   // 9. RETURN SAFE DATA
//   // ===================================================

//   return {
//     id: user.id,
//     firstName: user.firstName,
//     lastName: user.lastName,
//     email: user.email,
//     phone: user.phone,
//     address: user.address,
//     role: user.role,
//     schoolId: user.schoolId,
//     isVerified: user.isVerified,
//   };
// };

// // =====================================================
// // GET USERS
// // =====================================================

// const getUsersService = async (currentUser) => {
//   let where = {};

//   // ===================================================
//   // SUPER ADMIN
//   // ===================================================

//   if (currentUser.role === "super_admin") {
//     // Super Admin can see/manage all users
//     // except other Super Admin accounts.

//     where = {
//       role: {
//         [Op.ne]: "super_admin",
//       },
//     };
//   }

//   // ===================================================
//   // ADMIN
//   // ===================================================

//   else if (currentUser.role === "admin") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Admin is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     // Admin can see all users
//     // belonging to their own school.

//     where = {
//       schoolId: currentUser.schoolId,
//     };
//   }

//   // ===================================================
//   // TEACHER
//   // ===================================================
//   else if (currentUser.role === "teacher") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     const teacherClassSubjects =
//       await ClassSubject.findAll({
//         where: {
//           teacherId: currentUser.id,
//           status: "active",
//         },
//         attributes: ["classId"],
//       });

//     if (teacherClassSubjects.length === 0) {
//       throw new AppError(
//         "Teacher is not assigned to any class or subject.",
//         400,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     const classIds = [
//       ...new Set(
//         teacherClassSubjects.map(
//           (item) => item.classId
//         )
//       ),
//     ];

//     where = {
//       schoolId: currentUser.schoolId,
//       classId: {
//         [Op.in]: classIds,
//       },
//       role: "student",
//     };
//   }
  



//   else {
//     throw new AppError(
//       "You do not have permission to view users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // ===================================================
//   // FETCH USERS
//   // ===================================================

//   const users = await User.findAll({
//     where,

//     // Never return sensitive information.

//     attributes: {
//       exclude: [
//         "password",
//         "refreshToken",
//         "passwordSetupToken",
//         "passwordSetupExpiry",
//         "emailVerificationToken",
//         "emailVerificationExpiry",
//         "lastVerificationEmailSent",
//         "resetPasswordToken",
//         "resetPasswordExpiry",
//       ],
//     },

//     // Include school information.

//     include: [
//       {
//         model: School,
//         as: "school",
//         attributes: ["id", "name"],
//       },
//       {
//         model: Class,
//         as: "class",
//         attributes: ["id", "name"],
//       },
//     ],

//     order: [["createdAt", "DESC"]],
//   });

//   return users;
// };

// // =====================================================
// // GET ONE USER
// // =====================================================

// const getUserByIdService = async (
//   currentUser,
//   userId
// ) => {
//   // const user = await User.findByPk(userId);

//   const user = await User.findByPk(userId, {
//     include: [
//       {
//         model: School,
//         as: "school",
//         attributes: ["id", "name"],
//       },
//       {
//         model: Class,
//         as: "class",
//         attributes: ["id", "name"],
//       },
//     ],
//   });

//   if (!user) {
//     throw new AppError(
//       "User not found.",
//       404,
//       "USER_NOT_FOUND"
//     );
//   }

//   // ===================================================
//   // SUPER ADMIN
//   // ===================================================

//   if (currentUser.role === "super_admin") {
//     // Super Admin can view any user.
//   }

//   // ===================================================
//   // ADMIN
//   // ===================================================

//   else if (currentUser.role === "admin") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Admin is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     if (user.schoolId !== currentUser.schoolId) {
//       throw new AppError(
//         "You do not have permission to view this user.",
//         403,
//         "FORBIDDEN"
//       );
//     }
//   }

//   // ===================================================
//   // TEACHER
//   // ===================================================

//   else if (currentUser.role === "teacher") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

   
//     const teacherClassSubjects =
//       await ClassSubject.findAll({
//         where: {
//           teacherId: currentUser.id,
//           status: "active",
//         },
//         attributes: ["classId"],
//       });

//     if (teacherClassSubjects.length === 0) {
//       throw new AppError(
//         "Teacher is not assigned to any class or subject.",
//         400,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     const classIds = [
//       ...new Set(
//         teacherClassSubjects.map(
//           (item) => item.classId
//         )
//       ),
//     ];

//     if (
//       user.schoolId !== currentUser.schoolId ||
//       user.role !== "student" ||
//       !classIds.includes(user.classId)
//     ) {
      
      
//       throw new AppError(
//         "You do not have permission to view this student.",
//         403,
//         "FORBIDDEN"
//       );
//     }
//   }

//   // ===================================================
//   // STUDENT
//   // ===================================================

//   else {
//     throw new AppError(
//       "You do not have permission to view users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // ===================================================
//   // REMOVE SENSITIVE DATA
//   // ===================================================

//   const userObject = user.toJSON();

//   delete userObject.password;
//   delete userObject.refreshToken;
//   delete userObject.passwordSetupToken;
//   delete userObject.passwordSetupExpiry;
//   delete userObject.emailVerificationToken;
//   delete userObject.emailVerificationExpiry;
//   delete userObject.lastVerificationEmailSent;
//   delete userObject.resetPasswordToken;
//   delete userObject.resetPasswordExpiry;

//   return userObject;
// };

// // =====================================================
// // UPDATE USER
// // =====================================================

// // =====================================================
// // UPDATE USER
// // =====================================================

// const updateUserService = async (
//   currentUser,
//   userId,
//   updateData
// ) => {
//   // ===================================================
//   // 1. COPY REQUEST DATA
//   // ===================================================

//   const updateFields = { ...updateData };

//   // ===================================================
//   // 2. FIND USER
//   // ===================================================

//   const user = await User.findByPk(userId);

//   if (!user) {
//     throw new AppError(
//       "User not found.",
//       404,
//       "USER_NOT_FOUND"
//     );
//   }

//   // ===================================================
//   // 3. CHECK IF USER IS UPDATING OWN PROFILE
//   // ===================================================

//   const isUpdatingOwnProfile =
//     String(currentUser.id) === String(userId);

//   // ===================================================
//   // 4. FIELDS THAT CAN NEVER BE UPDATED HERE
//   // ===================================================

//   delete updateFields.id;

//   // Password must be changed using a separate endpoint
//   delete updateFields.password;

//   // Authentication/security fields
//   delete updateFields.refreshToken;

//   // Password setup fields
//   delete updateFields.passwordSetupToken;
//   delete updateFields.passwordSetupExpiry;

//   // Email verification fields
//   delete updateFields.emailVerificationToken;
//   delete updateFields.emailVerificationExpiry;
//   delete updateFields.lastVerificationEmailSent;

//   // Reset password fields
//   delete updateFields.resetPasswordToken;
//   delete updateFields.resetPasswordExpiry;

//   // Account security/status fields
//   delete updateFields.isVerified;
//   delete updateFields.isActive;

//   // ===================================================
//   // 5. USER UPDATING OWN PROFILE
//   // ===================================================

//   if (isUpdatingOwnProfile) {
//     // Users can update only their personal information.

//     // Users cannot change their role.
//     delete updateFields.role;

//     // Users cannot change their school.
//     delete updateFields.schoolId;

//     // Users cannot change their class.
//     delete updateFields.classId;

//     // Email change should be handled separately
//     // with verification.
//     delete updateFields.email;

//     await user.update(updateFields);

//     return user;
//   }

//   // ===================================================
//   // 6. SUPER ADMIN ACCOUNT PROTECTION
//   // ===================================================

//   // Other users cannot modify a Super Admin account.

//   if (user.role === "super_admin") {
//     throw new AppError(
//       "Super admin cannot be updated by another user.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // Nobody can assign the Super Admin role.

//   if (
//     updateFields.role &&
//     updateFields.role === "super_admin"
//   ) {
//     throw new AppError(
//       "Super admin role cannot be assigned.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // ===================================================
//   // 7. SUPER ADMIN
//   // ===================================================

//   if (currentUser.role === "super_admin") {
//     // Super Admin can update other users.

//     // Super Admin cannot change user's school
//     // through normal user update.
//     delete updateFields.schoolId;
//   }

//   // ===================================================
//   // 8. ADMIN
//   // ===================================================

//   else if (currentUser.role === "admin") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Admin is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     // Admin can only update users
//     // from their own school.

//     if (user.schoolId !== currentUser.schoolId) {
//       throw new AppError(
//         "You do not have permission to update this user.",
//         403,
//         "FORBIDDEN"
//       );
//     }

//     // Admin cannot change a user
//     // to admin or super_admin.

//     if (
//       updateFields.role &&
//       !["teacher", "student"].includes(
//         updateFields.role
//       )
//     ) {
//       throw new AppError(
//         "Admin can only assign teacher or student roles.",
//         403,
//         "FORBIDDEN"
//       );
//     }

//     // Admin cannot change school.
//     delete updateFields.schoolId;

//     // ===============================================
//     // ADMIN → CHANGE STUDENT CLASS
//     // ===============================================

//     if (updateFields.classId) {
//       // Only students can have a class.

//       if (user.role !== "student") {
//         throw new AppError(
//           "Only students can be assigned to a class.",
//           400,
//           "INVALID_CLASS_ASSIGNMENT"
//         );
//       }

//       // Make sure the class belongs
//       // to Admin's school.

//       const studentClass = await Class.findOne({
//         where: {
//           id: updateFields.classId,
//           schoolId: currentUser.schoolId,
//           status: "active",
//         },
//       });

//       if (!studentClass) {
//         throw new AppError(
//           "Selected class does not belong to your school.",
//           400,
//           "INVALID_CLASS"
//         );
//       }
//     }
//   }

//   // ===================================================
//   // 9. TEACHER
//   // ===================================================

//   else if (currentUser.role === "teacher") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }



//     const teacherClassSubjects =
//       await ClassSubject.findAll({
//         where: {
//           teacherId: currentUser.id,
//           status: "active",
//         },
//         attributes: ["classId"],
//       });

//     if (teacherClassSubjects.length === 0) {
//       throw new AppError(
//         "Teacher is not assigned to any class or subject.",
//         400,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     const classIds = [
//       ...new Set(
//         teacherClassSubjects.map(
//           (item) => item.classId
//         )
//       ),
//     ];




//     if (
//       user.schoolId !== currentUser.schoolId ||
//       user.role !== "student" ||
//       !classIds.includes(user.classId)
//     ) {
//       throw new AppError(
//         "You do not have permission to update this student.",
//         403,
//         "FORBIDDEN"
//       );
//     }

//     // Teacher cannot change student's role.

//     delete updateFields.role;

//     // Teacher cannot change student's school.

//     delete updateFields.schoolId;

//     // Teacher cannot move student
//     // to another class.

//     delete updateFields.classId;

//     // Recommended:
//     // Teacher should not change student's email.
//     delete updateFields.email;
//   }

//   // ===================================================
//   // 10. STUDENT
//   // ===================================================

//   else {
//     // Student cannot update another user.

//     throw new AppError(
//       "You do not have permission to update other users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // ===================================================
//   // 11. UPDATE USER
//   // ===================================================

//   await user.update(updateFields);

//   return user;
// };

// // =====================================================
// // DEACTIVATE USER
// // =====================================================

// const deactivateUserService = async (
//   currentUser,
//   userId
// ) => {
//   const user = await User.findByPk(userId);

//   if (!user) {
//     throw new AppError(
//       "User not found.",
//       404,
//       "USER_NOT_FOUND"
//     );
//   }

//   if (user.role === "super_admin") {
//     throw new AppError(
//       "Super admin cannot be deactivated.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (!user.isActive) {
//     throw new AppError(
//       "User is already inactive.",
//       400,
//       "USER_ALREADY_INACTIVE"
//     );
//   }

//   // Super Admin can deactivate anyone
//   if (currentUser.role === "super_admin") {
//     // allowed
//   }

//   // Admin can deactivate own-school users
//   else if (currentUser.role === "admin") {
//     if (
//       !currentUser.schoolId ||
//       user.schoolId !== currentUser.schoolId
//     ) {
//       throw new AppError(
//         "You do not have permission to deactivate this user.",
//         403,
//         "FORBIDDEN"
//       );
//     }
//   }

//   // Teacher can deactivate students only
//   else if (currentUser.role === "teacher") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     const teacherClassSubjects =
//       await ClassSubject.findAll({
//         where: {
//           teacherId: currentUser.id,
//           status: "active",
//         },
//         attributes: ["classId"],
//       });

//     if (teacherClassSubjects.length === 0) {
//       throw new AppError(
//         "Teacher is not assigned to any class or subject.",
//         400,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     const classIds = [
//       ...new Set(
//         teacherClassSubjects.map(
//           (item) => item.classId
//         )
//       ),
//     ];



//     if (
//       user.schoolId !== currentUser.schoolId ||
//       user.role !== "student" ||
//       !classIds.includes(user.classId)
//     ) {
//       throw new AppError(
//         "You do not have permission to deactivate this student.",
//         403,
//         "FORBIDDEN"
//       );
//     }
//   }

//   else {
//     throw new AppError(
//       "You do not have permission to deactivate users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   await user.update({
//     isActive: false,
//     refreshToken: null,
//   });

//   return {
//     message: "User deactivated successfully.",
//   };
// };

// // =====================================================
// // ACTIVATE USER
// // =====================================================

// const activateUserService = async (
//   currentUser,
//   userId
// ) => {
//   const user = await User.findByPk(userId);

//   if (!user) {
//     throw new AppError(
//       "User not found.",
//       404,
//       "USER_NOT_FOUND"
//     );
//   }

//   if (user.role === "super_admin") {
//     throw new AppError(
//       "Super admin cannot be activated.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (user.isActive) {
//     throw new AppError(
//       "User is already active.",
//       400,
//       "USER_ALREADY_ACTIVE"
//     );
//   }

//   // ===================================================
//   // SUPER ADMIN
//   // ===================================================

//   if (currentUser.role === "super_admin") {
//     // Super Admin can activate any user
//   }

//   // ===================================================
//   // ADMIN
//   // ===================================================

//   else if (currentUser.role === "admin") {
//     if (
//       !currentUser.schoolId ||
//       user.schoolId !== currentUser.schoolId
//     ) {
//       throw new AppError(
//         "You do not have permission to activate this user.",
//         403,
//         "FORBIDDEN"
//       );
//     }
//   }

//   // ===================================================
//   // TEACHER
//   // ===================================================

//   else if (currentUser.role === "teacher") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     const teacherClassSubjects =
//       await ClassSubject.findAll({
//         where: {
//           teacherId: currentUser.id,
//           status: "active",
//         },
//         attributes: ["classId"],
//       });

//     if (teacherClassSubjects.length === 0) {
//       throw new AppError(
//         "Teacher is not assigned to any class or subject.",
//         400,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     const classIds = [
//       ...new Set(
//         teacherClassSubjects.map(
//           (item) => item.classId
//         ),
//       ),
//     ];

   

//     if (
//       user.schoolId !== currentUser.schoolId ||
//       user.role !== "student" ||
//       !classIds.includes(user.classId)
//     ) {
//       throw new AppError(
//         "You do not have permission to activate this student.",
//         403,
//         "FORBIDDEN"
//       );
//     }
//   }

//   // ===================================================
//   // OTHER ROLES
//   // ===================================================

//   else {
//     throw new AppError(
//       "You do not have permission to activate users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   await user.update({
//     isActive: true,
//   });

//   return {
//     message: "User activated successfully.",
//   };
// };

// // =====================================================
// // DELETE USER
// // =====================================================

// const deleteUserService = async (
//   currentUser,
//   userId
// ) => {
//   const user = await User.findByPk(userId);

//   if (!user) {
//     throw new AppError(
//       "User not found.",
//       404,
//       "USER_NOT_FOUND"
//     );
//   }

//   if (user.role === "super_admin") {
//     throw new AppError(
//       "Super admin cannot be deleted.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // Only Super Admin can permanently delete
//   // users.
//   if (currentUser.role !== "super_admin") {
//     throw new AppError(
//       "Only super admin can permanently delete users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   await user.destroy();

//   return {
//     message: "User deleted successfully.",
//   };
// };

// // =====================================================
// // EXPORT
// // =====================================================

// module.exports = {
//   createUserService,
//   getUsersService,
//   getUserByIdService,
//   updateUserService,
//   deactivateUserService,
//   activateUserService,
//   deleteUserService,
// };
