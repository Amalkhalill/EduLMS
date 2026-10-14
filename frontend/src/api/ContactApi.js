import axiosInstance from "./axios";
   
export const createContactMessage = async (contactData) => {
    const { data } = await axiosInstance.post(
        `/contact-message`,
        contactData
    );

    return data;
};

export const getcontactMessages = async () => {
    const { data } = await axiosInstance.get(`/contact-message`);
    return data;

}
export const getContactById = async (id) => {
    const { data } = await axiosInstance.get(`/contact-message/${id}`);
    return data;
}
export const UpdateContactStatus = async (id, status) => {
    const { data } = await axiosInstance.patch(`/contact-message/${id}/status`,
        { status })
    return data;
}
