import Loader from "../../../components/common/Loader";
import useContactMessages from "../hook/UseContactMessage";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import ContactMessageTable from "../components/ContactMessageTable";
import  styles from "./ContactMessages.module.css";

function ContactMessages() {
    const navigate = useNavigate();

    const {
        contactMessages,
        loading,
        error,
        updateStatus,
    } = useContactMessages();

    // Open contact message details
    const handleView = (contactMessage) => {
        navigate(
            `/dashboard/contact-messages/${contactMessage.id}`
        );
    };

    // Update contact message status
    const handleStatusChange = async (id, status) => {
        try {
            await updateStatus(id, status);

            toast.success(
                "Contact message status updated successfully."
            );
        } catch (error) {
            console.error(
                "Contact message status update error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Failed to update contact message status."
            );
        }
    };

    // Loading state
    if (loading) {
        return <Loader />;
    }

    // Error state
    if (error) {
        return (
            <div className={styles.errorContainer}>
                <div className={styles.error}>
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>

            {/* Page Header */}
            <div className={styles.header}>
                <div>
                    <h1>Contact Messages</h1>

                    <p>
                        Manage and respond to messages
                        submitted through the contact form.
                    </p>
                </div>

                <div className={styles.count}>
                    Total Messages: {contactMessages.length}
                </div>
            </div>

            {/* Contact Messages Table */}
            <ContactMessageTable
                contactMessages={contactMessages}
                onView={handleView}
                onStatusChange={handleStatusChange}
            />

        </div>
    );
}

export default ContactMessages;