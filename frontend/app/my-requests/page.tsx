"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type ServiceRequest = {
  request_id: number;
  reference: string;
  title: string;
  description: string;
  service_name: string;
  status: string;
  sla_working_days: number;
  due_date: string;
  created_at: string;
  updated_at: string;
};

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRequests() {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          "http://127.0.0.1:8001/api/requests/mine/",
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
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
        setRequests(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadRequests();
  }, []);

  function statusStyle(status: string) {
    switch (status) {
      case "completed":
        return "border border-[#20603D]/20 bg-[#20603D]/10 text-[#20603D]";
      case "in_progress":
        return "border border-[#00A1DE]/20 bg-[#00A1DE]/10 text-[#007EAD]";
      case "under_review":
        return "border border-[#FAD201]/50 bg-[#FFF4B8] text-[#765E00]";
      case "rejected":
        return "border border-red-200 bg-red-50 text-red-700";
      default:
        return "border border-slate-200 bg-slate-100 text-slate-700";
    }
  }

  function formatStatus(status: string) {
    return status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
  }

  return (
    <main className="min-h-screen bg-[#EAF5FA]">
      <header className="border-b-4 border-[#FAD201] bg-[#00A1DE] text-white shadow-lg">
        <div className="h-2 flex">
          <div className="w-1/3 bg-[#20603D]" />
          <div className="w-1/3 bg-[#FAD201]" />
          <div className="w-1/3 bg-white" />
        </div>

        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#FAD201] bg-[#20603D] text-2xl">
              🏛️
            </span>
            <span className="text-sm font-black tracking-wide sm:text-lg">
              LOCAL GOVERNMENT
              <span className="block text-xs tracking-[0.2em] text-[#FAD201]">
                SERVICE TRACKER
              </span>
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-lg border border-white/40 px-4 py-2 text-sm font-bold text-white hover:bg-[#20603D]"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-10 md:px-6 md:py-12">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex rounded-full bg-[#20603D] px-4 py-2 text-xs font-black uppercase tracking-widest text-white">
              🇷🇼 Citizen Portal
            </p>

            <h1 className="mt-4 text-3xl font-black text-[#173042] md:text-4xl">
              My Requests
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
              View and monitor the progress of your submitted service requests.
            </p>
          </div>

          <Link
            href="/submit-request"
            className="inline-flex items-center justify-center rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-6 py-3.5 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#0089BD]"
          >
            + Submit New Request
          </Link>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 border-t-4 border-t-[#00A1DE] bg-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
            <div>
              <h2 className="text-lg font-black text-[#173042]">
                Your Submitted Requests
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your personal service request records
              </p>
            </div>

            <span className="rounded-full border border-[#00A1DE]/20 bg-[#00A1DE]/10 px-4 py-2 text-sm font-black text-[#007EAD]">
              {requests.length} {requests.length === 1 ? "Request" : "Requests"}
            </span>
          </div>

          <div className="p-5 md:p-6">
            {loading && (
              <div className="py-16 text-center">
                <div className="mx-auto mb-4 h-11 w-11 animate-spin rounded-full border-4 border-[#00A1DE]/20 border-t-[#20603D]" />
                <p className="font-bold text-[#173042]">
                  Loading your requests...
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Please wait while we retrieve your records.
                </p>
              </div>
            )}

            {!loading && error && (
              <div role="alert" className="rounded-xl border-l-4 border-red-600 bg-red-50 p-5 text-red-700">
                <p className="font-black">Unable to load requests</p>
                <p className="mt-1 text-sm">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800"
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && requests.length === 0 && (
              <div className="rounded-2xl border-2 border-dashed border-[#00A1DE]/40 bg-[#F2FAFD] px-5 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00A1DE]/15 text-4xl">
                  📂
                </div>
                <h3 className="mt-5 text-xl font-black text-[#173042]">
                  No requests yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                  You have not submitted any service requests. Submit your first
                  request to start communicating with your local government.
                </p>
                <Link
                  href="/submit-request"
                  className="mt-6 inline-flex rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-6 py-3 font-black text-white hover:bg-[#0089BD]"
                >
                  Submit Your First Request
                </Link>
              </div>
            )}

            {!loading && !error && requests.length > 0 && (
              <div className="space-y-5">
                {requests.map((request) => (
                  <article
                    key={request.request_id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-[#00A1DE] hover:shadow-md"
                  >
                    <div className="h-1.5 flex">
                      <div className="w-1/3 bg-[#20603D]" />
                      <div className="w-1/3 bg-[#FAD201]" />
                      <div className="w-1/3 bg-[#00A1DE]" />
                    </div>

                    <div className="p-5 md:p-6">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <p className="text-sm font-black tracking-wide text-[#007EAD]">
                            {request.reference}
                          </p>
                          <h3 className="mt-2 text-lg font-black text-[#173042]">
                            {request.title}
                          </h3>
                          <p className="mt-1 text-sm font-semibold text-slate-600">
                            {request.service_name}
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-4 py-2 text-xs font-black ${statusStyle(request.status)}`}
                        >
                          {formatStatus(request.status)}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-4 rounded-xl bg-[#F2FAFD] p-4 sm:grid-cols-3">
                        <div>
                          <p className="text-xs font-semibold text-slate-500">
                            Submitted On
                          </p>
                          <p className="mt-1 text-sm font-black text-[#173042]">
                            {new Date(request.created_at).toLocaleDateString()}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-slate-500">
                            Expected Resolution
                          </p>
                          <p className="mt-1 text-sm font-black text-[#173042]">
                            {new Date(`${request.due_date}T00:00:00`).toLocaleDateString()}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-slate-500">
                            SLA Duration
                          </p>
                          <p className="mt-1 text-sm font-black text-[#20603D]">
                            {request.sla_working_days} working days
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-end gap-5 border-t border-slate-100 pt-4">
                        <Link
                          href={`/my-requests/${request.request_id}`}
                          className="text-sm font-black text-[#007EAD] hover:text-[#20603D] hover:underline"
                        >
                          View Details →
                        </Link>

                        <Link
                          href="/track"
                          className="text-sm font-bold text-[#20603D] hover:underline"
                        >
                          Track Publicly →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="mt-8 pb-4 text-center text-xs font-medium text-slate-500">
          © 2026 Local Government Service Tracker. Serving communities across Rwanda.
        </footer>
      </section>
    </main>
  );
}
