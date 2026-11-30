import axiosInstance from "./axios";

// =====================================================
// GET ALL SUBJECTS
// =====================================================

// export const getSubjects = async () => {
//   const { data } = await axiosInstance.get(
//     "/subjects"
//   );

//   return data;
// };


export const getSubjects = async (params) => {
  const { data } = await axiosInstance.get(
    "/subjects",
    { params }
  );

  return data;
};

// =====================================================
// GET SUBJECT BY ID
// =====================================================

export const getSubjectById = async (id) => {
  const { data } = await axiosInstance.get(
    `/subjects/${id}`
  );

  return data;
};

// =====================================================
// CREATE SUBJECT
// =====================================================

export const createSubject = async (subjectData) => {
  const { data } = await axiosInstance.post(
    "/subjects",
    subjectData
  );

  return data;
};

// =====================================================
// UPDATE SUBJECT
// =====================================================

export const updateSubject = async (
  id,
  subjectData
) => {
  const { data } = await axiosInstance.put(
    `/subjects/${id}`,
    subjectData
  );

  return data;
};

// =====================================================
// DEACTIVATE SUBJECT
// =====================================================

export const deactivateSubject = async (id) => {
  const { data } = await axiosInstance.patch(
    `/subjects/${id}/deactivate`
  );

  return data;
};

// =====================================================
// ACTIVATE SUBJECT
// =====================================================

export const activateSubject = async (id) => {
  const { data } = await axiosInstance.patch(
    `/subjects/${id}/activate`
  );

  return data;
};