import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/AuthShell";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "Sign in · AgriNex AI" }],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const authBaseUrl =
    import.meta.env.VITE_AUTH_API_URL || "http://localhost:8081";

  const coreBaseUrl =
    import.meta.env.VITE_CORE_API_URL || "http://localhost:8080";

  // ==========================================
  // CHECK WHETHER USER HAS A FARM
  // ==========================================
  async function checkUserFarm(token) {
    try {
      const response = await fetch(
        `${coreBaseUrl}/api/v1/farms/primary`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      // No farm exists
      if (response.status === 404) {
        return null;
      }

      let body = null;

      try {
        body = await response.json();
      } catch {
        body = null;
      }

      if (!response.ok) {
        throw new Error(
          body?.message || "Failed to check farm details."
        );
      }

      if (!body?.success) {
        throw new Error(
          body?.message || "Failed to check farm details."
        );
      }

      return body.data;
    } catch (error) {
      console.error("Farm check error:", error);
      throw error;
    }
  }

  // ==========================================
  // LOGIN
  // ==========================================
  async function handleLogin(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // ==========================================
      // LOGIN REQUEST
      // ==========================================
      const response = await fetch(
        `${authBaseUrl}/api/v1/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      let body = null;

      try {
        body = await response.json();
      } catch {
        body = null;
      }

      if (!response.ok) {
        throw new Error(
          body?.message ||
            body?.data?.message ||
            `Login failed (${response.status})`
        );
      }

      if (!body?.success || !body?.data) {
        throw new Error(
          body?.message ||
            "Invalid login response from auth service."
        );
      }

      // ==========================================
      // GET AUTH DATA
      // ==========================================
      const auth = body.data;

      const accessToken = auth.accessToken;
      const refreshToken = auth.refreshToken;

      const backendRole = String(
        auth.role || ""
      ).toUpperCase();

      if (!accessToken) {
        throw new Error(
          "Access token was not returned by the server."
        );
      }

      // ==========================================
      // ROLE MAPPING
      // ==========================================
      const frontendRole =
        backendRole === "FARMER"
          ? "USER"
          : backendRole === "OFFICER" ||
              backendRole === "ADMIN"
            ? "ADMIN"
            : backendRole;

      // ==========================================
      // SAVE ACCESS TOKEN
      // IMPORTANT:
      // Use this SAME key everywhere in your project
      // ==========================================
      localStorage.setItem(
        "agrinex_access_token",
        accessToken
      );

      if (refreshToken) {
        localStorage.setItem(
          "agrinex_refresh_token",
          refreshToken
        );
      }

      // ==========================================
      // SAVE ROLE
      // ==========================================
      localStorage.setItem(
        "agrinex_role",
        frontendRole
      );

      // ==========================================
      // SAVE USER DETAILS
      // ==========================================
      localStorage.setItem(
        "agrinex_user",
        JSON.stringify({
          userId: auth.userId,
          fullName: auth.fullName,
          email: auth.email,
          role: frontendRole,
          backendRole: backendRole,
          emailVerified: auth.emailVerified,
        })
      );

      toast.success("Login successful.");

      // ==========================================
      // ADMIN / OFFICER
      // ==========================================
      if (frontendRole === "ADMIN") {
        await navigate({
          to: "/admin",
        });

        return;
      }

      // ==========================================
      // FARMER
      // CHECK WHETHER FARM EXISTS
      // ==========================================
      const farm = await checkUserFarm(accessToken);

      // ==========================================
      // FARM EXISTS → DASHBOARD
      // ==========================================
      if (farm) {
        await navigate({
          to: "/app",
        });

        return;
      }

      // ==========================================
      // NO FARM → FARM ONBOARDING
      // ==========================================
      await navigate({
        to: "/farm-onboarding",
      });

    } catch (error) {
      console.error("Login error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // UI
  // ==========================================
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue to your AI farm twin."
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-primary font-medium"
          >
            Create one
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={handleLogin}
      >
        <Input
          label="Email"
          icon={Mail}
          type="email"
          placeholder="you@farm.com"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          autoComplete="email"
          disabled={loading}
        />

        <Input
          label="Password"
          icon={Lock}
          type={show ? "text" : "password"}
          placeholder="••••••••"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          autoComplete="current-password"
          disabled={loading}
          trailing={
            <button
              type="button"
              onClick={() =>
                setShow((value) => !value)
              }
              className="text-muted-foreground"
              aria-label="Toggle password visibility"
              disabled={loading}
            >
              {show ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          }
        />

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted-foreground">
            <input
              type="checkbox"
              className="accent-[color:var(--color-primary)]"
              disabled={loading}
            />

            Remember me
          </label>

          <Link
            to="/forgot-password"
            className="text-primary"
          >
            Forgot?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-elegant transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign in"
          )}
        </button>

        <Divider />

        <div className="grid grid-cols-2 gap-2">
          <Social label="Google" />
          <Social label="Apple" />
        </div>
      </form>
    </AuthShell>
  );
}

// ==========================================
// INPUT COMPONENT
// ==========================================
export function Input({
  label,
  icon: Icon,
  trailing,
  ...props
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">
        {label}
      </span>

      <div className="relative mt-1">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        )}

        <input
          {...props}
          className={`h-11 w-full rounded-xl border border-border bg-card/60 ${
            Icon ? "pl-9" : "pl-3"
          } pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/40`}
        />

        {trailing && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>
    </label>
  );
}

// ==========================================
// DIVIDER
// ==========================================
export function Divider() {
  return (
    <div className="relative my-2">
      <div className="border-t border-border" />

      <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
        or continue with
      </span>
    </div>
  );
}

// ==========================================
// SOCIAL BUTTON
// ==========================================
export function Social({ label }) {
  return (
    <button
      type="button"
      className="h-10 rounded-xl border border-border bg-card/40 text-sm font-medium hover:bg-accent"
    >
      {label}
    </button>
  );
}