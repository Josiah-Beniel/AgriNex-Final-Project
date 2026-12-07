import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/components/auth/useAuth";

function GuardLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center hero-bg">
      <div className="glass rounded-2xl px-6 py-5 text-sm text-muted-foreground">
        Loading AgriNex…
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      navigate({
        to: "/login",
        replace: true,
      });
    }
  }, [loading, isAuthenticated, navigate]);

  if (loading) {
    return <GuardLoader />;
  }

  if (!isAuthenticated) {
    return <GuardLoader />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const { loading, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const storedRole =
    typeof window !== "undefined"
      ? localStorage.getItem("agrinex_role")
      : null;

  const effectiveRole = role || storedRole;

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      navigate({
        to: "/login",
        replace: true,
      });
      return;
    }

    if (effectiveRole !== "ADMIN") {
      navigate({
        to: "/app",
        replace: true,
      });
    }
  }, [
    loading,
    isAuthenticated,
    effectiveRole,
    navigate,
  ]);

  if (loading) {
    return <GuardLoader />;
  }

  if (!isAuthenticated) {
    return <GuardLoader />;
  }

  if (effectiveRole !== "ADMIN") {
    return <GuardLoader />;
  }

  return children;
}

export function AuthRedirect() {
  const { loading, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      navigate({
        to: "/login",
        replace: true,
      });
      return;
    }

    navigate({
      to: role === "ADMIN" ? "/admin" : "/app",
      replace: true,
    });
  }, [loading, isAuthenticated, role, navigate]);

  return <GuardLoader />;
}