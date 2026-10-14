import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";

let socket = null;

// =====================================================
// CONNECT SOCKET
// =====================================================

export const connectSocket = () => {
  const accessToken =
    localStorage.getItem("accessToken");

  if (!accessToken) {
    console.warn(
      "Socket connection skipped: access token not found"
    );

    return null;
  }

  // Prevent duplicate connections
  if (socket?.connected) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: accessToken,
    },

    withCredentials: true,

    autoConnect: true,
  });

  socket.on("connect", () => {
    console.log(
      "Socket connected:",
      socket.id
    );
  });

  socket.on("connect_error", (error) => {
    console.error(
      "Socket connection error:",
      error.message
    );
  });

  socket.on("disconnect", (reason) => {
    console.log(
      "Socket disconnected:",
      reason
    );
  });

  return socket;
};

// =====================================================
// GET SOCKET
// =====================================================

export const getSocket = () => {
  return socket;
};

// =====================================================
// DISCONNECT SOCKET
// =====================================================

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

