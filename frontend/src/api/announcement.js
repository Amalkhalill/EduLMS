import axiosInstance from "./axios";

// GET ALL ANNOUNCEMENTS
export const getAnnouncements = async () => {
  const response = await axiosInstance.get("/announcements");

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
export const updateAnnouncementStatus = async (id, status) => {
  const response = await axiosInstance.patch(
    `/announcements/${id}/status`,
    { status }
  );

  return response.data;
};