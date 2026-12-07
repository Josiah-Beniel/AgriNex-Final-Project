
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AuthShell } from "@/components/auth/AuthShell";
import { Input, Divider, Social } from "./login";

import {
  User,
  Mail,
  Lock,
  Phone,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [{ title: "Create account · AgriNex AI" }],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();

  // ==========================================
  // FORM STATES
  // ==========================================

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  // ==========================================
  // AUTH SERVICE URL
  // ==========================================

  const authBaseUrl =
    import.meta.env.VITE_AUTH_API_URL ||
    "http://localhost:8081";

  // ==========================================
  // REGISTER
  // ==========================================

  async function handleRegister(event) {
    event.preventDefault();

    // ------------------------------------------
    // VALIDATION
    // ------------------------------------------

    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!phone.trim()) {
      toast.error("Please enter your phone number.");
      return;
    }

    if (!email.trim()) {
      toast.error("Please enter your email.");
      return;
    }

    if (!password) {
      toast.error("Please enter a password.");
      return;
    }

    if (password.length < 8) {
      toast.error(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (!acceptedTerms) {
      toast.error(
        "Please accept the Terms and Privacy Policy."
      );
      return;
    }

    setLoading(true);

    try {
      // ==========================================
      // STEP 1: REGISTER USER
      // ==========================================

      const registerResponse = await fetch(
        `${authBaseUrl}/api/v1/auth/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
          }),
        }
      );

      let registerBody = null;

      try {
        registerBody = await registerResponse.json();
      } catch {
        registerBody = null;
      }

      if (!registerResponse.ok) {
        throw new Error(
          registerBody?.message ||
            registerBody?.data?.message ||
            `Registration failed (${registerResponse.status})`
        );
      }

      if (!registerBody?.success) {
        throw new Error(
          registerBody?.message ||
            "Registration failed."
        );
      }

      // ==========================================
      // STEP 2: AUTOMATICALLY LOGIN
      // ==========================================

      const loginResponse = await fetch(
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

      let loginBody = null;

      try {
        loginBody = await loginResponse.json();
      } catch {
        loginBody = null;
      }

      if (!loginResponse.ok) {
        throw new Error(
          loginBody?.message ||
            loginBody?.data?.message ||
            `Automatic login failed (${loginResponse.status})`
        );
      }

      if (!loginBody?.success || !loginBody?.data) {
        throw new Error(
          loginBody?.message ||
            "Automatic login failed."
        );
      }

      // ==========================================
      // STEP 3: READ AUTH RESPONSE
      // ==========================================

      const auth = loginBody.data;

      const accessToken = auth.accessToken;
      const refreshToken = auth.refreshToken;

      const backendRole = String(
        auth.role || "FARMER"
      ).toUpperCase();

      if (!accessToken) {
        throw new Error(
          "Access token was not returned by the server."
        );
      }

      // ==========================================
      // STEP 4: MAP BACKEND ROLE
      // ==========================================

      const frontendRole =
        backendRole === "FARMER"
          ? "USER"
          : backendRole === "OFFICER" ||
              backendRole === "ADMIN"
            ? "ADMIN"
            : backendRole;

      // ==========================================
      // STEP 5: STORE JWT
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

      localStorage.setItem(
        "agrinex_role",
        frontendRole
      );

      // ==========================================
      // STEP 6: STORE USER
      // ==========================================

      localStorage.setItem(
        "agrinex_user",
        JSON.stringify({
          userId: auth.userId,
          fullName: auth.fullName || fullName.trim(),
          email: auth.email || email.trim(),
          role: frontendRole,
          backendRole,
          emailVerified: auth.emailVerified,
        })
      );

      // ==========================================
      // STEP 7: SEND USER TO FARM DETAILS
      // ==========================================

      toast.success(
        "Account created! Let's set up your farm."
      );

      await navigate({
        to: "/farm-details",
      });

    } catch (error) {
      console.error(
        "Registration error:",
        error
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create account."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start your free first season — no credit card required."
      footer={
        <>
          Already have an account?{" "}

          <Link
            to="/login"
            className="text-primary font-medium"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={handleRegister}
      >

        {/* ============================= */}
        {/* NAME + PHONE */}
        {/* ============================= */}

        <div className="grid gap-3 md:grid-cols-2">

          <Input
            label="Full name"
            icon={User}
            placeholder="R. Karthik"
            value={fullName}
            onChange={(e) =>
              setFullName(e.target.value)
            }
            disabled={loading}
          />

          <Input
            label="Phone"
            icon={Phone}
            placeholder="+91 90000 00000"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value)
            }
            disabled={loading}
          />

        </div>

        {/* ============================= */}
        {/* EMAIL */}
        {/* ============================= */}

        <Input
          label="Email"
          icon={Mail}
          type="email"
          placeholder="you@farm.com"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          disabled={loading}
        />

        {/* ============================= */}
        {/* PASSWORD */}
        {/* ============================= */}

        <Input
          label="Password"
          icon={Lock}
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          disabled={loading}
        />

        {/* ============================= */}
        {/* TERMS */}
        {/* ============================= */}

        <label className="flex items-start gap-2 text-xs text-muted-foreground">

          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) =>
              setAcceptedTerms(e.target.checked)
            }
            disabled={loading}
            className="mt-0.5 accent-[color:var(--color-primary)]"
          />

          <span>
            I agree to the{" "}

            <a
              className="text-primary"
              href="#"
              onClick={(e) =>
                e.preventDefault()
              }
            >
              Terms
            </a>

            {" "}and{" "}

            <a
              className="text-primary"
              href="#"
              onClick={(e) =>
                e.preventDefault()
              }
            >
              Privacy Policy
            </a>.
          </span>

        </label>

        {/* ============================= */}
        {/* CREATE ACCOUNT BUTTON */}
        {/* ============================= */}

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-elegant transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />

              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </button>

        <Divider />

        {/* ============================= */}
        {/* SOCIAL LOGIN */}
        {/* ============================= */}

        <div className="grid grid-cols-2 gap-2">

          <Social label="Google" />

          <Social label="Apple" />

        </div>

      </form>
    </AuthShell>
  );
}
