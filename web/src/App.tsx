import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import AppShell from "./components/AppShell";
import { roleHome, useAuth } from "./lib/auth";
import type { Role } from "./lib/types";
import CoopDashboard from "./pages/CoopDashboard";
import LoginPage from "./pages/LoginPage";
import MemberDashboard from "./pages/MemberDashboard";
import NotFoundPage from "./pages/NotFoundPage";
import OperatorDashboard from "./pages/OperatorDashboard";
import RegisterCooperativePage from "./pages/RegisterCooperativePage";
import RegisterMemberPage from "./pages/RegisterMemberPage";
import RegisterVendorPage from "./pages/RegisterVendorPage";
import VendorDashboard from "./pages/VendorDashboard";

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper">
      <Loader2 size={22} className="animate-spin text-teal" />
    </div>
  );
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  return <Navigate to={user ? roleHome(user.role) : "/login"} replace />;
}

function RequireAuth() {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={roleHome(user.role)} replace />;
  return <>{children}</>;
}

function RoleIndexRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={roleHome(user.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register/cooperative" element={<RegisterCooperativePage />} />
      <Route path="/register/member" element={<RegisterMemberPage />} />
      <Route path="/register/vendor" element={<RegisterVendorPage />} />

      <Route element={<RequireAuth />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<RoleIndexRedirect />} />
          <Route
            path="operator"
            element={
              <RoleGate role="operator">
                <OperatorDashboard />
              </RoleGate>
            }
          />
          <Route
            path="cooperative"
            element={
              <RoleGate role="coop_admin">
                <CoopDashboard />
              </RoleGate>
            }
          />
          <Route
            path="member"
            element={
              <RoleGate role="member">
                <MemberDashboard />
              </RoleGate>
            }
          />
          <Route
            path="vendor"
            element={
              <RoleGate role="vendor">
                <VendorDashboard />
              </RoleGate>
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
