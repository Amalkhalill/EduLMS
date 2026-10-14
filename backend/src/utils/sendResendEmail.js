
const resend = require("../services/resendEmailService");

const sendResendEmail = async (
  email,
  subject,
  message,
  replyTo
) => {
  const payload = {
    from: "EduLMS <onboarding@resend.dev>",
    to: [email],
    subject,
    html: message,
  };

  if (replyTo) {
    payload.replyTo = replyTo;
  }

  const { data, error } = await resend.emails.send(payload);

  if (error) {
    throw new Error(error.message || "Resend email failed");
  }

  return data;
};

module.exports = sendResendEmail;
