
import axiosInstance from "./axios";

// =====================================================
// GET ALL DEMO REQUESTS
// =====================================================

export const getDemoRequests = async () => {
  const { data } = await axiosInstance.get(
    "/demo-requests"
  );

  return data;
};

// =====================================================
// GET DEMO REQUEST BY ID
// =====================================================

export const getDemoRequestById = async (id) => {
  const { data } = await axiosInstance.get(
    `/demo-requests/${id}`
  );

  return data;
};

// =====================================================
// UPDATE DEMO REQUEST STATUS
// =====================================================

export const updateDemoRequestStatus = async (
  id,
  status
) => {
  const { data } = await axiosInstance.patch(
    `/demo-requests/${id}/status`,
    { status }
  );

  return data;
};

