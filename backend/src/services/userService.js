
const crypto = require("crypto");
const User = require("../models/User");
const School = require("../models/School");
const Class = require("../models/Class");
const ClassSubject = require("../models/ClassSubject");
const { Op, fn, col } = require("sequelize");
const hashToken = require("../utils/tokenHash");
const { enrollStudentInClassSubjects } = require("./studentSubjectService");
const {
  parseListQuery,
  escapeLike,
  buildPagination,
  pickEnum,
} = require("../utils/listQuery");




const { sequelize } = require("../config/database");
const Subject = require("../models/Subject");
const { getTeacherAccess } = require("../utils/teacherAccess");
const { isUuid } = require("./announcementTargetService");


const sendEmail = require("../utils/sendEmail");
const verificationEmail = require("../utils/verificationEmail");
const AppError = require("../utils/AppError");
const {
  Assessment, AssessmentAttachment, AssessmentSubmission, AssessmentResult,
  SubmissionFile, SubmissionContribution, ProjectGroup,
  StudentSubject, Announcement,
} = require("../models");
const normalizeEmail = require("../utils/normalizeEmail");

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
  const totalStart = Date.now();
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    throw new AppError(
      "Email is required.",
      400,
      "EMAIL_REQUIRED"
    );
  }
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
  } else if (
    creator.role === "admin" &&
    !["teacher", "student"].includes(role)
  ) {
    // Admin can create Teacher or Student
    throw new AppError(
      "Admin can only create teacher or student users.",
      403,
      "FORBIDDEN"
    );
  } else if (
    creator.role === "teacher" &&
    role !== "student"
  ) {
    // Teacher can only create Student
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
  } else if (creator.role === "admin") {
    // =================================================
    // ADMIN CREATES TEACHER/STUDENT
    // =================================================

    if (!creator.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    finalSchoolId = creator.schoolId;

    // If Admin is creating a Student, class is required.
    if (role === "student") {
      if (!classId) {
        throw new AppError(
          "Class is required when creating a student.",
          400,
          "CLASS_REQUIRED"
        );
      }

      // Make sure selected class belongs to Admin's school.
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
  } else if (creator.role === "teacher") {
    // =================================================
    // TEACHER CREATES STUDENT
    // =================================================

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

    // Run independent read-only validations in parallel.
    // Preserve the original validation error order below.
    const [teacherAssignment, studentClass] =
      await Promise.all([
        ClassSubject.findOne({
          where: {
            teacherId: creator.id,
            classId,
            status: "active",
          },
        }),

        Class.findOne({
          where: {
            id: classId,
            schoolId: creator.schoolId,
            status: "active",
          },
        }),
      ]);

    // Check whether teacher is assigned to the class.
    if (!teacherAssignment) {
      throw new AppError(
        "You are not assigned to this class.",
        403,
        "CLASS_NOT_ASSIGNED"
      );
    }

    // Make sure class belongs to teacher's school.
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
      email: normalizedEmail,
    },
  })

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
  // const dbCreateStart = Date.now();

  const user = await User.create({
    firstName,
    lastName,
    email: normalizedEmail,
    phone,
    address,
    role,
    schoolId: finalSchoolId,
    emailVerificationToken: hashToken(emailVerificationToken),

    // Only students belong to a class.
    classId: role === "student" ? classId : null,

    // Password will be created later after email verification.
    password: null,

    // Account is not verified yet.
    isVerified: false,

    // Email verification fields
    emailVerificationExpiry,
    lastVerificationEmailSent: new Date(),

    // Password setup fields remain empty until verification.
    passwordSetupToken: null,
    passwordSetupExpiry: null,
  });

  // New students get the active subjects of their class automatically.
  // A failure here must not undo the account, an admin can use "Enroll whole class".
  if (role === "student") {
    try {
      await enrollStudentInClassSubjects(user.id, classId);
    } catch (error) {
      console.error("[CREATE USER] Auto-enroll failed:", error.message);
    }
  }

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


  // const emailStart = Date.now();

  sendEmail(
    user.email,
    "Verify your LMS email address",
    emailBody
  )
    .then(() => {

    })
    .catch((error) => {
      console.error(
        "[CREATE USER] Verification email failed:",
        error.message
      );
    });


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
// =====================================================
// GET USERS (filters + optional pagination)
// =====================================================
// Query: page, limit, search, role, status (active|inactive),
//        classId, schoolId (sirf Super Admin)
// page/limit na ho to purani tarah plain array.
// =====================================================

