const passwordSetupEmail = (
  firstName,
  passwordSetupLink
) => {
  return `
    <h2>Your LMS account is ready, ${firstName}!</h2>

    <p>
      Your email address has been successfully verified.
    </p>

    <p>
      You can now create a password for your LMS account.
    </p>

    <p>
      <a
        href="${passwordSetupLink}"
        style="
          display:inline-block;
          padding:10px 20px;
          background:#2563eb;
          color:white;
          text-decoration:none;
          border-radius:6px;
        "
      >
        Set Your Password
      </a>
    </p>

    <p>
      This password setup link will expire in 24 hours.
    </p>

    <p>
      If you did not expect this email, you can safely ignore it.
    </p>

    <p>
      Regards,<br>
      LMS Team
    </p>
  `;
};

module.exports = passwordSetupEmail;