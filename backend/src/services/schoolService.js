
const School = require("../models/School");
const crypto = require("crypto");
const AppError = require("../utils/AppError");
const { Op, fn, col } = require("sequelize");
 const { parseListQuery, escapeLike, buildPagination, pickEnum } = require("../utils/listQuery");

// =====================================================
// CREATE SCHOOL
// =====================================================

const createSchoolService = async ({
  creator,
  name,
  email,
  phone,
  address,
}) => {
  // Only Super Admin can create school
  if (creator.role !== "super_admin") {
    throw new AppError(
      "Only super admin can create a school.",
      403,
      "FORBIDDEN"
    );
  }

  // Check duplicate email
  const existingSchool = await School.findOne({
    where: { email },
  });

  if (existingSchool) {
    throw new AppError(
      "A school with this email already exists.",
      409,
      "SCHOOL_EMAIL_EXISTS"
    );
  }

  // ===================================================
  // GENERATE UNIQUE SCHOOL CODE
  // ===================================================

  const code =
    "SCH-" +
    crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase();

  // Example:
  // SCH-A3F91C

  const school = await School.create({
    name,
    code,
    email,
    phone,
    address,
    status: "pending",
    createdBy: creator.id,
  });

  return school;
};

// =====================================================
// GET ALL SCHOOLS
// =====================================================
const getAllSchoolsService = async (creator, query = {}) => {
  if (creator.role !== "super_admin") {
    throw new AppError(
      "Only super admin can view all schools.",
      403,
      "FORBIDDEN"
    );
  }

  const list = parseListQuery(query);
  const conditions = [];

  const status = pickEnum(query.status, ["pending", "active", "inactive"]);

  if (status) conditions.push({ status });

  if (list.search) {
    const pattern = `%${escapeLike(list.search)}%`;

    conditions.push({
      [Op.or]: [
        { name: { [Op.iLike]: pattern } },
        { code: { [Op.iLike]: pattern } },
        { email: { [Op.iLike]: pattern } },
      ],
    });
  }

  const where = conditions.length ? { [Op.and]: conditions } : {};
  const order = [
    ["createdAt", "DESC"],
    ["id", "ASC"],
  ];

  if (!list.paginate) {
    return School.findAll({ where, order });
  }

  const [{ rows, count }, grouped] = await Promise.all([
    School.findAndCountAll({
      where,
      order,
      limit: list.limit,
      offset: list.offset,
    }),

    School.findAll({
      attributes: ["status", [fn("COUNT", col("id")), "total"]],
      group: ["status"],
      raw: true,
    }),
  ]);

  const byStatus = Object.fromEntries(
    grouped.map((row) => [row.status, Number(row.total)])
  );

  return {
    items: rows,
    pagination: buildPagination(list.page, list.limit, count),
    summary: {
      total: Object.values(byStatus).reduce((sum, n) => sum + n, 0),
      active: byStatus.active || 0,
      pending: byStatus.pending || 0,
      inactive: byStatus.inactive || 0,
    },
  };
};


// const getAllSchoolsService = async (creator) => {
//   // Only Super Admin can view all schools
//   if (creator.role !== "super_admin") {
//     throw new AppError(
//       "Only super admin can view all schools.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   const schools = await School.findAll({
//     order: [["createdAt", "DESC"]],
//   });

//   return schools;
// };

// =====================================================
// GET SINGLE SCHOOL
// =====================================================

const getSchoolByIdService = async ({
  creator,
  schoolId,
}) => {
  const school = await School.findByPk(schoolId);

  if (!school) {
    throw new AppError(
      "School not found.",
      404,
      "SCHOOL_NOT_FOUND"
    );
  }

  // Super Admin can view any school
  if (creator.role === "super_admin") {
    return school;
  }

  // Admin can only view their own school
  if (
    creator.role === "admin" &&
    creator.schoolId === school.id
  ) {
    return school;
  }

  throw new AppError(
    "You do not have permission to view this school.",
    403,
    "FORBIDDEN"
  );
};

// =====================================================
// UPDATE SCHOOL
// =====================================================

const updateSchoolService = async ({
  creator,
  schoolId,
  name,
  email,
  phone,
  address,
  status,
}) => {
  // Only Super Admin can update school
  if (creator.role !== "super_admin") {
    throw new AppError(
      "Only super admin can update a school.",
      403,
      "FORBIDDEN"
    );
  }

  const school = await School.findByPk(schoolId);

  if (!school) {
    throw new AppError(
      "School not found.",
      404,
      "SCHOOL_NOT_FOUND"
    );
  }

  // ===================================================
  // CHECK EMAIL DUPLICATION
  // ===================================================

  if (email && email !== school.email) {
    const existingSchool = await School.findOne({
      where: { email },
    });

    if (existingSchool) {
      throw new AppError(
        "A school with this email already exists.",
        409,
        "SCHOOL_EMAIL_EXISTS"
      );
    }
  }

  // ===================================================
  // VALIDATE STATUS
  // ===================================================

  if (
    status &&
    !["pending", "active", "inactive"].includes(status)
  ) {
    throw new AppError(
      "Invalid school status.",
      400,
      "INVALID_SCHOOL_STATUS"
    );
  }

  // ===================================================
  // UPDATE
  // ===================================================

  await school.update({
    ...(name !== undefined && { name }),
    ...(email !== undefined && { email }),
    ...(phone !== undefined && { phone }),
    ...(address !== undefined && { address }),
    ...(status !== undefined && { status }),
  });

  return school;
};

// =====================================================
// DEACTIVATE SCHOOL
// =====================================================

const deleteSchoolService = async ({
  creator,
  schoolId,
}) => {
  // Only Super Admin can deactivate school
  if (creator.role !== "super_admin") {
    throw new AppError(
      "Only super admin can deactivate a school.",
      403,
      "FORBIDDEN"
    );
  }

  const school = await School.findByPk(schoolId);

  if (!school) {
    throw new AppError(
      "School not found.",
      404,
      "SCHOOL_NOT_FOUND"
    );
  }

  // Already inactive
  if (school.status === "inactive") {
    throw new AppError(
      "School is already inactive.",
      400,
      "SCHOOL_ALREADY_INACTIVE"
    );
  }

  // Mark school inactive
  await school.update({
    status: "inactive",
  });

  return {
    message: "School deactivated successfully.",
    school,
  };
};

// =====================================================
// ACTIVATE SCHOOL
// =====================================================

const activateSchoolService = async ({
  creator,
  schoolId,
}) => {
  // Only Super Admin can activate school
  if (creator.role !== "super_admin") {
    throw new AppError(
      "Only super admin can activate a school.",
      403,
      "FORBIDDEN"
    );
  }

  const school = await School.findByPk(schoolId);

  if (!school) {
    throw new AppError(
      "School not found.",
      404,
      "SCHOOL_NOT_FOUND"
    );
  }

  // Already active
  if (school.status === "active") {
    throw new AppError(
      "School is already active.",
      400,
      "SCHOOL_ALREADY_ACTIVE"
    );
  }

  // Activate school
  await school.update({
    status: "active",
  });

  return {
    message: "School activated successfully.",
    school,
  };
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createSchoolService,
  getAllSchoolsService,
  getSchoolByIdService,
  updateSchoolService,
  deleteSchoolService,
  activateSchoolService,
};
