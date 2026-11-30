import { io } from "socket.io-client";
import axiosInstance from "../api/axios";
import { API_ORIGIN } from "../config/env";
const SOCKET_URL = API_ORIGIN;

const MAX_AUTH_RETRIES = 2;

let socket = null;
let authRetries = 0;
let retrying = false;

// =====================================================
// CONNECT SOCKET
// =====================================================

export const connectSocket = () => {
  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    console.warn(
      "Socket connection skipped: access token not found"
    );

    return null;
  }

  // Duplicate sockets se bachne ke liye: socket maujood ho
  // (connected ya connecting), to wahi wapas do.
  if (socket) {
    return socket;
  }

  const currentSocket = io(SOCKET_URL, {
    // Function use hota hai taake har connect/reconnect par
    // localStorage ka TAZA token jaye (purana expire ho sakta hai).
    auth: (callback) => {
      callback({
        token: localStorage.getItem("accessToken"),
      });
    },

    withCredentials: true,
    autoConnect: true,
  });

  socket = currentSocket;

  currentSocket.on("connect", () => {
    authRetries = 0;

    console.log("Socket connected:", currentSocket.id);
  });

  currentSocket.on("connect_error", async (error) => {
    console.error(
      "Socket connection error:",
      error.message
    );

    // Server ne auth reject kiya to socket.io khud reconnect nahi
    // karta (socket.active === false). Token refresh karke
    // ek-do baar khud dobara try karte hain.
    if (
      currentSocket.active ||
      retrying ||
      authRetries >= MAX_AUTH_RETRIES ||
      currentSocket !== socket
    ) {
      return;
    }

    retrying = true;
    authRetries += 1;

    try {
      // Agar token expire hai, axios interceptor refresh karke
      // naya token localStorage mein save kar deta hai.
      await axiosInstance.get("/auth/profile");

      if (currentSocket === socket) {
        currentSocket.connect();
      }
    } catch (refreshError) {
      console.error(
        "Socket auth retry failed:",
        refreshError.message
      );
    } finally {
      retrying = false;
    }
  });

  currentSocket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", reason);
  });

  return currentSocket;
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

  authRetries = 0;
  retrying = false;
};
// import { io } from "socket.io-client";

// const SOCKET_URL = "http://localhost:5000";

// let socket = null;

// // =====================================================
// // CONNECT SOCKET
// // =====================================================

// export const connectSocket = () => {
//   const accessToken =
//     localStorage.getItem("accessToken");

//   if (!accessToken) {
//     console.warn(
//       "Socket connection skipped: access token not found"
//     );

//     return null;
//   }

//   // Prevent duplicate connections
//   if (socket?.connected) {
//     return socket;
//   }

//   socket = io(SOCKET_URL, {
//     auth: {
//       token: accessToken,
//     },

//     withCredentials: true,

//     autoConnect: true,
//   });

//   socket.on("connect", () => {
//     console.log(
//       "Socket connected:",
//       socket.id
//     );
//   });

//   socket.on("connect_error", (error) => {
//     console.error(
//       "Socket connection error:",
//       error.message
//     );
//   });

//   socket.on("disconnect", (reason) => {
//     console.log(
//       "Socket disconnected:",
//       reason
//     );
//   });

//   return socket;
// };

// // =====================================================
// // GET SOCKET
// // =====================================================

// export const getSocket = () => {
//   return socket;
// };

// // =====================================================
// // DISCONNECT SOCKET
// // =====================================================

// export const disconnectSocket = () => {
//   if (socket) {
//     socket.disconnect();
//     socket = null;
//   }
// };

