import axiosInstance from "./axios";

// =====================================================
// GET ALL CLASS SUBJECTS
// =====================================================

// export const getClassSubjects = async () => {
//   const { data } = await axiosInstance.get(
//     "/class-subjects"
//   );

//   return data;
// };


export const getClassSubjects = async (params) => {
  const { data } = await axiosInstance.get(
    "/class-subjects",
    { params }
  );

  return data;
};

// =====================================================
// GET CLASS SUBJECT BY ID
// =====================================================

export const getClassSubjectById = async (id) => {
  const { data } = await axiosInstance.get(
    `/class-subjects/${id}`
  );

  return data;
};

// =====================================================
// CREATE CLASS SUBJECT
// Assign Subject + Teacher to Class
// =====================================================

export const createClassSubject = async (
  classSubjectData
) => {
  const { data } = await axiosInstance.post(
    "/class-subjects",
    classSubjectData
  );

  return data;
};

// =====================================================
// CHANGE TEACHER
// =====================================================

export const changeClassSubjectTeacher = async (
  id,
  teacherId
) => {
  const { data } = await axiosInstance.patch(
    `/class-subjects/${id}/teacher`,
    { teacherId }
  );

  return data;
};

// =====================================================
// REMOVE TEACHER
// =====================================================

export const removeClassSubjectTeacher = async (
  id
) => {
  const { data } = await axiosInstance.patch(
    `/class-subjects/${id}/remove-teacher`
  );

  return data;
};

// =====================================================
// ACTIVATE CLASS SUBJECT
// =====================================================

export const activateClassSubject = async (id) => {
  const { data } = await axiosInstance.patch(
    `/class-subjects/${id}/activate`
  );

  return data;
};