const USER_HIDDEN_FIELDS = [
  "password",
  "refreshToken",
  "passwordSetupToken",
  "passwordSetupExpiry",
  "emailVerificationToken",
  "emailVerificationExpiry",
  "lastVerificationEmailSent",
  "resetPasswordToken",
  "resetPasswordExpiry",
];

const emptyUsersResult = (list) =>
  list.paginate
    ? {
      items: [],
      pagination: buildPagination(list.page, list.limit, 0),
      summary: { total: 0, students: 0, teachers: 0, admins: 0 },
    }
    : [];

const getUsersService = async (currentUser, query = {}) => {
  const list = parseListQuery(query);
  const scope = []; // role ke hisab se jo dekhna ALLOWED hai

  if (currentUser.role === "super_admin") {
    scope.push({ role: { [Op.ne]: "super_admin" } });

    if (isUuid(query.schoolId)) {
      scope.push({ schoolId: query.schoolId });
    }
  } else if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    scope.push({ schoolId: currentUser.schoolId });
  } else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const access = await getTeacherAccess(currentUser);

    if (access.viewClassIds.length === 0) {
      return emptyUsersResult(list);
    }

    scope.push({
      schoolId: currentUser.schoolId,
      classId: { [Op.in]: access.viewClassIds },
      role: "student",
    });
  } else {
    throw new AppError(
      "You do not have permission to view users.",
      403,
      "FORBIDDEN"
    );
  }

  // ---------- user ke chune hue filters ----------
  const filters = [];

  const roleFilter = pickEnum(query.role, ["admin", "teacher", "student"]);

  if (roleFilter) filters.push({ role: roleFilter });

  if (query.status === "active") filters.push({ isActive: true });
  if (query.status === "inactive") filters.push({ isActive: false });

  if (isUuid(query.classId)) filters.push({ classId: query.classId });

  list.search
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .forEach((term) => {
      const pattern = `%${escapeLike(term)}%`;

      filters.push({
        [Op.or]: [
          { firstName: { [Op.iLike]: pattern } },
          { lastName: { [Op.iLike]: pattern } },
          { email: { [Op.iLike]: pattern } },
        ],
      });
    });

  const where = { [Op.and]: [...scope, ...filters] };
  const attributes = { exclude: USER_HIDDEN_FIELDS };
  const order = [
    ["createdAt", "DESC"],
    ["id", "ASC"],
  ];

  const include = [
    { model: School, as: "school", attributes: ["id", "name"] },
    { model: Class, as: "class", attributes: ["id", "name"] },
  ];

  if (!list.paginate) {
    return User.findAll({ where, attributes, include, order });
  }

  const [{ rows, count }, grouped] = await Promise.all([
    User.findAndCountAll({
      where,
      attributes,
      include,
      order,
      limit: list.limit,
      offset: list.offset,
      distinct: true,
    }),

    // Summary cards: allowed scope ke hisab se (search/role filter se nahi badalte)
    User.findAll({
      attributes: ["role", [fn("COUNT", col("id")), "total"]],
      where: { [Op.and]: scope },
      group: ["role"],
      raw: true,
    }),
  ]);

  const byRole = Object.fromEntries(
    grouped.map((row) => [row.role, Number(row.total)])
  );

  const summary = {
    students: byRole.student || 0,
    teachers: byRole.teacher || 0,
    admins: byRole.admin || 0,
  };

  summary.total = summary.students + summary.teachers + summary.admins;

  return {
    items: rows,
    pagination: buildPagination(list.page, list.limit, count),
    summary,
  };
};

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

//     // Class Teacher ki classes + jin classes mein parhata hai.
//     // Kuch na ho to error nahi, khali list.
//     const access = await getTeacherAccess(currentUser);

//     if (access.viewClassIds.length === 0) {
//       return [];
//     }

//     where = {
//       schoolId: currentUser.schoolId,
//       classId: { [Op.in]: access.viewClassIds },
//       role: "student",
//     };
//   }


//   // else if (currentUser.role === "teacher") {
//   //   if (!currentUser.schoolId) {
//   //     throw new AppError(
//   //       "Teacher is not assigned to a school.",
//   //       400,
//   //       "SCHOOL_NOT_ASSIGNED"
//   //     );
//   //   }

//   //   const teacherClassSubjects =
//   //     await ClassSubject.findAll({
//   //       where: {
//   //         teacherId: currentUser.id,
//   //         status: "active",
//   //       },
//   //       attributes: ["classId"],
//   //     });

