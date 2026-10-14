
const verificationEmail = (
  firstName,
  verificationLink
) => {
  return `
    <h2>Welcome to the LMS, ${firstName}!</h2>

    <p>
      You have been invited to join our Learning Management System.
    </p>

    <p>
      Before creating your password, please verify your email address.
    </p>

    <p>
      <a
        href="${verificationLink}"
        style="
          display:inline-block;
          padding:10px 20px;
          background:#2563eb;
          color:white;
          text-decoration:none;
          border-radius:6px;
        "
      >
        Verify Your Email
      </a>
    </p>

    <p>
      This verification link will expire in 24 hours.
    </p>

    <p>
      If you did not expect this invitation, you can safely ignore this email.
    </p>

    <p>
      Regards,<br>
      LMS Team
    </p>
  `;
};

module.exports = verificationEmail;

