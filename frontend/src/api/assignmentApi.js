import axiosInstance from "./axios";

// GET ALL ASSIGNMENTS
export const getAssignments = async (params = {}) => {
  const response = await axiosInstance.get("/assignments", {
    params,
  });

  return response.data;
};

// GET ASSIGNMENT BY ID
export const getAssignmentById = async (id) => {
  const response = await axiosInstance.get(
    `/assignments/${id}`
  );

  return response.data;
};

// CREATE ASSIGNMENT
export const createAssignment = async (formData) => {
  const response = await axiosInstance.post(
    "/assignments",
    formData
  );

  return response.data;
};

// UPDATE ASSIGNMENT
export const updateAssignment = async (id, data) => {
  const response = await axiosInstance.patch(
    `/assignments/${id}`,
    data
  );

  return response.data;
};

// CLOSE ASSIGNMENT
export const closeAssignment = async (id) => {
  const response = await axiosInstance.patch(
    `/assignments/${id}/close`
  );

  return response.data;
};