//   //   if (teacherClassSubjects.length === 0) {
//   //     throw new AppError(
//   //       "Teacher is not assigned to any class or subject.",
//   //       400,
//   //       "CLASS_NOT_ASSIGNED"
//   //     );
//   //   }

//   //   const classIds = [
//   //     ...new Set(
//   //       teacherClassSubjects.map(
//   //         (item) => item.classId
//   //       )
//   //     ),
//   //   ];

//   //   where = {
//   //     schoolId: currentUser.schoolId,
//   //     classId: {
//   //       [Op.in]: classIds,
//   //     },
//   //     role: "student",
//   //   };
//   // }

//   // ===================================================
//   // OTHER ROLES
//   // ===================================================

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

    const access = await getTeacherAccess(currentUser);

    if (
      user.schoolId !== currentUser.schoolId ||
      user.role !== "student" ||
      !access.viewClassIds.includes(String(user.classId))
    ) {
      throw new AppError(
        "You do not have permission to view this student.",
        403,
        "FORBIDDEN"
      );
    }
  }


  // else if (currentUser.role === "teacher") {
  //   if (!currentUser.schoolId) {
  //     throw new AppError(
  //       "Teacher is not assigned to a school.",
  //       400,
  //       "SCHOOL_NOT_ASSIGNED"
  //     );
  //   }

  //   const teacherClassSubjects =
  //     await ClassSubject.findAll({
  //       where: {
  //         teacherId: currentUser.id,
  //         status: "active",
  //       },
  //       attributes: ["classId"],
  //     });

  //   if (teacherClassSubjects.length === 0) {
  //     throw new AppError(
  //       "Teacher is not assigned to any class or subject.",
  //       400,
  //       "CLASS_NOT_ASSIGNED"
  //     );
  //   }

  //   const classIds = [
  //     ...new Set(
  //       teacherClassSubjects.map(
  //         (item) => item.classId
  //       )
  //     ),
  //   ];

  //   if (
  //     user.schoolId !== currentUser.schoolId ||
  //     user.role !== "student" ||
  //     !classIds.includes(user.classId)
  //   ) {
  //     throw new AppError(
  //       "You do not have permission to view this student.",
  //       403,
  //       "FORBIDDEN"
  //     );
  //   }
  // }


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

// =====================================================
// UPDATE USER
// =====================================================
// Allow-list: sab sirf firstName, lastName, phone, address.
// Admin / Super Admin ke liye email aur student ki classId bhi.
// Role badalna band hai (naya account banayein).
// =====================================================

const BASIC_FIELDS = ["firstName", "lastName", "phone", "address"];

const readBasicFields = (body) => {
  const fields = {};

  for (const key of BASIC_FIELDS) {
    if (body[key] === undefined) continue;

    const value =
      typeof body[key] === "string" ? body[key].trim() : body[key];

    if (key === "firstName" || key === "lastName") {
      if (
        typeof value !== "string" ||
        value.length < 1 ||
        value.length > 100
      ) {
        throw new AppError(
          `${key === "firstName" ? "First name" : "Last name"} must be between 1 and 100 characters.`,
          400,
          "VALIDATION_ERROR"
        );
      }

      fields[key] = value;
      continue;
    }

    // phone, address: khali ho to null
    if (value === null || value === "") {
      fields[key] = null;
      continue;
    }

    if (typeof value !== "string" || value.length > 255) {
      throw new AppError(
        `${key === "phone" ? "Phone" : "Address"} is too long.`,
        400,
        "VALIDATION_ERROR"
      );
    }

    fields[key] = value;
  }

  return fields;
};

