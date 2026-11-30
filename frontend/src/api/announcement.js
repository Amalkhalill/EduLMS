import axiosInstance from "./axios";

// =====================================================
// SENT / MANAGE LIST
// =====================================================

export const getAnnouncements = async () => {
  const response = await axiosInstance.get("/announcements");

  return response.data;
};

// =====================================================
// RECEIVED (INBOX)
// =====================================================

export const getInboxAnnouncements = async () => {
  const response = await axiosInstance.get("/announcements/inbox");

  return response.data;
};

// GET ANNOUNCEMENT BY ID
export const getAnnouncementById = async (id) => {
  const response = await axiosInstance.get(
    `/announcements/${id}`
  );

  return response.data;
};

// CREATE ANNOUNCEMENT
export const createAnnouncement = async (data) => {
  const response = await axiosInstance.post(
    "/announcements",
    data
  );

  return response.data;
};

// UPDATE ANNOUNCEMENT
export const updateAnnouncement = async (id, data) => {
  const response = await axiosInstance.put(
    `/announcements/${id}`,
    data
  );

  return response.data;
};

// DELETE ANNOUNCEMENT
export const deleteAnnouncement = async (id) => {
  const response = await axiosInstance.delete(
    `/announcements/${id}`
  );

  return response.data;
};

// UPDATE ANNOUNCEMENT STATUS
// publishAt sirf SCHEDULED ke liye (ISO string).
export const updateAnnouncementStatus = async (
  id,
  status,
  publishAt
) => {
  const body = { status };

  if (publishAt) {
    body.publishAt = publishAt;
  }

  const response = await axiosInstance.patch(
    `/announcements/${id}/status`,
    body
  );

  return response.data;
};

// =====================================================
// FORM SELECTORS (server role ke hisab se filter karta hai)
// =====================================================

export const getTargetSchools = async () => {
  const response = await axiosInstance.get(
    "/announcements/targets/schools"
  );

  return response.data;
};

export const getTargetClasses = async (params) => {
  const response = await axiosInstance.get(
    "/announcements/targets/classes",
    { params }
  );

  return response.data;
};

export const getTargetSubjects = async (params) => {
  const response = await axiosInstance.get(
    "/announcements/targets/subjects",
    { params }
  );

  return response.data;
};

export const searchTargetUsers = async (params) => {
  const response = await axiosInstance.get(
    "/announcements/targets/users",
    { params }
  );

  return response.data;
};
// import axiosInstance from "./axios";

// // GET ALL ANNOUNCEMENTS
// export const getAnnouncements = async () => {
//   const response = await axiosInstance.get("/announcements");

//   return response.data;
// };

// // GET ANNOUNCEMENT BY ID
// export const getAnnouncementById = async (id) => {
//   const response = await axiosInstance.get(
//     `/announcements/${id}`
//   );

//   return response.data;
// };

// // CREATE ANNOUNCEMENT
// export const createAnnouncement = async (data) => {
//   const response = await axiosInstance.post(
//     "/announcements",
//     data
//   );

//   return response.data;
// };

// // UPDATE ANNOUNCEMENT
// export const updateAnnouncement = async (id, data) => {
//   const response = await axiosInstance.put(
//     `/announcements/${id}`,
//     data
//   );

//   return response.data;
// };

// // DELETE ANNOUNCEMENT
// export const deleteAnnouncement = async (id) => {
//   const response = await axiosInstance.delete(
//     `/announcements/${id}`
//   );

//   return response.data;
// };

// // UPDATE ANNOUNCEMENT STATUS
// export const updateAnnouncementStatus = async (id, status) => {
//   const response = await axiosInstance.patch(
//     `/announcements/${id}/status`,
//     { status }
//   );

//   return response.data;
// };