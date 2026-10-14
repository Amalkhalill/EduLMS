import axiosInstance from "../../../api/axios";

export const getDashboard = async () => {
  const { data } = await axiosInstance.get("/dashboard");

  return data;
};


// =====================================================
// GET RECENT SCHOOLS
// =====================================================

export const getRecentSchools = async () => {

  const { data } =
    await axiosInstance.get(
      "/dashboard/recent-schools"
    );

  return data;

};