const updateUserService = async (currentUser, userId, updateData) => {
  const body = updateData || {};

  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  }

  const fields = readBasicFields(body);

  // ---------- apna profile ----------
  if (String(currentUser.id) === String(userId)) {
    await user.update(fields);

    return user;
  }

  if (user.role === "super_admin") {
    throw new AppError(
      "Super admin cannot be updated by another user.",
      403,
      "FORBIDDEN"
    );
  }

  // ---------- kaun edit kar sakta hai ----------
  let canEditAccount = false;

  if (currentUser.role === "super_admin") {
    canEditAccount = true;
  } else if (currentUser.role === "admin") {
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

    canEditAccount = true;
  } else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    // Class Teacher sirf dekh sakta hai; edit sirf jis class mein subject parhata hai
    const access = await getTeacherAccess(currentUser);

    if (
      user.schoolId !== currentUser.schoolId ||
      user.role !== "student" ||
      !access.subjectClassIds.includes(String(user.classId))
    ) {
      throw new AppError(
        "You do not have permission to update this student.",
        403,
        "FORBIDDEN"
      );
    }
  } else {
    throw new AppError(
      "You do not have permission to update other users.",
      403,
      "FORBIDDEN"
    );
  }

  // ---------- role (Admin / Super Admin) ----------
  if (
    canEditAccount &&
    body.role !== undefined &&
    body.role !== user.role
  ) {
    throw new AppError(
      "Role cannot be changed after the account is created. Create a new account with the correct role.",
      400,
      "ROLE_CHANGE_NOT_ALLOWED"
    );
  }

  // ---------- email (Admin / Super Admin) ----------
  if (canEditAccount && body.email !== undefined) {
    const email = normalizeEmail(body.email);

    if (!email) {
      throw new AppError("Email is required.", 400, "EMAIL_REQUIRED");
    }

    if (email !== user.email) {
      const emailTaken = await User.findOne({
        where: { email, id: { [Op.ne]: user.id } },
        attributes: ["id"],
      });

      if (emailTaken) {
        throw new AppError(
          "A user with this email already exists.",
          409,
          "USER_EMAIL_EXISTS"
        );
      }

      fields.email = email;
    }
  }

  // ---------- student ki class badalna ----------
  let oldClassId = null;

  if (
    canEditAccount &&
    body.classId !== undefined &&
    String(body.classId ?? "") !== String(user.classId ?? "")
  ) {
    if (user.role !== "student") {
      throw new AppError(
        "Only students can be assigned to a class.",
        400,
        "INVALID_CLASS_ASSIGNMENT"
      );
    }

    if (!isUuid(body.classId)) {
      throw new AppError("Please select a class.", 400, "INVALID_CLASS");
    }

    // Class usi school ki aur active honi chahiye (user ka school, na ke
    // request bhejne wale ka, taake Super Admin bhi cross-school na kar sake)
    const newClass = await Class.findOne({
      where: {
        id: body.classId,
        schoolId: user.schoolId,
        status: "active",
      },
      attributes: ["id"],
    });

    if (!newClass) {
      throw new AppError(
        "Selected class is not an active class of this student's school.",
        400,
        "INVALID_CLASS"
      );
    }

    oldClassId = user.classId;
    fields.classId = newClass.id;
  }

  await sequelize.transaction(async (transaction) => {
    await user.update(fields, { transaction });

    // Purani class ke subjects ki enrollments inactive (delete nahi, history safe)
    if (oldClassId) {
      const oldSubjects = await ClassSubject.findAll({
        where: { classId: oldClassId },
        attributes: ["id"],
        transaction,
      });

      if (oldSubjects.length > 0) {
        await StudentSubject.update(
          { status: "inactive" },
          {
            where: {
              studentId: user.id,
              status: "active",
              classSubjectId: {
                [Op.in]: oldSubjects.map((row) => row.id),
              },
            },
            transaction,
          }
        );
      }
    }
    // New class: enroll in its active subjects
    if (fields.classId) {
      await enrollStudentInClassSubjects(user.id, fields.classId, transaction);
    }

  });

  return user;
};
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

//     delete updateFields.role;
//     delete updateFields.schoolId;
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

//     if (user.schoolId !== currentUser.schoolId) {
//       throw new AppError(
//         "You do not have permission to update this user.",
//         403,
//         "FORBIDDEN"
//       );
//     }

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

//     delete updateFields.schoolId;

//     // ===============================================
//     // ADMIN → CHANGE STUDENT CLASS
//     // ===============================================

//     if (updateFields.classId) {
//       if (user.role !== "student") {
//         throw new AppError(
//           "Only students can be assigned to a class.",
//           400,
//           "INVALID_CLASS_ASSIGNMENT"
//         );
//       }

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

//     // Teacher cannot move student to another class.
//     delete updateFields.classId;

//     // Teacher should not change student's email.
//     delete updateFields.email;
//   }

//   // ===================================================
//   // 10. STUDENT
//   // ===================================================

//   else {
//     throw new AppError(
//       "You do not have permission to update other users.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//     // ===================================================
//   // EMAIL (sirf Admin / Super Admin path tak pahunchta hai)
//   // ===================================================

//   if (updateFields.email !== undefined) {
//     updateFields.email = normalizeEmail(updateFields.email);

//     if (!updateFields.email) {
//       throw new AppError(
//         "Email is required.",
//         400,
//         "EMAIL_REQUIRED"
//       );
//     }

