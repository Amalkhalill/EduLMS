
import axiosInstance from "./axios";

export const getMyGrades = async () => {
  const { data } = await axiosInstance.get("/grades/my");
  return data;
};

export const getClassSubjectGradebook = async (classSubjectId, params) => {
  const { data } = await axiosInstance.get(
    `/grades/class-subjects/${classSubjectId}`,
    { params }
  );
  return data;
};