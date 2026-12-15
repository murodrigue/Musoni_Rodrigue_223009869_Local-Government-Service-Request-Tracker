"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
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
  service_name: string;
  citizen_name: string;
  status: string;
  sla_working_days: number;
  due_date: string;
  created_at: string;
  description: string;
  detailed_address: string;
  updated_at: string;
  status_history: StatusHistory[];
};

const statuses = [
  { value: "pending", label: "Pending" },
  { value: "under_review", label: "Under Review" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
];

function formatStatus(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusStyle(status: string) {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-900 border-green-500";
    case "in_progress":
      return "bg-blue-100 text-blue-900 border-blue-500";
    case "under_review":
      return "bg-yellow-100 text-yellow-900 border-yellow-500";
    case "rejected":
      return "bg-red-100 text-red-900 border-red-500";
    default:
      return "bg-slate-100 text-slate-800 border-slate-400";
  }
}

function InfoItem({
  label,
  value,
  accent = "border-blue-500",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className={`rounded-xl border-l-4 ${accent} bg-slate-50 p-4`}>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-2 break-words font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function ClerkRequestDetailsContent() {
  const params = useParams();
  const requestId = String(params.id);

  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadRequest() {
    setLoading(true);
    setError("");

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    if (!token) {
      setError("Your session has expired. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/api/clerk/requests/${requestId}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Please log in again to continue.");
        }
        if (response.status === 403) {
          throw new Error("You do not have permission to view this request.");
        }
        if (response.status === 404) {
          throw new Error("The requested record was not found.");
        }
        throw new Error(data.detail || "Unable to load request details.");
      }

      setRequest(data);
      setNewStatus(data.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRequest();
  }, [requestId]);

  async function updateStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    if (!token) {
      setError("Your session has expired. Please log in again.");
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/api/clerk/requests/${requestId}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
            comment: comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to update request status.");
      }

      setMessage("Request status updated successfully.");
      setComment("");
      await loadRequest();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#00A1DE] p-6">
        <div className="w-full max-w-md rounded-2xl border-t-8 border-[#FAD201] bg-white p-10 text-center shadow-2xl">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-[#20603D]" />
          <h1 className="text-xl font-extrabold text-[#20603D]">Loading Request</h1>
          <p className="mt-2 text-slate-600">Please wait while we retrieve the details.</p>
        </div>
      </main>
    );
  }

  if (error && !request) {
    return (
      <main className="min-h-screen bg-[#00A1DE] p-6">
        <div className="mx-auto mt-16 max-w-2xl rounded-2xl border-t-8 border-[#FAD201] bg-white p-8 shadow-2xl">
          <h1 className="text-2xl font-extrabold text-[#20603D]">Unable to Open Request</h1>
          <p className="mt-4 rounded-lg bg-red-50 p-4 font-medium text-red-700">{error}</p>
          <Link
            href="/clerk/dashboard"
            className="mt-6 inline-block rounded-lg bg-[#20603D] px-6 py-3 font-bold text-white hover:bg-green-900"
          >
            Back to Clerk Dashboard
          </Link>
        </div>
      </main>
    );
  }

  if (!request) return null;

  return (
    <main className="min-h-screen bg-[#00A1DE]">
      <div className="h-3 bg-[#20603D]" />
      <div className="h-2 bg-[#FAD201]" />

      <header className="border-b-4 border-[#FAD201] bg-[#00A1DE] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-7 md:px-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#FAD201] bg-[#20603D] text-2xl font-black text-[#FAD201]">
                LG
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.2em] text-[#FAD201]">
                  LOCAL GOVERNMENT
                </p>
                <p className="text-sm font-bold tracking-wider text-white">
                  SERVICE TRACKER
                </p>
              </div>
            </div>
            <h1 className="mt-5 text-3xl font-black md:text-4xl">Request Details</h1>
            <p className="mt-1 text-sm text-blue-50">Clerk management and service monitoring</p>
          </div>

          <Link
            href="/clerk/dashboard"
            className="rounded-xl border-2 border-[#FAD201] bg-[#20603D] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-green-900"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 md:px-8">
        {error && (
          <div className="rounded-xl border-l-8 border-red-600 bg-white p-5 font-semibold text-red-700 shadow-lg">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border-l-8 border-[#20603D] bg-green-50 p-5 font-bold text-[#20603D] shadow-lg">
            ✓ {message}
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border-2 border-[#FAD201] bg-white shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-5 bg-[#20603D] px-6 py-5 text-white">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#FAD201]">
                Official Reference Number
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-wide text-white md:text-4xl">
                {request.reference}
              </h2>
            </div>
            <span className={`rounded-full border-2 px-5 py-3 text-sm font-black ${statusStyle(request.status)}`}>
              {formatStatus(request.status)}
            </span>
          </div>
          <div className="border-t-4 border-[#FAD201] p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#00A1DE]">
              Service Request Title
            </p>
            <h3 className="mt-2 text-2xl font-black text-slate-900">{request.title}</h3>
            <div className="mt-5 flex flex-wrap gap-3">
              <span className="rounded-lg bg-[#00A1DE]/10 px-4 py-2 text-sm font-bold text-[#006C99]">
                {request.service_name}
              </span>
              <span className="rounded-lg bg-[#FAD201]/40 px-4 py-2 text-sm font-bold text-slate-900">
                {request.sla_working_days} working days SLA
              </span>
            </div>
          </div>
        </section>

        <div className="grid gap-7 lg:grid-cols-2">
          <section className="overflow-hidden rounded-2xl border-2 border-[#00A1DE] bg-white shadow-xl">
            <div className="border-b-4 border-[#FAD201] bg-[#00A1DE] px-6 py-5 text-white">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#FAD201]">
                Section 01
              </p>
              <h2 className="mt-1 text-xl font-black">Citizen and Service Information</h2>
            </div>
            <div className="space-y-4 p-6">
              <InfoItem label="Citizen Name" value={request.citizen_name} accent="border-[#20603D]" />
              <InfoItem label="Service Category" value={request.service_name} accent="border-[#FAD201]" />
              <InfoItem label="Detailed Address" value={request.detailed_address || "Not provided"} accent="border-[#00A1DE]" />
              <div className="rounded-xl border-l-4 border-[#20603D] bg-green-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#20603D]">
                  Request Description
                </p>
                <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-800">
                  {request.description}
                </p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border-2 border-[#20603D] bg-white shadow-xl">
            <div className="border-b-4 border-[#FAD201] bg-[#20603D] px-6 py-5 text-white">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#FAD201]">
                Section 02
              </p>
              <h2 className="mt-1 text-xl font-black">Request Timeline</h2>
            </div>
            <div className="space-y-4 p-6">
              <InfoItem
                label="Submitted On"
                value={new Date(request.created_at).toLocaleString()}
                accent="border-[#00A1DE]"
              />
              <InfoItem
                label="Expected Resolution"
                value={new Date(request.due_date).toLocaleDateString()}
                accent="border-[#FAD201]"
              />
              <InfoItem
                label="Service Level Agreement"
                value={`${request.sla_working_days} working days`}
                accent="border-[#20603D]"
              />
              <InfoItem
                label="Last Updated"
                value={new Date(request.updated_at).toLocaleString()}
                accent="border-[#00A1DE]"
              />
            </div>
          </section>
        </div>

        <section className="overflow-hidden rounded-2xl border-2 border-[#FAD201] bg-white shadow-xl">
          <div className="border-b-4 border-[#00A1DE] bg-[#FAD201] px-6 py-5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#20603D]">
              Section 03
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#173042]">
              Update Request Status
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-700">
              Review the request and record its latest progress.
            </p>
          </div>

          <form onSubmit={updateStatus} className="space-y-6 p-6 md:p-8">
            <div>
              <label htmlFor="status" className="mb-2 block text-sm font-extrabold text-[#20603D]">
                New Status
              </label>
              <select
                id="status"
                value={newStatus}
                onChange={(event) => setNewStatus(event.target.value)}
                className="w-full rounded-xl border-2 border-[#00A1DE] bg-blue-50 px-4 py-4 font-bold text-slate-900 outline-none focus:border-[#20603D] focus:ring-4 focus:ring-blue-100"
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="comment" className="mb-2 block text-sm font-extrabold text-[#20603D]">
                Update Comment
              </label>
              <textarea
                id="comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows={4}
                placeholder="Explain why the status is being changed..."
                className="w-full rounded-xl border-2 border-[#00A1DE] bg-slate-50 px-4 py-4 text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#20603D] focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-50 p-4">
              <p className="text-sm font-semibold text-slate-700">
                Current status: <span className="font-black text-[#20603D]">{formatStatus(request.status)}</span>
              </p>
              <button
                type="submit"
                disabled={saving || newStatus === request.status}
                className="rounded-xl border-b-4 border-green-950 bg-[#20603D] px-7 py-4 font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving Changes..." : "✓ Save Status Update"}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border-2 border-[#00A1DE] bg-white shadow-xl">
          <div className="border-b-4 border-[#FAD201] bg-[#00A1DE] px-6 py-5 text-white">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#FAD201]">
              Section 04
            </p>
            <h2 className="mt-1 text-2xl font-black">Status History</h2>
            <p className="mt-1 text-sm text-blue-50">
              A record of changes made to this request by government staff.
            </p>
          </div>

          <div className="p-6 md:p-8">
            {request.status_history && request.status_history.length > 0 ? (
              <div className="space-y-6">
                {request.status_history.map((item, index) => (
                  <div key={item.history_id} className="relative border-l-4 border-[#00A1DE] pb-2 pl-7">
                    <div className="absolute -left-[11px] top-0 h-5 w-5 rounded-full border-4 border-white bg-[#FAD201] shadow" />
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-bold text-blue-900">
                          {formatStatus(item.old_status)}
                        </span>
                        <span className="font-black text-[#20603D]">→</span>
                        <span className={`rounded-lg border px-3 py-2 text-sm font-bold ${statusStyle(item.new_status)}`}>
                          {formatStatus(item.new_status)}
                        </span>
                      </div>
                      <p className="mt-4 text-sm font-bold text-[#20603D]">
                        Changed by: {item.changed_by_name || "Government staff"}
                      </p>
                      {item.comment && (
                        <p className="mt-3 rounded-lg border-l-4 border-[#FAD201] bg-yellow-50 p-3 text-sm leading-6 text-slate-800">
                          {item.comment}
                        </p>
                      )}
                      <p className="mt-3 text-xs font-semibold text-slate-500">
                        {new Date(item.changed_at).toLocaleString()}
                      </p>
                    </div>
                    {index === 0 && (
                      <span className="mt-2 inline-block text-xs font-extrabold uppercase tracking-wider text-[#20603D]">
                        Latest recorded change
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-[#00A1DE] bg-blue-50 px-5 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAD201] text-2xl font-black text-[#20603D]">
                  !
                </div>
                <h3 className="mt-4 text-lg font-black text-[#20603D]">
                  No Status Changes Yet
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  No status changes have been recorded for this request.
                </p>
              </div>
            )}
          </div>
        </section>

        <div className="pb-5 text-center">
          <Link
            href="/clerk/dashboard"
            className="inline-block rounded-xl border-2 border-[#FAD201] bg-[#20603D] px-8 py-4 font-black text-white shadow-lg transition hover:bg-green-900"
          >
            ← Return to Clerk Dashboard
          </Link>
        </div>
      </div>

      <footer className="border-t-4 border-[#FAD201] bg-[#20603D] px-6 py-6 text-center text-sm font-semibold text-white">
        Local Government Service Tracker
        <p className="mt-1 text-xs text-green-100">Serving citizens through better public services.</p>
      </footer>
    </main>
  );
}



export default function ClerkRequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#00A1DE] p-6">
          <div className="rounded-2xl border-t-8 border-[#FAD201] bg-white p-10 text-center shadow-2xl">
            <h1 className="text-xl font-extrabold text-[#20603D]">
              Loading Request
            </h1>
            <p className="mt-2 text-slate-600">
              Please wait while we prepare the request details.
            </p>
          </div>
        </main>
      }
    >
      <ClerkRequestDetailsContent />
    </Suspense>
  );
}
