import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";
export const Route = createFileRoute("/admin/crop-history")({ component: Page });
function Page() {
  const [rows, setRows] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    apiFetch("/api/v1/crop-history")
      .then((r) => setRows(Array.isArray(r?.data) ? r.data : []))
      .catch((e) => setError(e?.message || "Unable to load crop history."))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-primary">Admin</div>
        <h1 className="font-display text-3xl font-bold">Crop History</h1>
        <p className="mt-2 text-sm text-muted-foreground">Platform-wide crop history.</p>
      </div>
      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border glass">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Farm</th>
                <th className="px-4 py-3 text-left">Crop</th>
                <th className="px-4 py-3 text-left">Season</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id || i} className="border-t border-border/60">
                  <td className="px-4 py-3">{r.userId || "—"}</td>
                  <td className="px-4 py-3">{r.farmId || r.farmName || "—"}</td>
                  <td className="px-4 py-3">{r.crop || "—"}</td>
                  <td className="px-4 py-3">{r.season || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
