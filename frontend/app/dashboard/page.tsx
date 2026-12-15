"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";

type ServiceRequest = {
  request_id: number;
  reference: string;
  title: string;
  service_name: string;
  status: string;
  due_date: string;
  created_at: string;
  updated_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");

  useEffect(() => {
    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        setSession(null);
      } else {
        setSession(data.session);
      }

      setCheckingAuth(false);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (checkingAuth) return;

    if (!session) {
      setRequests([]);
      setRequestsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadRequests() {
      setRequestsLoading(true);
      setRequestsError("");

      try {
        const response = await fetch(
          "http://127.0.0.1:8001/api/requests/mine/",
          {
            headers: {
              Authorization: `Bearer ${session!.access_token}`,
            },
          }
        );

        if (response.status === 401) {
          throw new Error("Your session has expired. Please log in again.");
        }

        if (!response.ok) {
          throw new Error("Unable to load your requests. Please try again.");
        }

        const data = await response.json();
        const results = Array.isArray(data) ? data : data.results || [];

        if (!cancelled) {
          setRequests(results);
        }
      } catch (err) {
        if (!cancelled) {
          setRequestsError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setRequestsLoading(false);
        }
      }
    }

    loadRequests();

    return () => {
      cancelled = true;
    };
  }, [session, checkingAuth]);

  async function handleLogout() {
    setSigningOut(true);

    const { error } = await supabase.auth.signOut();

    if (!error) {
      router.push("/login");
    } else {
      setSigningOut(false);
    }
  }

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#EAF5FA]">
        <div className="rounded-2xl border-t-4 border-[#FAD201] bg-white px-10 py-8 text-center shadow-xl">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#00A1DE]/20 border-t-[#20603D]" />
          <p className="font-bold text-[#173042]">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#00A1DE] px-4">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border-t-8 border-[#FAD201] bg-white p-8 text-center shadow-2xl">
          <div className="mb-4 text-5xl">🔐</div>
          <h1 className="text-2xl font-black text-[#173042]">
            Login required
          </h1>
          <p className="mt-3 text-slate-600">
            Please log in to access your citizen dashboard.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-6 py-3 font-black text-white hover:bg-[#0089BD]"
          >
            Go to login
          </Link>
        </div>
      </main>
    );
  }

  const fullName =
    session.user.user_metadata?.full_name ||
    session.user.email?.split("@")[0] ||
    "Citizen";

  const firstName = fullName.split(" ")[0];

  const requestStatistics = {
    total: requests.length,
    pending: requests.filter((request) => request.status === "pending").length,
    inProgress: requests.filter(
      (request) =>
        request.status === "in_progress" || request.status === "under_review"
    ).length,
    completed: requests.filter((request) => request.status === "completed").length,
  };

  const statistics = [
    {
      title: "Total Requests",
      value: requestStatistics.total,
      icon: "📋",
      accent: "border-t-[#00A1DE]",
      iconBg: "bg-[#00A1DE]/15",
      iconText: "text-[#007EAD]",
    },
    {
      title: "Pending",
      value: requestStatistics.pending,
      icon: "⏳",
      accent: "border-t-[#FAD201]",
      iconBg: "bg-[#FAD201]/25",
      iconText: "text-[#765E00]",
    },
    {
      title: "In Progress",
      value: requestStatistics.inProgress,
      icon: "⚙️",
      accent: "border-t-[#00A1DE]",
      iconBg: "bg-[#00A1DE]/15",
      iconText: "text-[#007EAD]",
    },
    {
      title: "Completed",
      value: requestStatistics.completed,
      icon: "✓",
      accent: "border-t-[#20603D]",
      iconBg: "bg-[#20603D]/15",
      iconText: "text-[#20603D]",
    },
  ];

  return (
    <main className="min-h-screen bg-[#EAF5FA]">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col bg-[#00A1DE] text-white md:flex">
          <div className="h-2 bg-[#FAD201]" />

          <div className="border-b border-white/20 px-6 py-7">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#FAD201] bg-[#20603D] text-2xl shadow-lg">
                🏛️
              </span>
              <div>
                <p className="text-sm font-black tracking-wide">
                  LOCAL GOVERNMENT
                </p>
                <p className="text-sm font-black tracking-widest text-[#FAD201]">
                  SERVICE TRACKER
                </p>
              </div>
            </Link>
          </div>

          <div className="px-5 py-7">
            <p className="mb-4 text-xs font-black uppercase tracking-[0.2em] text-white/70">
              Citizen menu
            </p>

            <div className="rounded-xl border-l-4 border-[#FAD201] bg-[#20603D] px-4 py-3 font-bold shadow-lg">
              <span className="mr-3">▦</span>
              Dashboard
            </div>

            <div className="mt-4 space-y-2 text-sm font-semibold text-white/90">
              <Link href="/my-requests" className="block rounded-xl px-4 py-3 hover:bg-white/15">
                <span className="mr-3">📋</span>
                My Requests
              </Link>
              <Link href="/submit-request" className="block rounded-xl px-4 py-3 hover:bg-white/15">
                <span className="mr-3">➕</span>
                Submit Request
              </Link>
              <Link href="/track" className="block rounded-xl px-4 py-3 hover:bg-white/15">
                <span className="mr-3">🔎</span>
                Track Request
              </Link>
              <Link href="/notifications" className="rounded-xl px-4 py-3 text-white/80 transition hover:bg-white/10 hover:text-white">
                <span className="mr-3">🔔</span>
                Notifications
              </Link>
              <Link href="/profile" className="block rounded-xl px-4 py-3 text-white/90 transition hover:bg-white/15 hover:text-white">
                <span className="mr-3">👤</span>
                My Profile
              </Link>
            </div>
          </div>

          <div className="mt-auto border-t border-white/20 p-5">
            <button
              onClick={handleLogout}
              disabled={signingOut}
              className="w-full rounded-xl border border-white/30 px-4 py-3 text-left text-sm font-bold text-white hover:bg-[#20603D] disabled:opacity-50"
            >
              {signingOut ? "Signing out..." : "↪  Log out"}
            </button>
            <div className="mt-5 flex h-2 overflow-hidden rounded-full">
              <div className="w-1/3 bg-[#20603D]" />
              <div className="w-1/3 bg-[#FAD201]" />
              <div className="w-1/3 bg-white" />
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b-4 border-[#FAD201] bg-white px-5 py-5 shadow-sm md:px-9">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#20603D]">
                Citizen portal
              </p>
              <h1 className="mt-1 text-xl font-black text-[#173042] md:text-2xl">
                My Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-black text-[#173042]">
                  {fullName}
                </p>
                <p className="text-xs font-semibold text-[#20603D]">
                  Citizen account
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FAD201] bg-[#20603D] font-black text-white shadow-md">
                {firstName.charAt(0).toUpperCase()}
              </div>

              <button
                onClick={handleLogout}
                disabled={signingOut}
                className="rounded-lg bg-[#20603D] px-3 py-2 text-sm font-bold text-white hover:bg-[#17482D] disabled:opacity-50 md:hidden"
              >
                {signingOut ? "..." : "Log out"}
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 md:px-9">
            <section className="relative overflow-hidden rounded-3xl border-b-8 border-[#FAD201] bg-[#00A1DE] p-7 text-white shadow-xl md:p-10">
              <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
              <div className="absolute bottom-0 right-20 h-3 w-32 rounded-full bg-[#20603D]" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#20603D] px-4 py-2 text-xs font-black tracking-wider text-white">
                  <span>🇷🇼</span>
                  LOCAL GOVERNMENT SERVICE TRACKER
                </div>

                <h2 className="mt-5 text-3xl font-black md:text-4xl">
                  Welcome, <span className="text-[#FAD201]">{firstName}!</span>
                </h2>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-7 text-white/95 md:text-base">
                  Manage your service requests, follow their progress and stay
                  informed about services in your community.
                </p>

                <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#FAD201] bg-[#20603D] px-4 py-3 text-sm font-bold text-white shadow-lg">
                  <span>✓</span>
                  Your citizen account is connected
                </div>
              </div>
            </section>

            <section>
              <div className="mb-5">
                <h2 className="text-xl font-black text-[#173042]">
                  Request overview
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Track your submitted service requests and monitor their progress.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((item) => (
                  <div
                    key={item.title}
                    className={`rounded-2xl border border-slate-200 border-t-4 ${item.accent} bg-white p-5 shadow-md transition hover:-translate-y-1 hover:shadow-lg`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-[#173042]">
                        {item.title}
                      </p>
                      <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${item.iconBg} ${item.iconText}`}>
                        {item.icon}
                      </span>
                    </div>
                    <p className="mt-5 text-3xl font-black text-[#173042]">
                      {requestsLoading ? "..." : requestsError ? "—" : item.value}
                    </p>
                    <p className="mt-2 text-xs font-medium text-slate-500">
                      {requestsLoading ? "Loading requests..." : requestsError ? "Unable to load data" : "Based on your submitted requests"}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#00A1DE] bg-white p-6 shadow-md lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-black text-[#173042]">
                    My Recent Requests
                  </h2>
                  <span className="rounded-full bg-[#EAF5FA] px-3 py-1 text-xs font-bold text-[#007EAD]">
                    {requestsLoading ? "Loading..." : requestsError ? "Unavailable" : `${requests.length} request(s)`}
                  </span>
                </div>

                {requestsLoading ? (
                  <div className="mt-6 rounded-2xl bg-[#F2FAFD] px-5 py-12 text-center">
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#00A1DE]/20 border-t-[#20603D]" />
                    <p className="mt-4 text-sm font-semibold text-slate-600">
                      Loading your requests...
                    </p>
                  </div>
                ) : requestsError ? (
                  <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-8 text-center">
                    <p className="font-bold text-red-700">
                      Unable to load your requests
                    </p>
                    <p className="mt-2 text-sm text-red-600">{requestsError}</p>
                    <Link href="/my-requests" className="mt-4 inline-block font-bold text-[#007EAD] hover:underline">
                      Open My Requests
                    </Link>
                  </div>
                ) : requests.length === 0 ? (
                  <div className="mt-6 rounded-2xl border-2 border-dashed border-[#00A1DE]/40 bg-[#F2FAFD] px-5 py-12 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00A1DE]/15 text-4xl">
                      📂
                    </div>
                    <h3 className="mt-4 font-black text-[#173042]">
                      No requests yet
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                      You have not submitted any service requests. Start by submitting your first request.
                    </p>
                    <Link href="/submit-request" className="mt-6 inline-flex rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-5 py-3 text-sm font-black text-white hover:bg-[#0089BD]">
                      Submit a Request
                    </Link>
                  </div>
                ) : (
                  <div className="mt-6 space-y-3">
                    {requests.slice(0, 5).map((request) => {
                      const statusLabel = request.status.replace(/_/g, " ");
                      const statusClass =
                        request.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : request.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : request.status === "in_progress"
                              ? "bg-blue-100 text-blue-800"
                              : request.status === "under_review"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-slate-100 text-slate-700";

                      return (
                        <Link
                          key={request.request_id}
                          href={`/my-requests/${request.request_id}`}
                          className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#00A1DE] hover:bg-[#F2FAFD]"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-[#007EAD]">
                                {request.reference}
                              </p>
                              <h3 className="mt-1 font-black text-[#173042]">
                                {request.title}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">
                                {request.service_name}
                              </p>
                            </div>
                            <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass}`}>
                              {statusLabel}
                            </span>
                          </div>
                          <p className="mt-3 text-xs text-slate-500">
                            Submitted: {new Date(request.created_at).toLocaleDateString()}
                          </p>
                        </Link>
                      );
                    })}
                    <Link href="/my-requests" className="inline-block pt-2 text-sm font-black text-[#007EAD] hover:underline">
                      View all my requests →
                    </Link>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#20603D] bg-white p-6 shadow-md">
                <h2 className="text-lg font-black text-[#173042]">
                  Quick Information
                </h2>

                <div className="mt-5 space-y-5">
                  <div className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#20603D]/10 text-xl">
                      🔐
                    </span>
                    <div>
                      <p className="text-sm font-black text-[#173042]">
                        Account security
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        Your account is managed through secure authentication.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00A1DE]/10 text-xl">
                      📧
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-[#173042]">
                        Email account
                      </p>
                      <p className="mt-1 break-all text-xs text-slate-600">
                        {session.user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAD201]/30 text-xl">
                      🇷🇼
                    </span>
                    <div>
                      <p className="text-sm font-black text-[#173042]">
                        Serving Rwanda
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        Helping citizens communicate with local government.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
              <div className="h-2 flex">
                <div className="w-1/3 bg-[#20603D]" />
                <div className="w-1/3 bg-[#FAD201]" />
                <div className="w-1/3 bg-[#00A1DE]" />
              </div>
              <div className="flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center">
                <div>
                  <h2 className="text-lg font-black text-[#173042]">
                    Need assistance?
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Use the Local Government Service Tracker to communicate
                    your service concerns.
                  </p>
                </div>
                <Link
                  href="/"
                  className="inline-flex justify-center rounded-xl border-2 border-[#00A1DE] px-5 py-3 text-sm font-black text-[#007EAD] hover:bg-[#00A1DE] hover:text-white"
                >
                  Back to Home
                </Link>
              </div>
            </section>

            <footer className="pb-4 text-center text-xs font-medium text-slate-500">
              © 2026 Local Government Service Tracker. Serving communities across Rwanda.
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}












