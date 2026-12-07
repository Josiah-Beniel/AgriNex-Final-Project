import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/irrigation")({ component: Page });
function Page() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-primary">Admin</div>
        <h1 className="font-display text-3xl font-bold">Irrigation</h1>
        <p className="mt-2 text-sm text-muted-foreground">Irrigation records and management.</p>
      </div>
      <div className="rounded-2xl glass p-8 text-sm text-muted-foreground">
        This surface is ready for the live Core Service dataset.
      </div>
    </div>
  );
}
