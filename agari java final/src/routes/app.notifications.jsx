
import { createFileRoute } from "@tanstack/react-router";
import {
    CloudRain,
    Sparkles,
    AlertTriangle,
    Info,
    Bell,
} from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/app/notifications")({
    head: () => ({
        meta: [{ title: "Notifications · AgriNex AI" }],
    }),
    component: NotificationsPage,
});

const API_BASE =
    import.meta.env.VITE_CORE_API_URL || "http://localhost:8080";

function getToken() {
    return (
        localStorage.getItem("agrinex_access_token") ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token")
    );
}

function getIcon(category) {
    switch (category) {
        case "WEATHER":
            return CloudRain;

        case "AI":
            return Sparkles;

        case "ALERT":
        case "RISK":
            return AlertTriangle;

        case "SYSTEM":
            return Bell;

        default:
            return Info;
    }
}

function getTone(category, tone) {
    if (tone) {
        return tone;
    }

    switch (category) {
        case "WEATHER":
            return "sky";

        case "AI":
            return "primary";

        case "ALERT":
        case "RISK":
            return "danger";

        case "SYSTEM":
            return "sky";

        default:
            return "amber";
    }
}

function formatTime(createdAt) {
    if (!createdAt) {
        return "";
    }

    const date = new Date(createdAt);
    const now = new Date();

    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);

    if (diffMinutes < 1) {
        return "now";
    }

    if (diffMinutes < 60) {
        return `${diffMinutes}m`;
    }

    const diffHours = Math.floor(diffMinutes / 60);

    if (diffHours < 24) {
        return `${diffHours}h`;
    }

    const diffDays = Math.floor(diffHours / 24);

    if (diffDays === 1) {
        return "Yesterday";
    }

    if (diffDays < 7) {
        return `${diffDays}d`;
    }

    return date.toLocaleDateString();
}

function groupNotifications(notifications) {
    const now = new Date();

    const today = [];
    const earlier = [];

    notifications.forEach((notification) => {
        const date = new Date(notification.createdAt);

        const sameDay =
            date.getDate() === now.getDate() &&
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear();

        if (sameDay) {
            today.push(notification);
        } else {
            earlier.push(notification);
        }
    });

    const groups = [];

    if (today.length > 0) {
        groups.push({
            label: "Today",
            items: today,
        });
    }

    if (earlier.length > 0) {
        groups.push({
            label: "Earlier",
            items: earlier,
        });
    }

    return groups;
}

function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [markingAll, setMarkingAll] = useState(false);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const token = getToken();

            if (!token) {
                throw new Error("No authentication token found.");
            }

            const response = await fetch(
                `${API_BASE}/api/v1/notifications`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `Notification API failed with status ${response.status}: ${errorText}`
                );
            }

            const body = await response.json();

            console.log("NOTIFICATIONS RESPONSE:", body);

            const items = body.data || [];

            setNotifications(items);
        } catch (err) {
            console.error("Notification fetch error:", err);
            setError("Unable to load notifications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            const token = getToken();

            if (!token) {
                return;
            }

            const response = await fetch(
                `${API_BASE}/api/v1/notifications/${id}/read`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error(
                    `Failed to mark notification ${id} as read`
                );
            }

            setNotifications((items) =>
                items.map((item) =>
                    item.id === id
                        ? {
                              ...item,
                              isRead: true,
                          }
                        : item
                )
            );
        } catch (err) {
            console.error("Mark notification read error:", err);
        }
    };

    const markAllAsRead = async () => {
        try {
            setMarkingAll(true);

            const token = getToken();

            if (!token) {
                throw new Error("No authentication token found.");
            }

            const response = await fetch(
                `${API_BASE}/api/v1/notifications/read-all`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `Failed to mark all notifications as read: ${errorText}`
                );
            }

            setNotifications((items) =>
                items.map((item) => ({
                    ...item,
                    isRead: true,
                }))
            );
        } catch (err) {
            console.error("Mark all notifications error:", err);
        } finally {
            setMarkingAll(false);
        }
    };

    const groups = groupNotifications(notifications);

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    if (loading) {
        return (
            <div className="mx-auto max-w-3xl space-y-6">
                <header>
                    <div className="text-xs uppercase tracking-[0.2em] text-primary">
                        Notifications
                    </div>

                    <h1 className="font-display text-3xl font-bold md:text-4xl">
                        Inbox
                    </h1>
                </header>

                <div className="rounded-2xl glass p-8 text-center text-sm text-muted-foreground">
                    Loading notifications...
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <header className="flex items-end justify-between gap-4">
                <div>
                    <div className="text-xs uppercase tracking-[0.2em] text-primary">
                        Notifications
                    </div>

                    <h1 className="font-display text-3xl font-bold md:text-4xl">
                        Inbox
                    </h1>

                    {unreadCount > 0 && (
                        <p className="mt-1 text-sm text-muted-foreground">
                            {unreadCount} unread notification
                            {unreadCount !== 1 ? "s" : ""}
                        </p>
                    )}
                </div>

                {notifications.length > 0 && (
                    <button
                        onClick={markAllAsRead}
                        disabled={markingAll || unreadCount === 0}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {markingAll
                            ? "Marking..."
                            : "Mark all as read"}
                    </button>
                )}
            </header>

            {error && (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                    {error}

                    <button
                        onClick={fetchNotifications}
                        className="ml-2 font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {!error && notifications.length === 0 && (
                <div className="rounded-2xl glass p-10 text-center">
                    <Bell className="mx-auto h-10 w-10 text-muted-foreground" />

                    <h2 className="mt-3 font-display text-lg font-semibold">
                        No notifications
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        You're all caught up.
                    </p>
                </div>
            )}

            <div className="space-y-6">
                {groups.map((group) => (
                    <section key={group.label}>
                        <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
                            {group.label}
                        </div>

                        <ul className="space-y-2">
                            {group.items.map((notification) => {
                                const Icon = getIcon(
                                    notification.category
                                );

                                const tone = getTone(
                                    notification.category,
                                    notification.tone
                                );

                                return (
                                    <li
                                        key={notification.id}
                                        onClick={() => {
                                            if (!notification.isRead) {
                                                markAsRead(
                                                    notification.id
                                                );
                                            }
                                        }}
                                        className={`flex cursor-pointer gap-3 rounded-2xl glass p-4 transition-colors hover:bg-accent/40 ${
                                            !notification.isRead
                                                ? "ring-1 ring-primary/20"
                                                : ""
                                        }`}
                                    >
                                        <div
                                            className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-${tone}/15 text-${tone}`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <div className="font-semibold">
                                                    {notification.title}
                                                </div>

                                                {!notification.isRead && (
                                                    <span className="h-2 w-2 rounded-full bg-primary" />
                                                )}

                                                <span className="ml-auto text-xs text-muted-foreground">
                                                    {formatTime(
                                                        notification.createdAt
                                                    )}
                                                </span>
                                            </div>

                                            <p className="mt-0.5 text-sm text-muted-foreground">
                                                {notification.message}
                                            </p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}