//     if (updateFields.email !== user.email) {
//       const emailTaken = await User.findOne({
//         where: {
//           email: updateFields.email,
//           id: { [Op.ne]: user.id },
//         },
//         attributes: ["id"],
//       });

//       if (emailTaken) {
//         throw new AppError(
//           "A user with this email already exists.",
//           409,
//           "USER_EMAIL_EXISTS"
//         );
//       }
//     }
//   }

//   // ===================================================
//   // 11. UPDATE USER
//   // ===================================================

//   await user.update(updateFields);

//   return user;
// };

// =====================================================
// DEACTIVATE USER
// =====================================================
// =====================================================
// TEACHER ASSIGNMENTS (deactivate se pehle reassign)
// =====================================================

const findActiveTeacherAssignments = async (teacherId) => {
  const [classSubjects, classes] = await Promise.all([
    ClassSubject.findAll({
      where: { teacherId, status: "active" },
      include: [
        {
          model: Class,
          as: "class",
          attributes: ["id", "name", "code", "schoolId"],
        },
        {
          model: Subject,
          as: "subject",
          attributes: ["id", "name", "code"],
        },
      ],
      order: [["createdAt", "ASC"]],
    }),

    Class.findAll({
      where: { teacherId, status: "active" },
      attributes: ["id", "name", "code"],
      order: [["name", "ASC"]],
    }),
  ]);

  return { classSubjects, classes };
};

const loadManageableTeacher = async (currentUser, teacherId) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError("Access denied.", 403, "FORBIDDEN");
  }

  const teacher = await User.findOne({
    where: { id: teacherId, role: "teacher" },
  });

  if (
    !teacher ||
    (currentUser.role === "admin" &&
      teacher.schoolId !== currentUser.schoolId)
  ) {
    throw new AppError("Teacher not found.", 404, "TEACHER_NOT_FOUND");
  }

  return teacher;
};

const getTeachingAssignmentsService = async (currentUser, teacherId) => {
  const teacher = await loadManageableTeacher(currentUser, teacherId);

  const { classSubjects, classes } = await findActiveTeacherAssignments(
    teacher.id
  );

  return {
    teacher: {
      id: teacher.id,
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      isActive: teacher.isActive,
    },
    classSubjects,
    classes,
    total: classSubjects.length + classes.length,
  };
};

