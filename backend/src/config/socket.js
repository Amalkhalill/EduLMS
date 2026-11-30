const User = require("../models/User");
const School = require("../models/School");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, ""),
      credentials: true,
    },
  });

  // =====================================================
  // SOCKET AUTHENTICATION
  // =====================================================

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findByPk(decoded.id, {
        attributes: ["id", "role", "schoolId", "isActive"],
      });

      if (!user || !user.isActive) {
        return next(new Error("Account not available"));
      }

      if (user.role !== "super_admin" && user.schoolId) {
        const school = await School.findByPk(user.schoolId, {
          attributes: ["id", "status"],
        });

        if (!school || school.status !== "active") {
          return next(new Error("School not available"));
        }
      }

      socket.user = {
        id: user.id,
        role: user.role,
        schoolId: user.schoolId,
      };

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  // =====================================================
  // CONNECTION
  // =====================================================

  io.on("connection", (socket) => {
    console.log(
      `User connected: ${socket.user.id}`
    );

    // Each user gets their own private room
    socket.join(`user:${socket.user.id}`);

    console.log(
      `User joined room: user:${socket.user.id}`
    );

    // ===================================================
    // DISCONNECT
    // ===================================================

    socket.on("disconnect", () => {
      console.log(
        `User disconnected: ${socket.user.id}`
      );
    });
  });

  return io;
};

// =====================================================
// GET SOCKET INSTANCE
// =====================================================

const getIO = () => {
  if (!io) {
    throw new Error(
      "Socket.IO has not been initialized"
    );
  }

  return io;
};

module.exports = {
  initializeSocket,
  getIO,
};

