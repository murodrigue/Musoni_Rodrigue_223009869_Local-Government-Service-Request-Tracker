"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type StatusHistory = {
  history_id: number;
  old_status: string;
  new_status: string;
  changed_by_name: string;
  comment: string;
  changed_at: string;
};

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
  status_history: StatusHistory[];
};

function RequestDetailsContent() {
  const params = useParams();
  const requestId = params.id;

  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRequest() {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          `http://127.0.0.1:8001/api/requests/${requestId}/`,
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }
        );

        if (response.status === 404) {
          throw new Error("Request not found or you do not have permission to view it.");
        }

        if (response.status === 401) {
          throw new Error("Your session has expired. Please log in again.");
        }

        if (!response.ok) {
          throw new Error("Unable to load request details.");
        }

        const data = await response.json();
        setRequest(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadRequest();
  }, [requestId]);

  function formatStatus(status: string) {
    return status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
  }

  function getStatusStyle(status: string) {
    const value = status.toLowerCase();

    if (value === "completed") return "bg-[#20603D] text-white";
    if (value === "rejected") return "bg-slate-800 text-white";
    if (value === "in_progress") return "bg-[#00A1DE] text-white";
    return "bg-[#FAD201] text-[#173042]";
  }

  return (
    <main className="min-h-screen bg-[#00A1DE]">
      <div className="flex h-2 w-full">
        <div className="w-1/3 bg-[#20603D]" />
        <div className="w-1/3 bg-[#FAD201]" />
        <div className="w-1/3 bg-white" />
      </div>

      <header className="border-b-4 border-[#FAD201] bg-[#00A1DE]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="text-xl font-black text-white sm:text-2xl">
            LOCAL GOVERNMENT
            <span className="block text-sm font-bold tracking-widest text-[#FAD201]">
              SERVICE TRACKER
            </span>
          </Link>

          <Link
            href="/my-requests"
            className="rounded-full border-2 border-[#FAD201] bg-[#20603D] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#20603D]"
          >
            ← My Requests
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
        <div className="mb-9 text-center">
          <span className="inline-block rounded-full border-2 border-[#FAD201] bg-[#20603D] px-5 py-2 text-xs font-black uppercase tracking-widest text-white">
            Citizen Portal
          </span>

          <h1 className="mt-5 text-4xl font-black text-white sm:text-5xl">
            Request <span className="text-[#FAD201]">Details</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-white">
            View your submitted service request, monitor its progress and
            follow every recorded status update.
          </p>
        </div>

        {loading && (
          <div className="rounded-3xl border-4 border-[#FAD201] bg-white p-12 text-center shadow-2xl">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#00A1DE] border-t-[#20603D]" />
            <p className="mt-5 font-black text-[#20603D]">
              Loading your request details...
            </p>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-3xl border-4 border-[#FAD201] bg-white p-7 shadow-2xl"
          >
            <h2 className="text-xl font-black text-red-700">
              Unable to Display Request
            </h2>
            <p className="mt-3 leading-7 text-slate-700">{error}</p>
            <Link
              href="/my-requests"
              className="mt-5 inline-block rounded-lg bg-[#20603D] px-6 py-3 font-bold text-white hover:bg-[#00A1DE]"
            >
              Return to My Requests
            </Link>
          </div>
        )}

        {!loading && request && (
          <div className="space-y-6">
            <section className="overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-white shadow-2xl">
              <div className="bg-[#20603D] px-6 py-7 text-white sm:px-8">
                <p className="text-xs font-black uppercase tracking-widest text-[#FAD201]">
                  Your Service Request
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="break-all text-sm font-bold text-[#FAD201]">
                      {request.reference}
                    </p>
                    <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                      {request.title}
                    </h2>
                    <p className="mt-2 font-semibold text-white/90">
                      {request.service_name}
                    </p>
                  </div>

                  <span className={`rounded-full px-5 py-2.5 text-sm font-black ${getStatusStyle(request.status)}`}>
                    {formatStatus(request.status)}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
                <div className="rounded-2xl border-l-8 border-[#00A1DE] bg-[#EAF8FE] p-5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#0879A5]">
                    Request Reference
                  </p>
                  <p className="mt-2 break-all text-lg font-black text-[#173042]">
                    {request.reference}
                  </p>
                </div>

                <div className="rounded-2xl border-l-8 border-[#FAD201] bg-[#FFF9D9] p-5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#806800]">
                    Service Category
                  </p>
                  <p className="mt-2 text-lg font-black text-[#173042]">
                    {request.service_name}
                  </p>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-white shadow-xl">
              <div className="bg-[#00A1DE] px-6 py-5">
                <h2 className="text-xl font-black text-white">
                  Request Description
                </h2>
                <p className="mt-1 text-sm font-medium text-white/90">
                  Information you provided when submitting your request.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <p className="whitespace-pre-wrap leading-8 text-[#173042]">
                  {request.description}
                </p>
              </div>
            </section>

            <section className="overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-white shadow-xl">
              <div className="bg-[#20603D] px-6 py-5">
                <h2 className="text-xl font-black text-white">
                  Request Timeline and SLA
                </h2>
                <p className="mt-1 text-sm font-medium text-white/90">
                  Important dates and expected resolution period.
                </p>
              </div>

              <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
                <div className="rounded-2xl border-l-8 border-[#00A1DE] bg-[#EAF8FE] p-5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#0879A5]">
                    Date Submitted
                  </p>
                  <p className="mt-2 font-bold text-[#173042]">
                    {new Date(request.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="rounded-2xl border-l-8 border-[#FAD201] bg-[#FFF9D9] p-5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#806800]">
                    Last Updated
                  </p>
                  <p className="mt-2 font-bold text-[#173042]">
                    {new Date(request.updated_at).toLocaleString()}
                  </p>
                </div>

                <div className="rounded-2xl border-l-8 border-[#20603D] bg-[#EAF4ED] p-5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#20603D]">
                    Expected Resolution
                  </p>
                  <p className="mt-2 font-bold text-[#173042]">
                    {new Date(`${request.due_date}T00:00:00`).toLocaleDateString()}
                  </p>
                </div>

                <div className="rounded-2xl border-l-8 border-[#00A1DE] bg-[#EAF8FE] p-5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#0879A5]">
                    SLA Duration
                  </p>
                  <p className="mt-2 font-bold text-[#173042]">
                    {request.sla_working_days} working days
                  </p>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-white shadow-xl">
              <div className="bg-[#00A1DE] px-6 py-5">
                <h2 className="text-xl font-black text-white">
                  Status History
                </h2>
                <p className="mt-1 text-sm font-medium text-white/90">
                  A record of changes made to your request by government staff.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                {request.status_history && request.status_history.length > 0 ? (
                  <div className="space-y-7">
                    {[...request.status_history].reverse().map((item) => (
                      <div
                        key={item.history_id}
                        className="relative border-l-4 border-[#FAD201] pl-7"
                      >
                        <span className="absolute -left-[10px] top-1 h-4 w-4 rounded-full border-2 border-white bg-[#20603D] ring-2 ring-[#FAD201]" />

                        <p className="font-black text-[#173042]">
                          {formatStatus(item.old_status)}
                          <span className="mx-2 text-[#00A1DE]">→</span>
                          {formatStatus(item.new_status)}
                        </p>

                        <p className="mt-2 text-sm font-semibold text-[#0879A5]">
                          {new Date(item.changed_at).toLocaleString()}
                        </p>

                        {item.changed_by_name && (
                          <p className="mt-2 text-sm text-slate-600">
                            Updated by: <span className="font-bold text-[#20603D]">{item.changed_by_name}</span>
                          </p>
                        )}

                        {item.comment && (
                          <p className="mt-3 rounded-xl border-l-4 border-[#00A1DE] bg-[#EAF8FE] p-4 text-sm leading-7 text-[#173042]">
                            {item.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border-2 border-[#FAD201] bg-[#FFF9D9] p-6">
                    <p className="font-black text-[#806800]">
                      No Status Changes Recorded Yet
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[#173042]">
                      Your current request status is {formatStatus(request.status)}.
                      Updates will appear here when a clerk changes your request status.
                    </p>
                  </div>
                )}
              </div>
            </section>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/track"
                className="rounded-xl border-b-4 border-[#0879A5] bg-[#00A1DE] px-6 py-3.5 font-black text-white shadow-lg transition hover:bg-[#20603D] hover:border-[#17482D]"
              >
                Track Publicly →
              </Link>

              <Link
                href="/my-requests"
                className="rounded-xl border-2 border-[#FAD201] bg-white px-6 py-3.5 font-black text-[#20603D] transition hover:bg-[#FAD201]"
              >
                ← Back to My Requests
              </Link>
            </div>
          </div>
        )}
      </section>

      <footer className="border-t-4 border-[#FAD201] bg-[#173042] px-6 py-7 text-center">
        <p className="font-black text-white">
          LOCAL GOVERNMENT SERVICE TRACKER
        </p>
        <p className="mt-2 text-sm text-white/70">
          Connecting citizens with local government services.
        </p>
        <div className="mx-auto mt-5 flex h-2 max-w-xs overflow-hidden rounded-full">
          <div className="w-1/3 bg-[#20603D]" />
          <div className="w-1/3 bg-[#FAD201]" />
          <div className="w-1/3 bg-[#00A1DE]" />
        </div>
      </footer>
    </main>
  );
}



export default function RequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#00A1DE] p-6">
          <div className="rounded-3xl border-4 border-[#FAD201] bg-white p-10 text-center shadow-2xl">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#00A1DE] border-t-[#20603D]" />
            <h1 className="mt-5 text-xl font-extrabold text-[#20603D]">
              Loading Request
            </h1>
            <p className="mt-2 text-slate-600">
              Please wait while we retrieve your request details.
            </p>
          </div>
        </main>
      }
    >
      <RequestDetailsContent />
    </Suspense>
  );
}
