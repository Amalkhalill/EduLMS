import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getProfile,
  logoutUser,
} from "../../../api/authApi";

import { connectSocket,disconnectSocket } from "../../../services/socket";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem("accessToken")
  );

  const [loading, setLoading] = useState(true);

  // =====================================================
  // RESTORE AUTHENTICATION
  // =====================================================

  useEffect(() => {
    const restoreAuthentication = async () => {
      const savedToken =
        localStorage.getItem("accessToken");

      // No access token
      if (!savedToken) {
        setUser(null);
        setToken(null);
        setLoading(false);

        return;
      }

      try {
        setToken(savedToken);

        // Get current authenticated user
        const response = await getProfile();

        const loggedInUser = response.data;

        if (!loggedInUser) {
          throw new Error(
            "User profile was not received."
          );
        }

        setUser(loggedInUser);

        localStorage.setItem(
          "user",
          JSON.stringify(loggedInUser)
        );

        // =================================================
        // CONNECT WEBSOCKET
        // =================================================

        connectSocket();

      } catch (error) {
        console.error(
          "Failed to restore authentication:",
          error
        );

        setUser(null);
        setToken(null);

        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");

        // Make sure socket is disconnected
        disconnectSocket();

      } finally {
        setLoading(false);
      }
    };

    restoreAuthentication();
  }, []);

  // =====================================================
  // LOGIN
  // =====================================================

  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);

    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    localStorage.setItem(
      "accessToken",
      userToken
    );

    // Refresh token is NOT stored here.
    // Backend stores it in HTTP-only cookie.

    // =================================================
    // CONNECT WEBSOCKET AFTER LOGIN
    // =================================================

    connectSocket();
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = async () => {
    try {
      // Backend removes refresh token
      // from database and clears cookie.
      await logoutUser();

    } catch (error) {
      console.error(
        "Logout API failed:",
        error
      );

    } finally {
      // =================================================
      // DISCONNECT WEBSOCKET
      // =================================================

      disconnectSocket();

      // =================================================
      // CLEAR FRONTEND AUTH STATE
      // =================================================

      setUser(null);
      setToken(null);

      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

