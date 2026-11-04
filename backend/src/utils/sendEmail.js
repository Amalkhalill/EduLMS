
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  pool: true,
  maxConnections: 1,
  maxMessages: 100,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const sendEmail = async (email, subject, message) => {
  const start = Date.now();

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject,
      html: message,
    });

    console.log(
      "[EMAIL] sendMail completed:",
      Date.now() - start,
      "ms"
    );
  } catch (error) {
    console.error("[EMAIL] Failed:", error.message);
    throw error;
  }
};

module.exports = sendEmail;
