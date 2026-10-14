import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
    getcontactMessages,
    getContactById,
    UpdateContactStatus
} from "../../../api/ContactApi";


export const CONTACT_MESSAGE_QUERY_KEY = [
    "contactMessages"
];

export const CONTACT_MESSAGE_DETAIL_QUERY_KEY = (id) => [
    "contactMessage",
    id,
];


function useContactMessages(id = null) {

    const queryClient = useQueryClient();

    const {
        data: contactMessages = [],
        isLoading,
        error
    } = useQuery({
        queryKey: CONTACT_MESSAGE_QUERY_KEY,

        queryFn: async () => {
            const response = await getcontactMessages();

            return response.data || [];
        },
    });


    const {
        data: contactMessage,
        isLoading: isLoadingDetail,
        error: detailError,
    } = useQuery({
        queryKey: CONTACT_MESSAGE_DETAIL_QUERY_KEY(id),

        enabled: Boolean(id),

        queryFn: async () => {
            const response = await getContactById(id);

            return response.data || "";
        },
    });


    const statusMutation = useMutation({

        mutationFn: ({ id, status }) => {
            return UpdateContactStatus(id, status);
        },

        onSuccess: (_, variables) => {

            queryClient.invalidateQueries({
                queryKey: CONTACT_MESSAGE_QUERY_KEY,
            });

            queryClient.invalidateQueries({
                queryKey: CONTACT_MESSAGE_DETAIL_QUERY_KEY(
                    variables.id
                ),
            });
        },
    });


    return {
        contactMessages,
        contactMessage,

        loading: isLoading || isLoadingDetail,

        listLoading: isLoading,

        detailLoading: isLoadingDetail,

        error: error
            ? error.response?.data?.message ||
              "Failed to load contact messages."
            : detailError
            ? detailError.response?.data?.message ||
              "Failed to load contact message."
            : null,

        updateStatus: (id, status) =>
            statusMutation.mutateAsync({
                id,
                status,
            }),
    };
}


export default useContactMessages;