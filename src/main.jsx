import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <MotionConfig reducedMotion="user">
            <App />
            <Toaster
              theme="dark"
              position="bottom-right"
              mobileOffset={{
                bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))",
                left: "max(0.75rem, env(safe-area-inset-left, 0px))",
                right: "max(0.75rem, env(safe-area-inset-right, 0px))",
              }}
              richColors
              closeButton
              toastOptions={{
                style: {
                  background: "#101010",
                  border: "1px solid rgba(232, 71, 10, 0.35)",
                  color: "#EAE4D5",
                },
              }}
            />
          </MotionConfig>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>
);
