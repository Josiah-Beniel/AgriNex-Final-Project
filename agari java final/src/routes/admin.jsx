import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/layout/AdminShell";
import { AdminRoute } from "@/components/auth/RouteGuards";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AdminRoute>
      <AdminShell />
    </AdminRoute>
  );
}