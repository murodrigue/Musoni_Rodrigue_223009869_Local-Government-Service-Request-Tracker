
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
  results?: ServiceRequest[];
};

const API_URL = "http://127.0.0.1:8001/api/clerk/requests/";

function parseLocalDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value: string) {
  if (!value) return "Not set";
  return parseLocalDate(value).toLocaleDateString();
}

function isFinished(status: string) {
  return ["completed", "rejected"].includes(status.toLowerCase());
}

export default function SLAMonitoringPage() {
  const router = useRouter();

  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

const [today, setToday] = useState<Date | null>(null);  
const loadAllRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    setAccessDenied(false);

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session) {
        router.push("/clerk/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${data.session.access_token}`,
      };

      let nextUrl: string | null = API_URL;
      let allRequests: ServiceRequest[] = [];
      const visited = new Set<string>();

      while (nextUrl && !visited.has(nextUrl)) {
        visited.add(nextUrl);

        const response = await fetch(nextUrl, { headers });

        if (response.status === 401) {
          await supabase.auth.signOut();
          router.push("/clerk/login");
          return;
        }

        if (response.status === 403) {
          setAccessDenied(true);
          setError("You do not have permission to view SLA monitoring.");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load service requests.");
        }

        const payload = await response.json();

        if (Array.isArray(payload)) {
          allRequests = payload;
          nextUrl = null;
        } else {
          const page = payload as ApiResponse;
          allRequests = [...allRequests, ...(page.results || [])];
          nextUrl = page.next || null;
        }
      }

      setRequests(allRequests);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading requests."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAllRequests();
  }, [loadAllRequests]);

useEffect(() => {
  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  setToday(currentDate);
}, []);

  const summary = useMemo(() => {
    const completed = requests.filter(
      (request) => request.status.toLowerCase() === "completed"
    );

    const rejected = requests.filter(
      (request) => request.status.toLowerCase() === "rejected"
    );

    if (!today) {
      return {
        total: requests.length,
        overdue: [] as ServiceRequest[],
        dueSoon: [] as ServiceRequest[],
        onTrack: [] as ServiceRequest[],
        completed,
        rejected,
      };
    }

    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(today.getDate() + 3);

    const active = requests.filter(
      (request) => !isFinished(request.status)
    );

    const overdue = active.filter((request) => {
      if (!request.due_date) return false;
      return parseLocalDate(request.due_date) < today;
    });

    const dueSoon = active.filter((request) => {
      if (!request.due_date) return false;
      const dueDate = parseLocalDate(request.due_date);
      return dueDate >= today && dueDate <= threeDaysLater;
    });

    const onTrack = active.filter((request) => {
      if (!request.due_date) return false;
      const dueDate = parseLocalDate(request.due_date);
      return dueDate > threeDaysLater;
    });

    return {
      total: requests.length,
      overdue,
      dueSoon,
      onTrack,
      completed,
      rejected,
    };
  }, [requests, today]);

  function deadlineStatus(request: ServiceRequest) {
    if (isFinished(request.status)) {
      return {
        label: request.status,
        color: "bg-gray-100 text-gray-700",
      };
    }

    if (!request.due_date) {
      return {
        label: "No due date",
        color: "bg-gray-100 text-gray-700",
      };
    }

    if (!today) {
      return {
        label: "Checking...",
        color: "bg-gray-100 text-gray-700",
      };
    }

    const dueDate = parseLocalDate(request.due_date);
    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(today.getDate() + 3);

    if (dueDate < today) {
      return {
        label: "Overdue",
        color: "bg-red-100 text-red-700",
      };
    }

    if (dueDate <= threeDaysLater) {
      return {
        label: "Due soon",
        color: "bg-yellow-100 text-yellow-800",
      };
    }

    return {
      label: "On track",
      color: "bg-green-100 text-green-700",
    };
  }

  const summaryCards = [
    {
      title: "Total monitored",
      value: summary.total,
      color: "border-[#00A1DE]",
      description: "All service requests",
    },
    {
      title: "Overdue",
      value: summary.overdue.length,
      color: "border-red-500",
      description: "Past their due date",
    },
    {
      title: "Due soon",
      value: summary.dueSoon.length,
      color: "border-[#FAD201]",
      description: "Due within 3 calendar days",
    },
    {
      title: "On track",
      value: summary.onTrack.length,
      color: "border-[#20603D]",
      description: "More than 3 days remaining",
    },
    {
      title: "Completed",
      value: summary.completed.length,
      color: "border-blue-500",
      description: "Successfully completed",
    },
    {
      title: "Rejected",
      value: summary.rejected.length,
      color: "border-gray-500",
      description: "Rejected requests",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-[#20603D] px-6 py-6 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#FAD201]">
              LOCAL GOVERNMENT SERVICE REQUEST TRACKER
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              SLA Monitoring
            </h1>
            <p className="mt-1 text-sm text-white/80">
              Monitor service request deadlines and performance.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/clerk/dashboard"
              className="rounded-lg bg-white px-4 py-2 font-semibold text-[#20603D] hover:bg-gray-100"
            >
              ← Dashboard
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-white px-4 py-2 font-semibold hover:bg-white/10"
            >
              Public Website
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Service Level Agreement Overview
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Review deadlines and identify requests that need attention.
            </p>
          </div>

          <button
            onClick={loadAllRequests}
            disabled={loading}
            className="rounded-lg bg-[#00A1DE] px-5 py-2.5 font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
            {accessDenied && (
              <p className="mt-2 text-sm">
                Please sign in using an authorized clerk or administrator account.
              </p>
            )}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-600 shadow">
            Loading all service requests...
          </div>
        ) : (
          <>
            <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {summaryCards.map((card) => (
                <div
                  key={card.title}
                  className={`rounded-xl border-l-4 ${card.color} bg-white p-5 shadow-sm`}
                >
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-800">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {card.description}
                  </p>
                </div>
              ))}
            </section>

            <section className="mt-8 overflow-hidden rounded-xl bg-white shadow-sm">
              <div className="border-b p-5">
                <h2 className="text-lg font-bold text-gray-800">
                  Request Deadline Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  All requests are shown, including completed and rejected requests.
                </p>
              </div>

              {requests.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No service requests found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="px-5 py-4">Reference</th>
                        <th className="px-5 py-4">Service</th>
                        <th className="px-5 py-4">Citizen</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Due date</th>
                        <th className="px-5 py-4">SLA result</th>
                        <th className="px-5 py-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {requests.map((request) => {
                        const result = deadlineStatus(request);

                        return (
                          <tr
                            key={request.request_id}
                            className="hover:bg-gray-50"
                          >
                            <td className="px-5 py-4 font-semibold text-[#20603D]">
                              {request.reference}
                            </td>
                            <td className="px-5 py-4 text-gray-700">
                              {request.service_name}
                            </td>
                            <td className="px-5 py-4 text-gray-700">
                              {request.citizen_name}
                            </td>
                            <td className="px-5 py-4 capitalize text-gray-700">
                              {request.status.replaceAll("_", " ")}
                            </td>
                            <td className="px-5 py-4 text-gray-700">
                              {formatDate(request.due_date)}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${result.color}`}
                              >
                                {result.label.replaceAll("_", " ")}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <Link
                                href={`/clerk/requests/${request.request_id}`}
                                className="font-semibold text-[#00A1DE] hover:underline"
                              >
                                View
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <p className="mt-5 text-xs text-gray-500">
              Note: The due date is calculated by the backend using working days.
              This page identifies requests due soon using the next 3 calendar
              days. Completed and rejected requests are not counted as overdue.
            </p>
          </>
        )}
      </div>
    </main>
  );
}


