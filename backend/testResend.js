
require("dotenv").config();

const resend =require("./src/services/resendEmailService")

async function testResend() {
  try {
    const { data, error } = await resend.emails.send({
      from: "EduSphere <onboarding@resend.dev>",
      to: ["amaaalkhali@gmail.com"],
      subject: "EduSphere - Resend Test",
      html: "<h2>Resend is working!</h2><p>This is a test email from EduSphere.</p>",
    });

    if (error) {
      console.error("Resend error:", error);
      return;
    }

    console.log("Email accepted by Resend:", data);
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testResend();
