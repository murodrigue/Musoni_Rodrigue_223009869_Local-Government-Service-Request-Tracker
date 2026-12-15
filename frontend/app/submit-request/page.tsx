"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const API = "http://127.0.0.1:8001/api";

type Category = {
  service_id: number;
  service_name: string;
  description: string;
  sla_working_days: number;
};

type Province = { province_id: number; province_name: string };
type District = { district_id: number; district_name: string };
type Sector = { sector_id: number; sector_name: string };
type Cell = { cell_id: number; cell_name: string };

type PaginatedResponse<T> = {
  results: T[];
  next: string | null;
};

async function fetchAllPages<T>(url: string): Promise<T[]> {
  const allItems: T[] = [];
  let nextUrl: string | null = url;

  while (nextUrl) {
    const response: Response = await fetch(nextUrl);

    if (!response.ok) {
      throw new Error("Unable to load information from the server.");
    }

    const data: PaginatedResponse<T> | T[] = await response.json();

    if (Array.isArray(data)) {
      allItems.push(...data);
      nextUrl = null;
    } else {
      allItems.push(...data.results);
      nextUrl = data.next;
    }
  }

  return allItems;
}

export default function SubmitRequestPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [cells, setCells] = useState<Cell[]>([]);

  const [service, setService] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [sector, setSector] = useState("");
  const [cell, setCell] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [detailedAddress, setDetailedAddress] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadInitialData() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/login");
        return;
      }

      try {
        const [categoryData, provinceData] = await Promise.all([
          fetchAllPages<Category>(`${API}/categories/`),
          fetchAllPages<Province>(`${API}/locations/provinces/`),
        ]);

        setCategories(categoryData);
        setProvinces(provinceData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load form information."
        );
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, [router]);

  async function handleProvinceChange(value: string) {
    setProvince(value);
    setDistrict("");
    setSector("");
    setCell("");
    setDistricts([]);
    setSectors([]);
    setCells([]);
    setError("");

    if (!value) return;

    try {
      const data = await fetchAllPages<District>(
        `${API}/locations/districts/?province_id=${value}`
      );
      setDistricts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load districts.");
    }
  }

  async function handleDistrictChange(value: string) {
    setDistrict(value);
    setSector("");
    setCell("");
    setSectors([]);
    setCells([]);
    setError("");

    if (!value) return;

    try {
      const data = await fetchAllPages<Sector>(
        `${API}/locations/sectors/?district_id=${value}`
      );
      setSectors(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load sectors.");
    }
  }

  async function handleSectorChange(value: string) {
    setSector(value);
    setCell("");
    setCells([]);
    setError("");

    if (!value) return;

    try {
      const data = await fetchAllPages<Cell>(
        `${API}/locations/cells/?sector_id=${value}`
      );
      setCells(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load cells.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !service ||
      !province ||
      !district ||
      !sector ||
      !cell ||
      !title.trim() ||
      !description.trim() ||
      !detailedAddress.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    setSubmitting(true);

    try {
      const { data: sessionData, error: sessionError } =
  await supabase.auth.refreshSession();

if (sessionError || !sessionData.session?.access_token) {
  setError("Your session has expired. Please log in again.");
  router.replace("/login");
  return;
}

const token = sessionData.session.access_token;

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API}/requests/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          service: Number(service),
          cell: Number(cell),
          title: title.trim(),
          description: description.trim(),
          detailed_address: detailedAddress.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object"
            ? Object.entries(result)
                .map(
                  ([key, value]) =>
                    `${key}: ${
                      Array.isArray(value) ? value.join(", ") : value
                    }`
                )
                .join(" | ")
            : "Your request could not be submitted.";

        throw new Error(message);
      }

      setSuccess(
        `Your request was submitted successfully. Reference: ${result.reference}`
      );

      setService("");
      setProvince("");
      setDistrict("");
      setSector("");
      setCell("");
      setTitle("");
      setDescription("");
      setDetailedAddress("");
      setDistricts([]);
      setSectors([]);
      setCells([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldStyle =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-[#00A1DE] focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

  const labelStyle = "mb-2 block text-sm font-semibold text-slate-700";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#00A1DE]" />
          <p className="font-semibold text-slate-600">
            Loading your submission form...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3F7FA]">
      <div className="flex h-1.5 w-full">
        <div className="w-1/3 bg-[#20603D]" />
        <div className="w-1/3 bg-[#FAD201]" />
        <div className="w-1/3 bg-[#00A1DE]" />
      </div>

      <header className="border-b-4 border-[#FAD201] bg-[#00A1DE]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-[#FAD201] bg-[#20603D] text-xl font-black text-white">
              LG
            </div>
            <div>
              <p className="text-sm font-black tracking-tight text-white sm:text-base">
                LOCAL GOVERNMENT
              </p>
              <p className="text-xs font-bold tracking-wide text-[#FFF0A3]">
                SERVICE TRACKER · RWANDA
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-lg border-2 border-white bg-[#FAD201] px-4 py-2.5 text-sm font-black text-[#173042] transition hover:bg-white"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
        <div className="mb-8 rounded-2xl border-b-8 border-[#FAD201] bg-[#20603D] p-7 text-white shadow-lg sm:p-9">
          <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.15em] text-[#FAD201]">
            <span className="h-2 w-2 rounded-full bg-[#20603D]" />
            Citizen services
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            Submit a Service Request
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/95 sm:text-base">
            Report a problem in your community. Provide the service details
            and exact location so the responsible local government team can
            review your request.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_310px]">
          <section className="overflow-hidden rounded-2xl border-2 border-[#00A1DE] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b-4 border-[#00A1DE] bg-[#FAD201] px-6 py-5 sm:px-8">
              <div>
                <h2 className="text-lg font-black text-[#173042]">
                  Request information
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-700">
                  Complete the fields below to send your report.
                </p>
              </div>
              <span className="rounded-md bg-[#20603D] px-3 py-1.5 text-xs font-black text-white">
                NEW REQUEST
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 p-6 sm:p-8">
              {error && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <p className="font-bold">Unable to continue</p>
                  <p className="mt-1">{error}</p>
                </div>
              )}

              {success && (
                <div role="status" className="rounded-lg border border-[#20603D]/30 bg-green-50 p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#20603D] font-bold text-white">
                      ✓
                    </span>
                    <div>
                      <h3 className="font-bold text-[#20603D]">
                        Request submitted successfully
                      </h3>
                      <p className="mt-2 break-words text-sm text-slate-700">
                        {success}
                      </p>
                      <p className="mt-2 text-xs text-slate-600">
                        Keep your reference number to track the progress of your request.
                      </p>
                      <Link
                        href="/track"
                        className="mt-3 inline-block font-bold text-[#007EAD] hover:underline"
                      >
                        Track your request →
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              <section>
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00A1DE] font-bold text-white">
                    01
                  </span>
                  <div>
                    <h3 className="font-bold text-[#173042]">
                      Service details
                    </h3>
                    <p className="text-xs font-medium text-slate-700">
                      Describe the service problem
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelStyle}>
                      Service category <span className="text-red-600">*</span>
                    </label>
                    <select
                      className={fieldStyle}
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      required
                    >
                      <option value="">Choose a service category</option>
                      {categories.map((item) => (
                        <option key={item.service_id} value={item.service_id}>
                          {item.service_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Request title <span className="text-red-600">*</span>
                    </label>
                    <input
                      className={fieldStyle}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Damaged street lighting near my home"
                      maxLength={200}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Description <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      className={fieldStyle}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Explain the problem, when it started and how it affects the community..."
                      rows={5}
                      required
                    />
                    <p className="mt-2 text-xs text-slate-400">
                      Provide enough information to help the responsible team understand the issue.
                    </p>
                  </div>
                </div>
              </section>

              <div className="h-px bg-slate-200" />

              <section>
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#20603D] font-bold text-white">
                    02
                  </span>
                  <div>
                    <h3 className="font-bold text-[#173042]">
                      Problem location
                    </h3>
                    <p className="text-xs font-medium text-slate-700">
                      Select the administrative location in Rwanda
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelStyle}>
                      Province <span className="text-red-600">*</span>
                    </label>
                    <select
                      className={fieldStyle}
                      value={province}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      required
                    >
                      <option value="">Select province</option>
                      {provinces.map((item) => (
                        <option key={item.province_id} value={item.province_id}>
                          {item.province_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      District <span className="text-red-600">*</span>
                    </label>
                    <select
                      className={fieldStyle}
                      value={district}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      disabled={!province}
                      required
                    >
                      <option value="">Select district</option>
                      {districts.map((item) => (
                        <option key={item.district_id} value={item.district_id}>
                          {item.district_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Sector <span className="text-red-600">*</span>
                    </label>
                    <select
                      className={fieldStyle}
                      value={sector}
                      onChange={(e) => handleSectorChange(e.target.value)}
                      disabled={!district}
                      required
                    >
                      <option value="">Select sector</option>
                      {sectors.map((item) => (
                        <option key={item.sector_id} value={item.sector_id}>
                          {item.sector_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Cell <span className="text-red-600">*</span>
                    </label>
                    <select
                      className={fieldStyle}
                      value={cell}
                      onChange={(e) => setCell(e.target.value)}
                      disabled={!sector}
                      required
                    >
                      <option value="">Select cell</option>
                      {cells.map((item) => (
                        <option key={item.cell_id} value={item.cell_id}>
                          {item.cell_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-5">
                  <label className={labelStyle}>
                    Detailed address <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    className={fieldStyle}
                    value={detailedAddress}
                    onChange={(e) => setDetailedAddress(e.target.value)}
                    placeholder="Street, village, house number or nearby landmark..."
                    rows={3}
                    required
                  />
                </div>
              </section>

              <div className="rounded-xl border-2 border-[#FAD201] border-l-8 bg-[#FFF2B8] p-5">
                <p className="text-sm font-bold text-[#554700]">
                  Before submitting
                </p>
                <p className="mt-1 text-xs leading-5 text-[#665B27]">
                  Please check that your information and location are correct.
                  Your unique reference number and expected completion date
                  will be generated automatically.
                </p>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg border-b-4 border-[#20603D] bg-[#00A1DE] px-6 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#0089BD] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Submitting your request..." : "Submit Service Request →"}
                </button>
                <p className="mt-3 text-center text-xs font-medium text-slate-700">
                  All fields marked with <span className="font-bold text-red-600">*</span> are required.
                </p>
              </div>
            </form>
          </section>

          <aside className="space-y-5">
            <div className="overflow-hidden rounded-2xl border-b-8 border-[#FAD201] bg-[#00A1DE] shadow-lg">
              <div className="h-1.5 bg-[#FAD201]" />
              <div className="p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-white/80">
                  Your community matters
                </p>
                <h2 className="mt-3 text-2xl font-black leading-tight">
                  Help improve services in your community.
                </h2>
                <p className="mt-3 text-sm leading-6 text-white/90">
                  Your report helps local government teams identify problems
                  and take appropriate action.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#FAD201] bg-[#FFF9DF] p-6 shadow-md">
              <h3 className="font-bold text-[#173042]">
                How it works
              </h3>

              <div className="mt-5 space-y-5">
                <div className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00A1DE] text-sm font-bold text-white">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Submit your report
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Complete the form with accurate information.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAD201] text-sm font-black text-[#173042]">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Receive a reference
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Your request receives a unique tracking number.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#20603D] text-sm font-bold text-white">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Follow progress
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Check your request status through the tracker.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#FAD201] bg-[#FFF9DF] p-6 shadow-md">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#20603D]" />
                <h3 className="font-bold text-[#173042]">
                  Need assistance?
                </h3>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Make sure you provide the correct location and a clear
                description of the problem before submitting.
              </p>
              <Link
                href="/track"
                className="mt-4 inline-block text-sm font-bold text-[#007EAD] hover:underline"
              >
                Track an existing request →
              </Link>
            </div>
          </aside>
        </div>

        <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs font-medium text-slate-700">
          <span className="font-semibold text-[#20603D]">Local Government Service Tracker</span>
          {" "}· Rwanda · © 2026
        </footer>
      </div>
    </main>
  );
}

