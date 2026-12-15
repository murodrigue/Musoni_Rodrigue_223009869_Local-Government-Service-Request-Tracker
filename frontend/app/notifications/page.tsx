 
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface Notification {
  notification_id: number;
  request_reference: string | null;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error: authError } = await supabase.auth.getSession();

      if (authError || !data.session) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${apiUrl}/api/notifications/`, {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      });

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const result = await response.json();

      setNotifications(result.notifications || []);
      setUnreadCount(result.unread_count || 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, router]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function markAsRead(notificationId: number) {
    try {
      setUpdatingId(notificationId);
      setError("");

      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${apiUrl}/api/notifications/${notificationId}/read/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Could not mark notification as read.");
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notification_id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString();
  }

  return (
    <main className="min-h-screen bg-[#EEF2EF] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#20603D] p-6 text-white shadow-lg">
          <div>
            <button
              onClick={() => router.push("/dashboard")}
              className="mb-3 text-sm font-semibold text-[#FAD201] hover:underline"
            >
              ← Back to Dashboard
            </button>

            <h1 className="text-3xl font-bold text-white">
              Notifications
            </h1>

            <p className="mt-2 text-white/80">
              Stay updated on your service requests.
            </p>
          </div>

          <div className="rounded-xl border-t-4 border-[#FAD201] bg-[#F8FAF8] px-5 py-3 shadow-sm">
            <p className="text-sm text-[#718078]">Unread notifications</p>
            <p className="text-3xl font-bold text-[#00A1DE]">
              {unreadCount}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border-t-4 border-[#00A1DE] bg-[#F8FAF8] p-8 text-center shadow-sm">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-xl border-t-4 border-[#FAD201] bg-[#F8FAF8] p-10 text-center shadow-sm">
            <div className="mb-3 text-4xl">🔔</div>
            <h2 className="text-xl font-semibold text-[#34443A]">
              No notifications yet
            </h2>
            <p className="mt-2 text-[#718078]">
              Updates about your service requests will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.notification_id}
                className={`rounded-xl border bg-[#F8FAF8] p-5 shadow-sm transition hover:shadow-md ${
                  notification.is_read
                    ? "border-gray-200"
                    : "border-[#00A1DE] bg-[#00A1DE]/5"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex gap-3">
                    <div className="text-2xl">🔔</div>

                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-[#26332B]">
                          Service Request Update
                        </h2>

                        {!notification.is_read && (
                          <span className="rounded-full bg-[#FAD201] px-3 py-1 text-xs font-bold text-[#26332B]">
                            New
                          </span>
                        )}
                      </div>

                      <p className="text-sm leading-6 text-[#4B5B50]">
                        {notification.message}
                      </p>

                      {notification.request_reference && (
                        <p className="mt-2 text-xs font-medium text-[#718078]">
                          Reference: {notification.request_reference}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-[#718078]">
                        {formatDate(notification.created_at)}
                      </p>
                    </div>
                  </div>

                  {!notification.is_read && (
                    <div className="sm:self-center">
                      <button
                        onClick={() =>
                          markAsRead(notification.notification_id)
                        }
                        disabled={
                          updatingId === notification.notification_id
                        }
                        className="rounded-lg bg-[#20603D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#17482D] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingId === notification.notification_id
                          ? "Updating..."
                          : "Mark as Read"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={loadNotifications}
            className="rounded-lg border-2 border-[#20603D] bg-[#F8FAF8] px-5 py-2 text-sm font-semibold text-[#20603D] transition hover:bg-[#20603D] hover:text-white"
          >
            Refresh Notifications
          </button>
        </div>
      </div>
    </main>
  );
}


