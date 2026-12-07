
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Users,
  LandPlot,
  BarChart3,
} from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: Page,
});

const cards = [
  ["Users", "Manage platform users", "/admin/users", Users],
  ["Land & Farms", "Review farm records", "/admin/farms", LandPlot],
  ["Analytics", "System-wide insights", "/admin/analytics", BarChart3],
];

function Page() {
  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.2em] text-primary">
          Administration
        </div>

        <h1 className="font-display text-3xl font-bold">
          Command Center
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Manage users, farm records and analytics from one place.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map(([t, d, to, Icon]) => (
          <Link
            key={t}
            to={to}
            className="rounded-2xl glass p-5 transition-transform hover:-translate-y-0.5"
          >
            <Icon className="h-5 w-5 text-primary" />

            <div className="mt-4 font-semibold">
              {t}
            </div>

            <div className="mt-1 text-sm text-muted-foreground">
              {d}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
