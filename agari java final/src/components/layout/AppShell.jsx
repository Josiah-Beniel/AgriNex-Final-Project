
import {
  Link,
  Outlet,
  useRouterState,
  useNavigate,
} from "@tanstack/react-router";

import {
  LayoutDashboard,
  Sparkles,
  Mic,
  AlertTriangle,
  Bell,
  Settings,
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  History,
} from "lucide-react";

import {
  useState,
  useRef,
  useEffect,
} from "react";

import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { motion } from "framer-motion";
import { useAuth } from "@/components/auth/useAuth";
import { useLanguage } from "@/lib/LanguageContext";

const nav = [
  {
    to: "/app",
    labelKey: "dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    to: "/app/twin",
    labelKey: "digitalTwin",
    icon: Sparkles,
  },
  {
    to: "/app/voice",
    labelKey: "voiceAI",
    icon: Mic,
  },
  {
    to: "/app/risk",
    labelKey: "riskAnalytics",
    icon: AlertTriangle,
  },
  {
    to: "/app/crop-history",
    labelKey: "cropHistory",
    icon: History,
  },
  {
    to: "/app/notifications",
    labelKey: "notifications",
    icon: Bell,
  },
  {
    to: "/app/settings",
    labelKey: "settings",
    icon: Settings,
  },
];

export function AppShell() {
  const [open, setOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const profileRef = useRef(null);

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  useEffect(() => {
    const fn = (e) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", fn);

    return () => {
      document.removeEventListener("mousedown", fn);
    };
  }, []);

  const initials = (user?.fullName || "Farmer")
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative min-h-dvh hero-bg">
      <div className="pointer-events-none fixed -top-40 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 aurora-bg opacity-40" />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar transition-transform duration-300 ${
          open
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/60 px-5">
          <Logo />

          {/* Close button */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-xl border border-border hover:bg-accent"
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {nav.map((item) => {
            const active = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);

            const Icon = item.icon;

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon
                  className={`relative h-4 w-4 ${
                    active ? "text-primary" : ""
                  }`}
                />

                <span className="relative">
                  {t(item.labelKey)}
                </span>

                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-xl bg-primary/10 ring-1 ring-primary/30"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div
        className={`min-h-dvh transition-[padding] duration-300 ${
          open ? "md:pl-64" : "md:pl-0"
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border/50 bg-background/70 px-4 backdrop-blur-xl md:px-6">
          
          {/* Sidebar Toggle */}
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className="grid h-9 w-9 place-items-center rounded-xl border border-border hover:bg-accent"
            aria-label={open ? "Close sidebar" : "Open sidebar"}
            title={open ? "Close sidebar" : "Open sidebar"}
          >
            {open ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>

          {/* Right Side */}
          <div className="ml-auto flex items-center gap-2">
            
            {/* Notifications */}
            <Link
              to="/app/notifications"
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-border bg-card/60"
              aria-label={t("notifications")}
            >
              <Bell className="h-4 w-4" />
            </Link>

            {/* Theme */}
            <ThemeToggle />

            {/* Profile */}
            <div
              className="relative"
              ref={profileRef}
            >
              <button
                type="button"
                onClick={() =>
                  setProfileOpen((v) => !v)
                }
                className="flex items-center gap-2"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-sky text-xs font-bold text-primary-foreground">
                  {initials}
                </div>

                <ChevronDown
                  className={`h-4 w-4 transition ${
                    profileOpen
                      ? "rotate-180"
                      : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-3 w-60 overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
                  
                  {/* User Information */}
                  <div className="border-b border-border p-4">
                    <h3 className="font-semibold">
                      {user?.fullName || t("farmer")}
                    </h3>

                    <p className="text-xs text-muted-foreground">
                      {user?.email || ""}
                    </p>
                  </div>

                  {/* Profile */}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate({
                        to: "/app/settings",
                      });
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 hover:bg-accent"
                  >
                    <User className="h-4 w-4" />
                    {t("profile")}
                  </button>

                  {/* Settings */}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate({
                        to: "/app/settings",
                      });
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 hover:bg-accent"
                  >
                    <Settings className="h-4 w-4" />
                    {t("settings")}
                  </button>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate({
                        to: "/login",
                      });
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    {t("logout")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
