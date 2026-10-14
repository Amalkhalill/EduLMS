const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
require("dotenv").config();

const dashboardRoutes = require("./routes/dashboardRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const schoolRoutes = require("./routes/schoolRoutes");
const classRoutes = require("./routes/classRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const studentSubjectRoutes = require("./routes/studentSubjectRoutes");
const classSubjectRoutes = require("./routes/classSubjectRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const demoRequestRoutes=require("./routes/demoRequestRoutes")
const contactMessageRoutes =require("./routes/ContactMessageRoutes")

const { connectDB } = require("./config/database");
const { initializeSocket } = require("./config/socket");

const cookieParser = require("cookie-parser");

require("./models");
 const announcementRoutes =require("./routes/announcementRoutes")
const app = express();
const errorHandler = require("./middleware/errorHandler");

// =====================================================
// CORS
// =====================================================

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// =====================================================
// BODY PARSER
// =====================================================

app.use(express.json());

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
  "/api/assignments",
  assignmentRoutes
);
app.use("/api/assignments", submissionRoutes);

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
    });
  } catch (error) {
    console.error(
      "Failed to start server:",
      error
    );
  }
};

startServer();   
