const {
  createUserService,
  getUsersService,
  getUserByIdService,
  updateUserService,
  deactivateUserService,
  activateUserService,
  deleteUserService,
} = require("../services/userService");

const asyncHandler = require("../middleware/asyncHandler");

// =====================================================
// CREATE USER
// =====================================================

const createUser = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    address,
    role,
    schoolCode,
    classId,
  } = req.body;

  const creator = req.user;

  const user = await createUserService({
    creator,
    firstName,
    lastName,
    email,
    phone,
    address,
    role,
    schoolCode,
    classId,
  });

  return res.status(201).json({
    success: true,
    message:
      "User created successfully. Invitation email sent.",
    data: user,
  });
});

// =====================================================
// GET USERS
// =====================================================

const getUsers = asyncHandler(async (req, res) => {
  const users = await getUsersService(req.user);

  return res.status(200).json({
    success: true,
    data: users,
  });
});

// =====================================================
// GET ONE USER
// =====================================================

const getUserById = asyncHandler(async (req, res) => {
  const user = await getUserByIdService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    data: user,
  });
});

// =====================================================
// UPDATE USER
// =====================================================

const updateUser = asyncHandler(async (req, res) => {
  const user = await updateUserService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "User updated successfully.",
    data: user,
  });
});

// =====================================================
// DEACTIVATE USER
// =====================================================

const deactivateUser = asyncHandler(async (req, res) => {
  const result = await deactivateUserService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// ACTIVATE USER
// =====================================================

const activateUser = asyncHandler(async (req, res) => {
  const result = await activateUserService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// DELETE USER
// =====================================================

const deleteUser = asyncHandler(async (req, res) => {
  const result = await deleteUserService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deactivateUser,
  activateUser,
  deleteUser,
};
