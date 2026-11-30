import axiosInstance from "../api/axios";

export const getMyBranding = async () => {
  const { data } = await axiosInstance.get("/branding/me");
  return data;
};

export const getSchoolBranding = async (schoolId) => {
  const { data } = await axiosInstance.get(
    `/branding/schools/${encodeURIComponent(schoolId)}`
  );
  return data;
};

export const updateMyBranding = async (brandingData) => {
  const { data } = await axiosInstance.patch(
    "/branding/me",
    brandingData
  );
  return data;
};

export const updateSchoolBranding = async (schoolId, brandingData) => {
  const { data } = await axiosInstance.patch(
    `/branding/schools/${encodeURIComponent(schoolId)}`,
    brandingData
  );
  return data;
};

export const uploadMySchoolLogo = async (file) => {
  const formData = new FormData();
  formData.append("logo", file);

  const { data } = await axiosInstance.post(
    "/branding/me/logo",
    formData
  );
  return data;
};

export const uploadSchoolLogo = async (schoolId, file) => {
  const formData = new FormData();
  formData.append("logo", file);

  const { data } = await axiosInstance.post(
    `/branding/schools/${encodeURIComponent(schoolId)}/logo`,
    formData
  );
  return data;
};

export const getPublicSchoolBranding = async (schoolCode) => {
  const normalizedCode = schoolCode.trim();

  const { data } = await axiosInstance.get(
    `/branding/public/${encodeURIComponent(normalizedCode)}`
  );

  return data;
};

// Super Admin login page: platform branding (no login needed).
export const getPublicPlatformBranding = async () => {
  const { data } = await axiosInstance.get(
    "/branding/platform/public"
  );

  return data;
};

// import axiosInstance from "../api/axios";

// export const getMyBranding = async () => {
//   const { data } = await axiosInstance.get("/branding/me");
//   return data;
// };

// export const getSchoolBranding = async (schoolId) => {
//   const { data } = await axiosInstance.get(
//     `/branding/schools/${encodeURIComponent(schoolId)}`
//   );
//   return data;
// };

// export const updateMyBranding = async (brandingData) => {
//   const { data } = await axiosInstance.patch(
//     "/branding/me",
//     brandingData
//   );
//   return data;
// };

// export const updateSchoolBranding = async (schoolId, brandingData) => {
//   const { data } = await axiosInstance.patch(
//     `/branding/schools/${encodeURIComponent(schoolId)}`,
//     brandingData
//   );
//   return data;
// };

// export const uploadMySchoolLogo = async (file) => {
//   const formData = new FormData();
//   formData.append("logo", file);

//   const { data } = await axiosInstance.post(
//     "/branding/me/logo",
//     formData
//   );
//   return data;
// };

// export const uploadSchoolLogo = async (schoolId, file) => {
//   const formData = new FormData();
//   formData.append("logo", file);

//   const { data } = await axiosInstance.post(
//     `/branding/schools/${encodeURIComponent(schoolId)}/logo`,
//     formData
//   );
//   return data;
// };




// export const getPublicSchoolBranding = async (schoolCode) => {
//   const normalizedCode = schoolCode.trim();

//   const { data } = await axiosInstance.get(
//     `/branding/public/${encodeURIComponent(normalizedCode)}`
//   );

//   return data;
// };
