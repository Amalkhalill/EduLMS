import axios from "axios";
import { API_BASE_URL } from "../config/env";
// =====================================================
// AXIOS INSTANCE
// =====================================================

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,

  // headers: {
  //   "Content-Type": "application/json",
  // },

  // Required for HTTP-only refresh token cookie
  withCredentials: true,
});

// =====================================================
// REQUEST INTERCEPTOR
// =====================================================

axiosInstance.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("accessToken");

    if (token) {
      config.headers.Authorization =  //Yahan config original failed request 
        //ki configuration hai.
        `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// =====================================================
// RESPONSE INTERCEPTOR
// =====================================================

axiosInstance.interceptors.response.use(
  // Successful response
  (response) => {
    return response;
  },

  // Error response
  async (error) => {
    const originalRequest = error.config;

    // -------------------------------------------------
    // No response from server
    // -------------------------------------------------

    if (!error.response) {
      return Promise.reject(error);
    }

    // -------------------------------------------------
    // Access token expired
    // -------------------------------------------------
    // Login endpoints par 401 ka matlab "ghalat password" hai,
    // token expire nahi hua, is liye wahan refresh try nahi hota.

    if (
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/super-admin/login") &&
      !originalRequest.url?.includes("/auth/refresh-token")
    ) {
      originalRequest._retry = true;

      try {
        // ------------------------------------------------
        // IMPORTANT:
        // Use a separate axios request for refresh.
        // Browser automatically sends HTTP-only cookie.
        // ------------------------------------------------

        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          {},
          {
            withCredentials: true,
          }
        );

        const newAccessToken =
          response.data?.data?.accessToken;

        if (!newAccessToken) {
          throw new Error(
            "New access token was not received."
          );
        }

        // ------------------------------------------------
        // Save new access token
        // ------------------------------------------------

        localStorage.setItem(
          "accessToken",
          newAccessToken
        );

        // ------------------------------------------------
        // Update original failed request
        // ------------------------------------------------

        originalRequest.headers =
          originalRequest.headers || {};

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        // ------------------------------------------------
        // Retry original request
        // ------------------------------------------------

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // ------------------------------------------------
        // Refresh token invalid/expired
        // ------------------------------------------------

        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");

        return Promise.reject(
          refreshError
        );
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;

// import axios from "axios";

// // =====================================================
// // AXIOS INSTANCE
// // =====================================================

// const axiosInstance = axios.create({
//   baseURL: "http://localhost:5000/api",

//   // headers: {
//   //   "Content-Type": "application/json",
//   // },

//   // Required for HTTP-only refresh token cookie
//   withCredentials: true,
// });

// // =====================================================
// // REQUEST INTERCEPTOR
// // =====================================================

// axiosInstance.interceptors.request.use(
//   (config) => {
//     const token =
//       localStorage.getItem("accessToken");

//     if (token) {
//       config.headers.Authorization =  //Yahan config original failed request
//                                       //ki configuration hai.
//         `Bearer ${token}`;
//     }

//     return config;
//   },

//   (error) => {
//     return Promise.reject(error);
//   }
// );

// // =====================================================
// // RESPONSE INTERCEPTOR
// // =====================================================

// axiosInstance.interceptors.response.use(
//   // Successful response
//   (response) => {
//     return response;
//   },

//   // Error response
//   async (error) => {
//     const originalRequest = error.config;

//     // -------------------------------------------------
//     // No response from server
//     // -------------------------------------------------

//     if (!error.response) {
//       return Promise.reject(error);
//     }

//     // -------------------------------------------------
//     // Access token expired
//     // -------------------------------------------------

//    if (
//   error.response.status === 401 &&
//   originalRequest &&
//   !originalRequest._retry &&
//   !originalRequest.url?.includes("/auth/login") &&
//   !originalRequest.url?.includes("/auth/refresh-token")
// ) {
//       originalRequest._retry = true;

//       try {
//         // ------------------------------------------------
//         // IMPORTANT:
//         // Use a separate axios request for refresh.
//         // Browser automatically sends HTTP-only cookie.
//         // ------------------------------------------------

//         const response = await axios.post(
//           "http://localhost:5000/api/auth/refresh-token",
//           {},
//           {
//             withCredentials: true,
//           }
//         );

//         const newAccessToken =
//           response.data?.data?.accessToken;

//         if (!newAccessToken) {
//           throw new Error(
//             "New access token was not received."
//           );
//         }

//         // ------------------------------------------------
//         // Save new access token
//         // ------------------------------------------------

//         localStorage.setItem(
//           "accessToken",
//           newAccessToken
//         );

//         // ------------------------------------------------
//         // Update original failed request
//         // ------------------------------------------------

//         originalRequest.headers =
//           originalRequest.headers || {};

//         originalRequest.headers.Authorization =
//           `Bearer ${newAccessToken}`;

//         // ------------------------------------------------
//         // Retry original request
//         // ------------------------------------------------

//         return axiosInstance(originalRequest);
//       } catch (refreshError) {
//         // ------------------------------------------------
//         // Refresh token invalid/expired
//         // ------------------------------------------------

//         localStorage.removeItem("accessToken");
//         localStorage.removeItem("user");

//         return Promise.reject(
//           refreshError
//         );
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// export default axiosInstance;