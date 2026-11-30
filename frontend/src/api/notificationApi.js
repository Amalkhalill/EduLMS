import axiosInstance from "./axios";

// GET MY NOTIFICATIONS
export const getMyNotifications = async () => {
  const response = await axiosInstance.get(
    "/notifications"
  );

  return response.data;
};

// MARK NOTIFICATION AS READ
export const markNotificationAsRead = async (id) => {
  const response = await axiosInstance.patch(
    `/notifications/${id}/read`
  );

  return response.data;
};


// GET UNREAD NOTIFICATIONS COUNT
export const getUnreadNotificationsCount = async () => {
  const response = await axiosInstance.get(
    "/notifications/unread-count"
  );

  return response.data;
};
// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async () => {
  const response = await axiosInstance.patch(
    "/notifications/read-all"
  );

  return response.data;
};