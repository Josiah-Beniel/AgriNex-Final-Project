
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Loader2,
  RefreshCw,
  Plus,
  X,
  UserPlus,
  UserCheck,
  UserX,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/admin/users")({
  component: Page,
});

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  role: "FARMER",
  preferredLanguage: "en",
};

const roles = ["FARMER", "OFFICER", "ADMIN"];

function Page() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [creating, setCreating] = useState(false);

  const [updatingId, setUpdatingId] = useState(null);
  const [updatingRoleId, setUpdatingRoleId] = useState(null);

  const load = () => {
    setLoading(true);
    setError("");

    apiFetch("/api/v1/admin/users", {}, "admin")
      .then((r) => {
        setRows(
          Array.isArray(r?.data)
            ? r.data
            : Array.isArray(r)
              ? r
              : []
        );
      })
      .catch((e) => {
        setError(e?.message || "Unable to load users.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();

    setError("");

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setCreating(true);

    try {
      await apiFetch(
        "/api/v1/admin/users",
        {
          method: "POST",
          body: JSON.stringify(form),
        },
        "admin"
      );

      setForm(initialForm);
      setShowAddForm(false);

      load();
    } catch (e) {
      setError(e?.message || "Unable to create user.");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const isActive = user.status === "ACTIVE";

    setUpdatingId(user.id);
    setError("");

    try {
      await apiFetch(
        `/api/v1/admin/users/${user.id}/${
          isActive ? "disable" : "enable"
        }`,
        {
          method: "PATCH",
        },
        "admin"
      );

      load();
    } catch (e) {
      setError(
        e?.message ||
          `Unable to ${isActive ? "disable" : "enable"} user.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRoleChange = async (user, newRole) => {
    if (!newRole || newRole === user.role) {
      return;
    }

    setUpdatingRoleId(user.id);
    setError("");

    try {
      await apiFetch(
        `/api/v1/admin/users/${user.id}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({
            role: newRole,
          }),
        },
        "admin"
      );

      load();
    } catch (e) {
      setError(e?.message || "Unable to update user role.");
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const closeForm = () => {
    if (creating) {
      return;
    }

    setShowAddForm(false);
    setForm(initialForm);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-primary">
            Admin
          </div>

          <h1 className="font-display text-3xl font-bold">
            User Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Create, manage roles, and enable or disable platform users.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="grid h-10 w-10 place-items-center rounded-xl border border-border transition-colors hover:bg-accent disabled:opacity-50"
            title="Refresh users"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setError("");
              setShowAddForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            Add User
          </button>
        </div>
      </header>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {showAddForm && (
        <div className="rounded-2xl border border-border glass p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Add New User
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Create a new platform account.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              disabled={creating}
              className="grid h-9 w-9 place-items-center rounded-xl border border-border hover:bg-accent disabled:opacity-50"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={handleCreateUser}
            className="grid gap-4 md:grid-cols-2"
          >
            <div>
              <label
                htmlFor="fullName"
                className="mb-1.5 block text-sm font-medium"
              >
                Full Name
              </label>

              <input
                id="fullName"
                name="fullName"
                value={form.fullName}
                onChange={handleFormChange}
                required
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                placeholder="Enter full name"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleFormChange}
                required
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                placeholder="Enter email"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 block text-sm font-medium"
              >
                Phone
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleFormChange}
                required
                minLength={6}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                placeholder="Minimum 6 characters"
              />
            </div>

            <div>
              <label
                htmlFor="role"
                className="mb-1.5 block text-sm font-medium"
              >
                Role
              </label>

              <select
                id="role"
                name="role"
                value={form.role}
                onChange={handleFormChange}
                required
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
              >
                <option value="FARMER">FARMER</option>
                <option value="OFFICER">OFFICER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="preferredLanguage"
                className="mb-1.5 block text-sm font-medium"
              >
                Preferred Language
              </label>

              <select
                id="preferredLanguage"
                name="preferredLanguage"
                value={form.preferredLanguage}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
              >
                <option value="en">English</option>
                <option value="ta">தமிழ்</option>
                <option value="hi">हिंदी</option>
                <option value="te">తెలుగు</option>
                <option value="ml">മലയാളം</option>
                <option value="kn">ಕನ್ನಡ</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 md:col-span-2">
              <button
                type="button"
                onClick={closeForm}
                disabled={creating}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Create User
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading users...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border glass">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Phone</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((user, index) => {
                  const isActive = user.status === "ACTIVE";
                  const updatingStatus = updatingId === user.id;
                  const updatingRole = updatingRoleId === user.id;

                  return (
                    <tr
                      key={user.id || index}
                      className="border-t border-border/60"
                    >
                      <td className="px-4 py-3">
                        {user.fullName || "—"}
                      </td>

                      <td className="px-4 py-3">
                        {user.email || "—"}
                      </td>

                      <td className="px-4 py-3">
                        {user.phone || "—"}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <select
                            value={user.role || "FARMER"}
                            onChange={(event) =>
                              handleRoleChange(
                                user,
                                event.target.value
                              )
                            }
                            disabled={updatingRole}
                            className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium outline-none focus:border-primary disabled:opacity-50"
                            aria-label={`Change role for ${
                              user.fullName || user.email
                            }`}
                          >
                            {roles.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>

                          {updatingRole && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            isActive
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {user.status || "UNKNOWN"}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleStatus(user)
                          }
                          disabled={
                            updatingStatus || updatingRole
                          }
                          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors disabled:opacity-50 ${
                            isActive
                              ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                              : "border-green-500/30 text-green-400 hover:bg-green-500/10"
                          }`}
                        >
                          {updatingStatus ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isActive ? (
                            <UserX className="h-3.5 w-3.5" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )}

                          {updatingStatus
                            ? "Updating..."
                            : isActive
                              ? "Disable"
                              : "Enable"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!rows.length && (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No records returned.
            </div>
          )}
        </div>
      )}
    </div>
  );
}