import axiosInstance from "./axios";

// =====================================================
// CREATE SCHOOL
// =====================================================

export const createSchool = async (schoolData) => {
  const { data } = await axiosInstance.post(
    "/schools",
    schoolData
  );

  return data;
};

// =====================================================
// GET ALL SCHOOLS
// =====================================================

// export const getSchools = async () => {
//   const { data } = await axiosInstance.get(
//     "/schools"
//   );

//   return data;
// };
export const getSchools = async (params) => {
  const { data } = await axiosInstance.get("/schools", { params });
  return data;
};

// =====================================================
// GET SCHOOL BY ID
// =====================================================

export const getSchoolById = async (id) => {
  const { data } = await axiosInstance.get(
    `/schools/${id}`
  );

  return data;
};

// =====================================================
// UPDATE SCHOOL
// =====================================================

export const updateSchool = async (
  id,
  schoolData
) => {
  const { data } = await axiosInstance.put(
    `/schools/${id}`,
    schoolData
  );

  return data;
};


// =====================================================
// DEACTIVATE SCHOOL
// =====================================================

export const deactivateSchool = async (id) => {
  const { data } = await axiosInstance.delete(
    `/schools/${id}`
  );

  return data;
};

// =====================================================
// ACTIVATE SCHOOL
// =====================================================

export const activateSchool = async (id) => {
  const { data } = await axiosInstance.patch(
    `/schools/${id}/activate`
  );

  return data;
};