// Teacher ke SAB active assignments ek naye active teacher ko, ek transaction mein
const reassignTeacherAssignmentsService = async (
  currentUser,
  teacherId,
  data
) => {
  const teacher = await loadManageableTeacher(currentUser, teacherId);

  const replacementId = data?.teacherId;

  if (!isUuid(replacementId)) {
    throw new AppError(
      "Please select the replacement teacher.",
      400,
      "TEACHER_REQUIRED"
    );
  }

  if (String(replacementId) === String(teacher.id)) {
    throw new AppError(
      "Replacement teacher must be a different teacher.",
      400,
      "SAME_TEACHER"
    );
  }

  const replacement = await User.findOne({
    where: {
      id: replacementId,
      role: "teacher",
      schoolId: teacher.schoolId,
      isActive: true,
      isVerified: true,
    },
  });

  if (!replacement) {
    throw new AppError(
      "Active verified replacement teacher not found in this school.",
      404,
      "REPLACEMENT_TEACHER_NOT_FOUND"
    );
  }

  return sequelize.transaction(async (transaction) => {
    // Lock both teachers (same order) so concurrent changes cannot race
    await User.findAll({
      where: { id: { [Op.in]: [teacher.id, replacement.id] } },
      attributes: ["id"],
      order: [["id", "ASC"]],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const incharge = await Class.findAll({
      where: { teacherId: teacher.id, status: "active" },
      attributes: ["id"],
      transaction,
    });

    if (incharge.length > 0) {
      const replacementBusy = await Class.findOne({
        where: { teacherId: replacement.id, status: "active" },
        attributes: ["name", "code"],
        transaction,
      });

      if (replacementBusy) {
        throw new AppError(
          `${replacement.firstName} ${replacement.lastName} is already the class teacher of "${replacementBusy.name}" (${replacementBusy.code}). Choose a teacher who is not a class teacher yet.`,
          409,
          "TEACHER_ALREADY_CLASS_TEACHER"
        );
      }
    }
    const [classSubjects] = await ClassSubject.update(
      { teacherId: replacement.id },
      { where: { teacherId: teacher.id, status: "active" }, transaction }
    );

    const [classes] = await Class.update(
      { teacherId: replacement.id },
      { where: { teacherId: teacher.id, status: "active" }, transaction }
    );

    return {
      reassignedClassSubjects: classSubjects,
      reassignedClasses: classes,
    };
  });
};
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
  if (String(currentUser.id) === String(userId)) {
    throw new AppError(
      "You cannot deactivate your own account.",
      400,
      "CANNOT_DEACTIVATE_SELF"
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
  // Teacher ke active assignments reassign hone chahiye
  if (user.role === "teacher") {
    const { classSubjects, classes } = await findActiveTeacherAssignments(
      user.id
    );

    if (classSubjects.length > 0 || classes.length > 0) {
      throw new AppError(
        `This teacher still has ${classSubjects.length} active subject assignment(s) and ${classes.length} active class(es) as class teacher. Reassign them to another active teacher first.`,
        409,
        "TEACHER_HAS_ACTIVE_ASSIGNMENTS"
      );
    }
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
  const historyCounts = await Promise.all([
    Assessment.count({ where: { createdBy: user.id } }),
    AssessmentAttachment.count({ where: { uploadedBy: user.id } }),
    AssessmentSubmission.count({ where: { studentId: user.id } }),
    AssessmentResult.count({ where: { studentId: user.id } }),
    SubmissionFile.count({ where: { uploadedBy: user.id } }),
    SubmissionContribution.count({
      where: { [Op.or]: [{ studentId: user.id }, { declaredBy: user.id }] },
    }),
    ProjectGroup.count({ where: { createdBy: user.id } }),
    ClassSubject.count({ where: { teacherId: user.id } }),
    StudentSubject.count({ where: { studentId: user.id } }),
    Class.count({ where: { teacherId: user.id } }),
    Announcement.count({ where: { createdBy: user.id } }),
  ]);

  if (historyCounts.some((count) => count > 0)) {
    throw new AppError(
      "This user has teaching or assessment history and cannot be deleted. Deactivate the account instead.",
      409,
      "USER_HAS_HISTORY"
    );
  }

  await user.destroy();

  return {
    message: "User deleted successfully.",
  };
};


const RESEND_COOLDOWN_MS = 60 * 1000;
const VERIFICATION_EXPIRY_MS = 24 * 60 * 60 * 1000;

// Admin can only trigger a NEW email. No token is ever returned,
// and an admin cannot mark an email verified.
const resendVerificationByAdminService = async (currentUser, userId) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError("Access denied.", 403, "FORBIDDEN");
  }

  const user = await User.findByPk(userId);

  const notFound = () =>
    new AppError("User not found.", 404, "USER_NOT_FOUND");

  if (!user || user.role === "super_admin") throw notFound();

  if (currentUser.role === "admin") {
    const sameSchool =
      currentUser.schoolId &&
      String(user.schoolId) === String(currentUser.schoolId);

    // A school admin manages teachers and students of the own school only
    if (!sameSchool || user.role === "admin") throw notFound();
  }

  if (!user.isActive) {
    throw new AppError("This account is inactive.", 400, "ACCOUNT_INACTIVE");
  }

  if (user.isVerified) {
    throw new AppError(
      "This email is already verified.",
      409,
      "ALREADY_VERIFIED"
    );
  }

  if (
    user.lastVerificationEmailSent &&
    Date.now() - new Date(user.lastVerificationEmailSent).getTime() <
      RESEND_COOLDOWN_MS
  ) {
    throw new AppError(
      "A verification email was sent a moment ago. Please wait a minute.",
      429,
      "RESEND_TOO_SOON"
    );
  }

  const rawToken = crypto.randomBytes(32).toString("hex");

  // Overwriting the old token invalidates it
  await user.update({
    emailVerificationToken: hashToken(rawToken),
    emailVerificationExpiry: new Date(Date.now() + VERIFICATION_EXPIRY_MS),
    lastVerificationEmailSent: new Date(),
  });

  const link = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;

  try {
    await sendEmail(
      user.email,
      "Verify your LMS email address",
      verificationEmail(user.firstName, link)
    );
  } catch (error) {
    console.error("[ADMIN RESEND] Email failed:", error.message);

    throw new AppError(
      "The email could not be sent. Please try again later.",
      502,
      "EMAIL_SEND_FAILED"
    );
  }

  return { message: `A new verification email was sent to ${user.email}.` };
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
  getTeachingAssignmentsService,
  reassignTeacherAssignmentsService,
  resendVerificationByAdminService,
};
