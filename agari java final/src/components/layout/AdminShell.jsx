
import { Link, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  LandPlot,
  BarChart3,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { useAuth } from "@/components/auth/useAuth";

const nav = [
  {
    to: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    to: "/admin/users",
    label: "Users",
    icon: Users,
  },
  {
    to: "/admin/farms",
    label: "Land & Farms",
    icon: LandPlot,
  },
  {
    to: "/admin/analytics",
    label: "Analytics",
    icon: BarChart3,
  },
];

export function AdminShell() {
  const [open, setOpen] = useState(true);

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-dvh hero-bg">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/60 px-5">
          <Logo />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {nav.map((item) => {
            const Icon = item.icon;

            const active = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                  active
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-primary" : ""
                  }`}
                />

                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Sign Out */}
        <div className="border-t border-border/60 p-3">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate({ to: "/login" });
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div
        className={`min-h-dvh transition-[padding] duration-300 ${
          open ? "md:pl-64" : "md:pl-0"
        }`}
      >
        {/* Top Header */}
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

          {/* Admin Information */}
          <div>
            <div className="font-semibold">
              Admin Console
            </div>

            <div className="text-xs text-muted-foreground">
              {user?.fullName ||
                user?.email ||
                "Administrator"}
            </div>
          </div>

          {/* Admin Badge */}
          <div className="ml-auto rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            ADMIN
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}