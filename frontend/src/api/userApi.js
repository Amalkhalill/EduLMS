import axiosInstance from "./axios";

// =====================================================
// CREATE USER
// =====================================================

export const createUser = async (userData) => {
  const { data } = await axiosInstance.post(
    "/users",
    userData
  );

  return data;
};

// =====================================================
// GET USERS
// =====================================================

export const getUsers = async () => {
  const { data } = await axiosInstance.get(
    "/users"
  );

  return data;
};

// =====================================================
// GET USER BY ID
// =====================================================

export const getUserById = async (id) => {
  const { data } = await axiosInstance.get(
    `/users/${id}`
  );

  return data;
};

// =====================================================
// UPDATE USER
// =====================================================

export const updateUser = async (
  id,
  userData
) => {
  const { data } = await axiosInstance.put(
    `/users/${id}`,
    userData
  );

  return data;
};

// =====================================================
// DEACTIVATE USER
// =====================================================

export const deactivateUser = async (id) => {
  const { data } = await axiosInstance.patch(
    `/users/${id}/deactivate`
  );

  return data;
};

// =====================================================
// ACTIVATE USER
// =====================================================

export const activateUser = async (id) => {
  const { data } = await axiosInstance.patch(
    `/users/${id}/activate`
  );

  return data;
};

// =====================================================
// DELETE USER
// =====================================================

export const deleteUser = async (id) => {
  const { data } = await axiosInstance.delete(
    `/users/${id}`
  );

  return data;
};