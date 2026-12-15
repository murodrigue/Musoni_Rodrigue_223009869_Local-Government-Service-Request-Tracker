"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

type TrackingResult = {
  reference: string;
  status: string;
  service_name: string;
  created_at: string;
  is_overdue: boolean;
};

export default function TrackRequestPage() {
  const [reference, setReference] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/api/track/${encodeURIComponent(reference.trim())}/`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("No request was found with that reference number. Please check it and try again.");
        }
        throw new Error("Unable to track your request. Please try again.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const status = result?.status?.replaceAll("_", " ") || "";

  const statusStyle =
    status.toLowerCase() === "completed"
      ? "bg-[#20603D] text-white"
      : status.toLowerCase() === "rejected"
      ? "bg-slate-800 text-white"
      : status.toLowerCase() === "in progress"
      ? "bg-[#00A1DE] text-white"
      : "bg-[#FAD201] text-[#173042]";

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
            href="/"
            className="rounded-full border-2 border-[#FAD201] bg-[#20603D] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#20603D]"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full border-2 border-[#FAD201] bg-[#20603D] px-5 py-2 text-xs font-black uppercase tracking-[0.2em] text-white">
            Public Request Tracking
          </span>

          <h1 className="mt-6 text-4xl font-black leading-tight text-white sm:text-5xl">
            Track Your
            <span className="block text-[#FAD201]">Service Request</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base font-medium leading-7 text-white sm:text-lg">
            Stay informed about your service request. Enter your reference
            number below to check its current progress.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-white shadow-2xl">
          <div className="bg-[#20603D] px-6 py-5 text-white sm:px-8">
            <p className="text-sm font-black uppercase tracking-widest text-[#FAD201]">
              Request lookup
            </p>
            <h2 className="mt-1 text-2xl font-black">
              Find Your Request
            </h2>
            <p className="mt-2 text-sm text-white/90">
              Use the unique reference number provided when you submitted your request.
            </p>
          </div>

          <form onSubmit={handleTrack} className="p-6 sm:p-8">
            <label
              htmlFor="reference"
              className="mb-3 block text-sm font-black uppercase tracking-wide text-[#20603D]"
            >
              Request Reference Number
            </label>

            <input
              id="reference"
              type="text"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="Example: LG-2026-000011"
              required
              className="w-full rounded-xl border-2 border-[#00A1DE] bg-[#F0FAFF] px-5 py-4 text-lg font-bold text-[#173042] outline-none placeholder:font-medium placeholder:text-slate-400 focus:border-[#20603D] focus:ring-4 focus:ring-[#00A1DE]/20"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-xl border-b-4 border-[#17482D] bg-[#20603D] px-6 py-4 text-lg font-black text-white shadow-lg transition hover:bg-[#00A1DE] hover:border-[#0879A5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "SEARCHING FOR YOUR REQUEST..." : "TRACK MY REQUEST →"}
            </button>

            <p className="mt-4 text-center text-xs font-semibold text-slate-500">
              Your reference number helps us locate your request securely.
            </p>
          </form>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-7 rounded-2xl border-4 border-[#FAD201] bg-white p-5 shadow-lg"
          >
            <p className="font-black text-red-700">Request Not Found</p>
            <p className="mt-2 text-sm font-medium text-slate-700">{error}</p>
          </div>
        )}

        {result && (
          <section className="mt-9 overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#20603D] px-6 py-6 text-white sm:px-8">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-[#FAD201]">
                  Tracking result
                </p>
                <h2 className="mt-1 text-2xl font-black">Request Details</h2>
              </div>

              <span className={`rounded-full px-5 py-2 text-sm font-black capitalize shadow ${statusStyle}`}>
                {status}
              </span>
            </div>

            <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
              <div className="rounded-2xl border-l-8 border-[#00A1DE] bg-[#EAF8FE] p-5">
                <p className="text-xs font-black uppercase tracking-wider text-[#0879A5]">
                  Reference Number
                </p>
                <p className="mt-2 break-all text-xl font-black text-[#173042]">
                  {result.reference}
                </p>
              </div>

              <div className="rounded-2xl border-l-8 border-[#FAD201] bg-[#FFF9D9] p-5">
                <p className="text-xs font-black uppercase tracking-wider text-[#806800]">
                  Service Category
                </p>
                <p className="mt-2 text-lg font-black text-[#173042]">
                  {result.service_name}
                </p>
              </div>

              <div className="rounded-2xl border-l-8 border-[#20603D] bg-[#EAF4ED] p-5 sm:col-span-2">
                <p className="text-xs font-black uppercase tracking-wider text-[#20603D]">
                  Submission Date
                </p>
                <p className="mt-2 text-lg font-black text-[#173042]">
                  {new Date(result.created_at).toLocaleDateString()}
                </p>
              </div>

              <div
                className={`rounded-2xl border-2 p-5 sm:col-span-2 ${
                  result.is_overdue
                    ? "border-[#FAD201] bg-[#FFF4B8]"
                    : "border-[#20603D] bg-[#EAF4ED]"
                }`}
              >
                <p className={`font-black ${
                  result.is_overdue ? "text-[#806800]" : "text-[#20603D]"
                }`}>
                  {result.is_overdue ? "Attention: Resolution Date Passed" : "Resolution Time Status"}
                </p>
                <p className="mt-2 text-sm font-semibold leading-6 text-[#173042]">
                  {result.is_overdue
                    ? "This request has passed its expected resolution date. The responsible office should review its progress."
                    : "This request has not passed its expected resolution date."}
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="mt-10 rounded-2xl border-2 border-white/60 bg-[#20603D] p-6 text-center shadow-xl">
          <p className="text-lg font-black text-white">
            Need Government Services?
          </p>
          <p className="mt-2 text-sm font-medium text-white/90">
            Submit a new service request and follow its progress online.
          </p>
          <Link
            href="/submit-request"
            className="mt-5 inline-block rounded-full border-2 border-[#FAD201] bg-[#FAD201] px-7 py-3 font-black text-[#173042] transition hover:bg-white"
          >
            Submit a New Request →
          </Link>
        </div>
      </section>

      <footer className="border-t-4 border-[#FAD201] bg-[#173042] px-6 py-7 text-center">
        <p className="font-black text-white">LOCAL GOVERNMENT SERVICE TRACKER</p>
        <p className="mt-2 text-sm font-medium text-white/70">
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
