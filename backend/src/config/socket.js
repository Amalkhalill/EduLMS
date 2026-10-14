const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  // =====================================================
  // SOCKET AUTHENTICATION
  // =====================================================

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      socket.user = decoded;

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

