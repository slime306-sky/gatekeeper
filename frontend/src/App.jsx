import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import { queryClient } from "./app/query/queryClient";
import { TooltipProvider } from "./components/ui/tooltip";
import { useThemeStore } from "./store/themeStorage";
import { LoginPage } from "./pages/LoginPage";
import { PortalPage } from "./pages/PortalPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";

function resolvePage(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/portal";
  if (clean === "/login") return { component: LoginPage, title: "Sign in · Gatekeeper" };
  if (clean === "/admin") return { component: AdminUsersPage, title: "Admin · Gatekeeper" };
  return { component: PortalPage, title: "Portal · Gatekeeper" };
}

export default function App() {
  const theme = useThemeStore((s) => s.theme);
  const { component: Page, title } = resolvePage(window.location.pathname);

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={300}>
        <Page />
      </TooltipProvider>
      <ToastContainer
        theme={theme}
        position="top-right"
        autoClose={3500}
        newestOnTop
        closeOnClick
        pauseOnHover
        limit={4}
      />
    </QueryClientProvider>
  );
}
