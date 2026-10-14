import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/variable.css";
import "./index.css";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "./features/auth/context/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import "./styles/dashboard.css"
const queryClient = new QueryClient();

// =====================================================
// APPLICATION
// =====================================================

ReactDOM.createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </QueryClientProvider>
);

