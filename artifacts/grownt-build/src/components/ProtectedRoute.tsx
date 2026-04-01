import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import LoadingScreen from "@/components/LoadingScreen";
import Welcome from "@/pages/Welcome";

const SYSTEM_ROLES = ["OBRAS_ADMIN", "OBRAS_USUARIO"];

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: string[];
}

export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { loading, authenticated, roles: userRoles } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!authenticated) {
    return <LoadingScreen />;
  }

  const hasAnySystemRole = userRoles.some((r) => SYSTEM_ROLES.includes(r));
  if (!hasAnySystemRole) {
    return <Welcome />;
  }

  if (roles && roles.length > 0) {
    const hasRequired = roles.some((r) => userRoles.includes(r));
    if (!hasRequired) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
}
