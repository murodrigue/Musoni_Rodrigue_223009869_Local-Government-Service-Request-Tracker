"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type ServiceRequest = {
  request_id: number;
  reference: string;
  title: string;
  service_name: string;
  citizen_name: string;
  status: string;
  sla_working_days: number;
  due_date: string;
  created_at: string;
};

type ApiResponse = {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: ServiceRequest[];
};

const API_URL = "http://127.0.0.1:8001/api/clerk/requests/";

export default function ClerkDashboardPage() {
  const router = useRouter();

  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [fullName, setFullName] = useState("Clerk");

  const loadRequests = useCallback(async (pageNumber: number) => {
    setLoading(true);
    setError("");
    setAccessDenied(false);

    try {
      const { data: { session }, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !session) {
        router.push("/login");
        return;
      }

      setFullName(
        session.user.user_metadata?.full_name ||
        session.user.email?.split("@")[0] ||
        "Clerk"
      );

      const response = await fetch(
        `${API_URL}?page=${pageNumber}`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (response.status === 401) {
        throw new Error("Your session has expired. Please log in again.");
      }

      if (response.status === 403) {
        setAccessDenied(true);
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load requests. Please try again.");
      }

      const data: ApiResponse | ServiceRequest[] = await response.json();

      if (Array.isArray(data)) {
        setRequests(data);
        setTotalCount(data.length);
        setHasNext(false);
        setHasPrevious(false);
      } else {
        setRequests(data.results || []);
        setTotalCount(data.count || 0);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadRequests(page);
  }, [page, loadRequests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        request.reference.toLowerCase().includes(searchText) ||
        request.title.toLowerCase().includes(searchText) ||
        request.citizen_name.toLowerCase().includes(searchText) ||
        request.service_name.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || request.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  function formatStatus(status: string) {
    return status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
  }

  function statusStyle(status: string) {
    switch (status) {
      case "completed":
        return "bg-[#20603D] text-white";
      case "in_progress":
        return "bg-[#00A1DE] text-white";
      case "under_review":
        return "bg-[#FAD201] text-[#173042]";
      case "rejected":
        return "bg-slate-800 text-white";
      default:
        return "bg-[#FFF4B8] text-[#806800]";
    }
  }

  const pendingCount = requests.filter(
    (request) => request.status === "pending"
  ).length;

  const activeCount = requests.filter(
    (request) =>
      request.status === "under_review" ||
      request.status === "in_progress"
  ).length;

  const completedCount = requests.filter(
    (request) => request.status === "completed"
  ).length;

  if (accessDenied) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#00A1DE] px-4">
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-white text-center shadow-2xl">
          <div className="bg-[#20603D] px-8 py-7">
            <div className="text-5xl">🔒</div>
            <h1 className="mt-4 text-2xl font-black text-white">
              Access Denied
            </h1>
          </div>
          <div className="p-8">
            <p className="leading-7 text-slate-700">
              This dashboard is only available to authorized clerks and administrators.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-xl bg-[#20603D] px-6 py-3 font-bold text-white hover:bg-[#00A1DE]"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#EAF5FA]">
      <div className="flex h-2 w-full">
        <div className="w-1/3 bg-[#20603D]" />
        <div className="w-1/3 bg-[#FAD201]" />
        <div className="w-1/3 bg-white" />
      </div>

      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 flex-col border-r-4 border-[#FAD201] bg-[#00A1DE] text-white md:flex">
          <div className="border-b border-white/20 px-6 py-8">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#FAD201] bg-[#20603D] text-2xl">
                🏛️
              </span>
              <div>
                <p className="font-black">LOCAL GOVERNMENT</p>
                <p className="text-sm font-bold tracking-widest text-[#FAD201]">
                  SERVICE TRACKER
                </p>
              </div>
            </Link>
          </div>

          <div className="px-6 pt-7">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-white/70">
              Staff Workspace
            </p>
          </div>

          <nav className="flex-1 space-y-3 px-4 py-5">
            <div className="rounded-xl border-l-4 border-[#FAD201] bg-[#20603D] px-4 py-4 font-black shadow-lg">
              📊 Dashboard
            </div>

            <Link href="#all-requests" className="block rounded-xl border border-white/20 bg-white/10 px-4 py-4 font-semibold text-white/90 transition hover:border-[#FAD201] hover:bg-[#20603D]">📋 All Requests</Link>

            <Link href="/clerk/sla" className="block rounded-xl border border-white/20 bg-white/10 px-4 py-4 font-semibold text-white/90 transition hover:border-[#FAD201] hover:bg-[#20603D]">⏱️ SLA Monitoring</Link>

            <Link
              href="/"
              className="block rounded-xl border border-white/20 px-4 py-4 font-semibold text-white transition hover:border-[#FAD201] hover:bg-[#20603D]"
            >
              🌐 Public Website
            </Link>
          </nav>

          <div className="border-t-4 border-[#FAD201] bg-[#20603D] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FAD201] bg-[#00A1DE] text-lg font-black">
                {fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-black">{fullName}</p>
                <p className="mt-1 text-xs font-semibold text-white/70">
                  Authorized Staff Portal
                </p>
              </div>
            </div>

            <button
              onClick={async () => {
                await supabase.auth.signOut();
                router.push("/login");
              }}
              className="mt-5 w-full rounded-xl border-2 border-[#FAD201] px-4 py-3 text-sm font-black text-white transition hover:bg-[#FAD201] hover:text-[#173042]"
            >
              Sign Out
            </button>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="border-b-4 border-[#FAD201] bg-[#00A1DE] px-5 py-5 text-white sm:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-white/80">
                  Staff Portal / Dashboard
                </p>
                <h1 className="mt-1 text-2xl font-black">
                  Clerk Dashboard
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold">
                  Welcome, {fullName}
                </span>
                <Link
                  href="/dashboard"
                  className="rounded-full border-2 border-[#FAD201] bg-[#20603D] px-5 py-2.5 text-sm font-black text-white transition hover:bg-white hover:text-[#20603D]"
                >
                  Citizen Portal
                </Link>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8">
            <section className="overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-[#20603D] p-7 text-white shadow-xl sm:p-9">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#FAD201]">
                Government Staff Workspace
              </p>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Service Requests Overview
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-white/90">
                Review citizen submissions, monitor service delivery and keep track of requests handled by your office.
              </p>
              <div className="mt-6 inline-flex rounded-full border-2 border-[#FAD201] bg-[#00A1DE] px-5 py-2 text-sm font-black">
                Staff Management Portal
              </div>
            </section>

            {error && (
              <div className="rounded-2xl border-2 border-red-300 bg-white p-5 text-red-700 shadow">
                <p className="font-black">Unable to Load Dashboard</p>
                <p className="mt-1 text-sm">{error}</p>
                <button
                  onClick={() => loadRequests(page)}
                  className="mt-4 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-800"
                >
                  Try Again
                </button>
              </div>
            )}

            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-black text-[#173042]">
                  Requests Summary
                </h3>
                <span className="rounded-full border border-[#00A1DE] bg-white px-4 py-2 text-xs font-bold text-[#0879A5]">
                  Live dashboard data
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="overflow-hidden rounded-2xl border-2 border-[#00A1DE] bg-white shadow-lg">
                  <div className="h-2 bg-[#00A1DE]" />
                  <div className="p-5">
                    <p className="text-sm font-bold text-[#0879A5]">All Requests</p>
                    <p className="mt-3 text-4xl font-black text-[#173042]">
                      {loading ? "—" : totalCount}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      Total registered requests
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-[#FAD201] bg-white shadow-lg">
                  <div className="h-2 bg-[#FAD201]" />
                  <div className="p-5">
                    <p className="text-sm font-bold text-[#806800]">Pending on This Page</p>
                    <p className="mt-3 text-4xl font-black text-[#806800]">
                      {loading ? "—" : pendingCount}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      Awaiting review
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-[#00A1DE] bg-white shadow-lg">
                  <div className="h-2 bg-[#00A1DE]" />
                  <div className="p-5">
                    <p className="text-sm font-bold text-[#0879A5]">Active on This Page</p>
                    <p className="mt-3 text-4xl font-black text-[#00A1DE]">
                      {loading ? "—" : activeCount}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      Under review or in progress
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-[#20603D] bg-white shadow-lg">
                  <div className="h-2 bg-[#20603D]" />
                  <div className="p-5">
                    <p className="text-sm font-bold text-[#20603D]">Completed on This Page</p>
                    <p className="mt-3 text-4xl font-black text-[#20603D]">
                      {loading ? "—" : completedCount}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      Successfully completed
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Status summary counts reflect the requests currently loaded on this page. The total shows all registered requests.
              </p>
            </section>

            <section id="all-requests" className="overflow-hidden rounded-3xl border-2 border-[#00A1DE] bg-white shadow-xl">
              <div className="border-b-4 border-[#FAD201] bg-[#20603D] px-6 py-6 text-white sm:px-7">
                <h3 className="text-xl font-black">All Service Requests</h3>
                <p className="mt-1 text-sm text-white/80">
                  Search, filter and review citizen submissions.
                </p>
              </div>

              <div className="flex flex-col gap-4 bg-[#EAF8FE] p-5 lg:flex-row lg:items-center lg:justify-between">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search reference, citizen or title..."
                  className="w-full rounded-xl border-2 border-[#00A1DE] bg-white px-4 py-3 text-sm font-medium text-[#173042] outline-none focus:border-[#20603D] focus:ring-4 focus:ring-[#00A1DE]/15 lg:max-w-md"
                />

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="rounded-xl border-2 border-[#20603D] bg-white px-4 py-3 text-sm font-bold text-[#173042] outline-none focus:ring-4 focus:ring-[#FAD201]/40"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead className="bg-[#00A1DE] text-xs uppercase tracking-wider text-white">
                    <tr>
                      <th className="px-4 py-4">Reference</th>
                      <th className="px-4 py-4">Request</th>
                      <th className="px-4 py-4">Citizen</th>
                      <th className="px-4 py-4">Service</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Due Date</th>
                      <th className="px-4 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {!loading && !error && filteredRequests.map((request) => (
                      <tr
                        key={request.request_id}
                        className="transition hover:bg-[#EAF8FE]"
                      >
                        <td className="px-4 py-4 font-black text-[#0879A5]">
                          {request.reference}
                        </td>
                        <td className="px-4 py-4 font-bold text-[#173042]">
                          {request.title}
                        </td>
                        <td className="px-4 py-4 font-medium text-slate-700">
                          {request.citizen_name}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {request.service_name}
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-block rounded-full px-3 py-1.5 text-xs font-black ${statusStyle(request.status)}`}>
                            {formatStatus(request.status)}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-semibold text-slate-700">
                          {new Date(request.due_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            href={`/clerk/requests/${request.request_id}`}
                            className="inline-block rounded-lg border-2 border-[#FAD201] bg-[#20603D] px-4 py-2 font-bold text-white transition hover:bg-[#00A1DE]"
                          >
                            View Details →
                          </Link>
                        </td>
                      </tr>
                    ))}

                    {loading && (
                      <tr>
                        <td colSpan={7} className="px-4 py-14 text-center font-semibold text-[#0879A5]">
                          Loading service requests...
                        </td>
                      </tr>
                    )}

                    {!loading && !error && filteredRequests.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-14 text-center">
                          <p className="font-black text-[#20603D]">
                            {requests.length === 0
                              ? "No service requests have been submitted yet."
                              : "No requests match your search or selected status."}
                          </p>
                          <p className="mt-2 text-sm text-slate-500">
                            Try changing your search or status filter.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-4 border-t-2 border-[#FAD201] bg-[#EAF8FE] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-bold text-[#173042]">
                  Page {page} · {requests.length} requests on this page · {totalCount} total
                </p>

                <div className="flex gap-3">
                  <button
                    disabled={!hasPrevious || loading}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="rounded-xl border-2 border-[#00A1DE] bg-white px-5 py-2.5 text-sm font-black text-[#0879A5] transition hover:bg-[#00A1DE] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Previous
                  </button>

                  <button
                    disabled={!hasNext || loading}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-xl border-2 border-[#20603D] bg-[#20603D] px-5 py-2.5 text-sm font-black text-white transition hover:bg-[#00A1DE] hover:border-[#00A1DE] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </section>

            <footer className="rounded-2xl border-t-4 border-[#FAD201] bg-[#20603D] px-5 py-6 text-center text-white">
              <p className="font-black">LOCAL GOVERNMENT SERVICE TRACKER</p>
              <p className="mt-2 text-xs font-medium text-white/70">
                Staff Management Portal · Supporting better public service delivery
              </p>
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}


