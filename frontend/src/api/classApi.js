import axiosInstance from "./axios";

// =====================================================
// GET ALL CLASSES
// =====================================================

// export const getClasses = async () => {
//   const { data } = await axiosInstance.get(
//     "/classes"
//   );

//   return data;
// };
export const getClasses = async (params) => {
  const { data } = await axiosInstance.get(
    "/classes",
    { params }
  );

  return data;
};

// =====================================================
// CREATE CLASS
// =====================================================

export const createClass = async (classData) => {
  const { data } = await axiosInstance.post(
    "/classes",
    classData
  );

  return data;
};

// =====================================================
// GET CLASS BY ID
// =====================================================

export const getClassById = async (id) => {
  const { data } = await axiosInstance.get(
    `/classes/${id}`
  );

  return data;
};

// =====================================================
// UPDATE CLASS
// =====================================================

export const updateClass = async (
  id,
  classData
) => {
  const { data } = await axiosInstance.put(
    `/classes/${id}`,
    classData
  );

  return data;
};

// =====================================================
// ASSIGN TEACHER
// =====================================================

export const assignTeacher = async (
  classId,
  teacherId
) => {
  const { data } = await axiosInstance.patch(
    `/classes/${classId}/teacher`,
    {
      teacherId,
    }
  );

  return data;
};

// =====================================================
// REMOVE TEACHER
// =====================================================

export const removeTeacher = async (classId) => {
  const { data } = await axiosInstance.delete(
    `/classes/${classId}/teacher`
  );

  return data;
};

// =====================================================
// DEACTIVATE CLASS
// =====================================================

export const deactivateClass = async (id) => {
  const { data } = await axiosInstance.patch(
    `/classes/${id}/deactivate`
  );

  return data;
};

// =====================================================
// ACTIVATE CLASS
// =====================================================

export const activateClass = async (id) => {
  const { data } = await axiosInstance.patch(
    `/classes/${id}/activate`
  );

  return data;
};