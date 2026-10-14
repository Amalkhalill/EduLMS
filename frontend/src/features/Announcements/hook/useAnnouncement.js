import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  updateAnnouncementStatus,
} from "../../../api/announcement";

const useAnnouncements = () => {
  const [announcements, setAnnouncements] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // =====================================================
  // GET ANNOUNCEMENTS
  // =====================================================

  const fetchAnnouncements = useCallback(
    async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await getAnnouncements();

        setAnnouncements(
          response.data || []
        );
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to fetch announcements."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // =====================================================
  // CREATE ANNOUNCEMENT
  // =====================================================

  const addAnnouncement = useCallback(
    async (data) => {
      try {
        setError("");

        const response =
          await createAnnouncement(data);

        await fetchAnnouncements();

        return response;
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to create announcement."
        );

        throw error;
      }
    },
    [fetchAnnouncements]
  );

  // =====================================================
  // UPDATE ANNOUNCEMENT
  // =====================================================

  const editAnnouncement = useCallback(
    async (id, data) => {
      try {
        setError("");

        const response =
          await updateAnnouncement(id, data);

        await fetchAnnouncements();

        return response;
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to update announcement."
        );

        throw error;
      }
    },
    [fetchAnnouncements]
  );

  // =====================================================
  // DELETE ANNOUNCEMENT
  // =====================================================

  const removeAnnouncement = useCallback(
    async (id) => {
      try {
        setError("");

        const response =
          await deleteAnnouncement(id);

        await fetchAnnouncements();

        return response;
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to delete announcement."
        );

        throw error;
      }
    },
    [fetchAnnouncements]
  );

  // =====================================================
  // UPDATE STATUS
  // =====================================================

  const changeAnnouncementStatus =
    useCallback(
      async (id, status) => {
        try {
          setError("");

          const response =
            await updateAnnouncementStatus(
              id,
              status
            );

          await fetchAnnouncements();

          return response;
        } catch (error) {
          setError(
            error.response?.data?.message ||
              "Failed to update announcement status."
          );

          throw error;
        }
      },
      [fetchAnnouncements]
    );

  // =====================================================
  // INITIAL FETCH
  // =====================================================

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  // =====================================================
  // RETURN
  // =====================================================

  return {
    announcements,

    loading,

    error,

    fetchAnnouncements,

    addAnnouncement,

    editAnnouncement,

    removeAnnouncement,

    changeAnnouncementStatus,
  };
};

export default useAnnouncements;