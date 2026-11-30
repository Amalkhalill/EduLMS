const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
require("dotenv").config();

const dashboardRoutes = require("./routes/dashboardRoutes");
const { startAnnouncementJobs } = require("./jobs/announcementJobs");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const schoolRoutes = require("./routes/schoolRoutes");
const classRoutes = require("./routes/classRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const studentSubjectRoutes = require("./routes/studentSubjectRoutes");
const classSubjectRoutes = require("./routes/classSubjectRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const demoRequestRoutes=require("./routes/demoRequestRoutes")
const contactMessageRoutes =require("./routes/ContactMessageRoutes")
// Assessment module
const assessmentRoutes = require("./routes/assessmentRoutes");
const projectGroupRoutes = require("./routes/projectGroupRoutes");
const { startAssessmentJobs } = require("./jobs/assessmentJobs");

const { connectDB } = require("./config/database");
const { initializeSocket } = require("./config/socket");

const cookieParser = require("cookie-parser");

require("./models");
 const announcementRoutes =require("./routes/announcementRoutes")
const CLIENT_ORIGIN = (
  process.env.CLIENT_URL || "http://localhost:5173"
).replace(/\/$/, "");
const app = express()
const errorHandler = require("./middleware/errorHandler");


// =====================================================
// TRUST PROXY
// =====================================================

if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

// =====================================================
// CORS
// =====================================================

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);

// =====================================================
// BODY PARSER
// =====================================================

// app.use(express.json());
app.use(express.json({ limit: "1mb" }));

// =====================================================
// COOKIE PARSER
// =====================================================

app.use(cookieParser());

// =====================================================
// STATIC FILES
// =====================================================

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);


// =====================================================
// ROUTES
// =====================================================


app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

app.use(
  "/api/users",
  userRoutes
);

app.use(
  "/api/announcements", 
  announcementRoutes);

app.use(
  "/api/branding",
   require("./routes/brandingRoutes"));

app.use(
  "/api/schools",
  schoolRoutes
);

app.use(
  "/api/classes",
  classRoutes
);

app.use(
  "/api/subjects",
  subjectRoutes
);

app.use(
  "/api/class-subjects",
  classSubjectRoutes
);

app.use(
  "/api/student-subjects",
  studentSubjectRoutes
);


app.use(
  "/api/notifications",
  notificationRoutes
);

app.use(
  "/api/demo-requests",
  demoRequestRoutes
);
app.use(
  "/api/contact-message",
  contactMessageRoutes
)
// ===============================
// ASSESSMENT MODULE ROUTES
// =====================================================

app.use(
  "/api/assessments",
  assessmentRoutes
);

app.use(
  "/api/project-groups",
  projectGroupRoutes
);
app.use("/api/grades", require("./routes/gradeRoutes"));

// =====================================================
// ROOT ROUTE
// =====================================================

app.get("/", (req, res) => {
  res.send("Backend running");
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use(errorHandler);

// =====================================================
// HTTP SERVER
// =====================================================

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// =====================================================
// START SERVER
// =====================================================

const startServer = async () => {
  try {
    await connectDB();

    // Initialize Socket.IO
    initializeSocket(server);

    server.listen(PORT, () => {
      console.log(
        `Server running on port ${PORT}`
      );
    // Assessment background jobs: publish scheduled assessments,
      // submit attempts whose time is over, close assessments whose
      // deadline passed. Set ASSESSMENT_JOBS_ENABLED=false to turn
      // them off on a server.
      startAssessmentJobs();
      startAnnouncementJobs();
    });
  } catch (error) {
    console.error(
      "Failed to start server:",
      error
    );
  }
};

startServer();   
