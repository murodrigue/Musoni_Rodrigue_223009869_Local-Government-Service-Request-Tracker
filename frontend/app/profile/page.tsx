"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface Profile {
  full_name: string;
  email: string;
  role: string;
  status: string;
}

async function readApiResponse(response: Response) {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      `Server returned HTML or invalid JSON (HTTP ${response.status}): ${text.slice(0, 300)}`
    );
  }
}
export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error: authError } =
        await supabase.auth.getSession();

      if (authError || !data.session) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${apiUrl}/api/accounts/profile/`,
        {
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
          },
        }
      );

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      const result = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Unable to load your profile.");
      }

      setProfile(result);
      setFullName(result.full_name);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const { data, error: authError } =
        await supabase.auth.getSession();

      if (authError || !data.session) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${apiUrl}/api/accounts/profile/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ full_name: fullName.trim() }),
        }
      );

      const result = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Unable to update your profile.");
      }

      setProfile(result);
      setFullName(result.full_name);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#EAF5FA]">
        <div className="rounded-2xl border-t-4 border-[#FAD201] bg-[#F8FAF8] px-10 py-8 text-center shadow-xl">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#00A1DE]/20 border-t-[#20603D]" />
          <p className="font-bold text-[#173042]">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#EAF5FA] px-4">
        <div className="w-full max-w-md rounded-2xl border-t-4 border-[#FAD201] bg-[#F8FAF8] p-8 text-center shadow-lg">
          <h1 className="text-xl font-black text-[#173042]">
            Unable to load profile
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            {error || "Please try again."}
          </p>
          <button
            onClick={loadProfile}
            className="mt-6 rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-6 py-3 font-black text-white transition hover:bg-[#0089BD]"
          >
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="mt-4 block text-sm font-bold text-[#20603D] hover:underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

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

            <div className="space-y-2 text-sm font-semibold text-white/90">
              <Link
                href="/dashboard"
                className="block rounded-xl px-4 py-3 transition hover:bg-white/15"
              >
                <span className="mr-3">▦</span>
                Dashboard
              </Link>

              <Link
                href="/my-requests"
                className="block rounded-xl px-4 py-3 transition hover:bg-white/15"
              >
                <span className="mr-3">📋</span>
                My Requests
              </Link>

              <Link
                href="/submit-request"
                className="block rounded-xl px-4 py-3 transition hover:bg-white/15"
              >
                <span className="mr-3">➕</span>
                Submit Request
              </Link>

              <Link
                href="/track"
                className="block rounded-xl px-4 py-3 transition hover:bg-white/15"
              >
                <span className="mr-3">🔎</span>
                Track Request
              </Link>

              <Link
                href="/notifications"
                className="block rounded-xl px-4 py-3 transition hover:bg-white/15"
              >
                <span className="mr-3">🔔</span>
                Notifications
              </Link>

              <Link
                href="/profile"
                className="block rounded-xl border-l-4 border-[#FAD201] bg-[#20603D] px-4 py-3 font-bold text-white shadow-lg"
              >
                <span className="mr-3">👤</span>
                My Profile
              </Link>
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-5xl space-y-7">
            <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-b-4 border-[#FAD201] bg-[#20603D] p-6 text-white shadow-lg">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-white/70">
                  Citizen account
                </p>
                <h1 className="mt-2 text-3xl font-black">
                  My Profile
                </h1>
                <p className="mt-2 text-sm text-white/80">
                  View and manage your personal account information.
                </p>
              </div>

              <Link
                href="/dashboard"
                className="inline-flex rounded-xl border-2 border-[#FAD201] bg-[#00A1DE] px-5 py-3 text-sm font-black text-white transition hover:bg-[#0089BD]"
              >
                ← Dashboard
              </Link>
            </header>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-[#20603D]/30 bg-[#20603D]/10 p-4 text-sm font-bold text-[#20603D]">
                ✓ {success}
              </div>
            )}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAF8] shadow-md">
              <div className="flex h-2">
                <div className="w-1/3 bg-[#20603D]" />
                <div className="w-1/3 bg-[#FAD201]" />
                <div className="w-1/3 bg-[#00A1DE]" />
              </div>

              <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[#FAD201] bg-[#20603D] text-4xl text-white shadow-lg">
                  👤
                </div>

                <div className="min-w-0">
                  <h2 className="break-words text-2xl font-black text-[#173042]">
                    {profile.full_name}
                  </h2>
                  <p className="mt-1 break-all text-sm text-slate-600">
                    {profile.email}
                  </p>
                  <span className="mt-3 inline-flex rounded-full bg-[#20603D]/10 px-3 py-1 text-xs font-black capitalize text-[#20603D]">
                    {profile.role}
                  </span>
                </div>

                <div className="sm:ml-auto">
                  <span className={`inline-flex rounded-full px-4 py-2 text-xs font-black capitalize ${
                    profile.status === "active"
                      ? "bg-[#20603D]/10 text-[#20603D]"
                      : "bg-[#FAD201]/30 text-[#765E00]"
                  }`}>
                    ● {profile.status}
                  </span>
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#00A1DE] bg-[#F8FAF8] p-6 shadow-md lg:col-span-2">
                <h2 className="text-xl font-black text-[#173042]">
                  Personal information
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  You can update your full name. Your email and account role are protected.
                </p>

                <form onSubmit={saveProfile} className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="full_name"
                      className="mb-2 block text-sm font-black text-[#173042]"
                    >
                      Full name
                    </label>
                    <input
                      id="full_name"
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      maxLength={150}
                      required
                      className="w-full rounded-xl border-2 border-slate-200 bg-[#F1F5F2] px-4 py-3 text-sm font-semibold text-[#173042] outline-none transition placeholder:text-slate-400 focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/10"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-black text-[#173042]"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={profile.email}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-[#E9EEEA] px-4 py-3 text-sm font-semibold text-slate-600"
                    />
                    <p className="mt-2 text-xs text-slate-500">
                      Email address cannot be changed here.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={saving || !fullName.trim()}
                      className="inline-flex items-center justify-center rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-6 py-3 text-sm font-black text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#0089BD] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFullName(profile.full_name);
                        setError("");
                        setSuccess("");
                      }}
                      className="inline-flex items-center justify-center rounded-xl border-2 border-[#20603D] bg-[#F1F5F2] px-6 py-3 text-sm font-black text-[#20603D] transition hover:bg-[#20603D] hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>

              <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#20603D] bg-[#F8FAF8] p-6 shadow-md">
                <h2 className="text-lg font-black text-[#173042]">
                  Account information
                </h2>

                <div className="mt-6 space-y-5">
                  <div className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#20603D]/10 text-xl">
                      🔐
                    </span>
                    <div>
                      <p className="text-sm font-black text-[#173042]">
                        Account role
                      </p>
                      <p className="mt-1 text-sm capitalize text-slate-600">
                        {profile.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00A1DE]/10 text-xl">
                      ✓
                    </span>
                    <div>
                      <p className="text-sm font-black text-[#173042]">
                        Account status
                      </p>
                      <p className="mt-1 text-sm capitalize text-slate-600">
                        {profile.status}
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

            <footer className="pb-4 text-center text-xs font-medium text-slate-500">
              © 2026 Local Government Service Tracker. Serving communities across Rwanda.
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}

