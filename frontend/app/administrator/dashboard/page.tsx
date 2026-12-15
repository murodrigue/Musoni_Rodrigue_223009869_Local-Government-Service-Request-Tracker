"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Overview = {
  users: {
    total: number;
    citizens: number;
    clerks: number;
    administrators: number;
    active: number;
    inactive: number;
  };
  requests: {
    total: number;
    pending: number;
    under_review: number;
    in_progress: number;
    completed: number;
    rejected: number;
  };
};

const API_URL = "http://127.0.0.1:8001/api/accounts/admin/overview/";

function StatCard({
  title,
  value,
  description,
  color,
  icon,
  loading,
}: {
  title: string;
  value: number;
  description: string;
  color: string;
  icon: string;
  loading: boolean;
}) {
  return (
    <div className={`overflow-hidden rounded-2xl border-2 ${color} bg-white shadow-lg`}>
      <div className={`h-2 ${color.replace("border-", "bg-")}`} />
      <div className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-[#173042]">{title}</p>
          <span className="text-2xl">{icon}</span>
        </div>
        <p className="mt-3 text-4xl font-black text-[#173042]">
          {loading ? "—" : value}
        </p>
        <p className="mt-2 text-xs font-semibold text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function AdministratorDashboardPage() {
  const router = useRouter();

  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);
  const [fullName, setFullName] = useState("Administrator");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    setAccessDenied(false);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        router.push("/administrator/login");
        return;
      }

      setFullName(
        session.user.user_metadata?.full_name ||
        session.user.email?.split("@")[0] ||
        "Administrator"
      );

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (response.status === 401) {
        await supabase.auth.signOut();
        router.push("/administrator/login");
        return;
      }

      if (response.status === 403) {
        setAccessDenied(true);
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load administrator statistics.");
      }

      const data = (await response.json()) as Overview;
      setOverview(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/administrator/login");
  }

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
              This dashboard is only available to active authorized administrators.
            </p>
            <Link
              href="/administrator/login"
              className="mt-6 inline-block rounded-xl bg-[#20603D] px-6 py-3 font-bold text-white hover:bg-[#00A1DE]"
            >
              Administrator Login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const users = overview?.users;
  const requests = overview?.requests;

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
              Administrator Workspace
            </p>
          </div>

          <nav className="flex-1 space-y-3 px-4 py-5">
            <Link
              href="/administrator/dashboard"
              className="block rounded-xl border-l-4 border-[#FAD201] bg-[#20603D] px-4 py-4 font-black shadow-lg"
            >
              📊 Dashboard
            </Link>

            <Link
              href="/administrator/users"
              className="block rounded-xl border border-white/20 bg-white/10 px-4 py-4 font-semibold text-white/90 transition hover:border-[#FAD201] hover:bg-[#20603D]"
            >
              👥 User Management
            </Link>

            <Link
              href="#requests"
              className="block rounded-xl border border-white/20 bg-white/10 px-4 py-4 font-semibold text-white/90 transition hover:border-[#FAD201] hover:bg-[#20603D]"
            >
              📋 Request Overview
            </Link>

            <Link
              href="/clerk/dashboard"
              className="block rounded-xl border border-white/20 bg-white/10 px-4 py-4 font-semibold text-white/90 transition hover:border-[#FAD201] hover:bg-[#20603D]"
            >
              🗂️ Staff Requests Workspace
            </Link>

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
                  Authorized Administrator
                </p>
              </div>
            </div>

            <button
              onClick={handleSignOut}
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
                  Administrator Portal / Dashboard
                </p>
                <h1 className="mt-1 text-2xl font-black">
                  Administrator Dashboard
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold">
                  Welcome, {fullName}
                </span>
                <button
                  onClick={handleSignOut}
                  className="rounded-full border-2 border-[#FAD201] bg-[#20603D] px-5 py-2.5 text-sm font-black text-white transition hover:bg-white hover:text-[#20603D]"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8">
            <section className="overflow-hidden rounded-3xl border-4 border-[#FAD201] bg-[#20603D] p-7 text-white shadow-xl sm:p-9">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#FAD201]">
                System Administration Workspace
              </p>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Welcome to the Administrator Portal
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-white/90">
                Monitor registered users, oversee community service requests
                and review the overall performance of the local government
                service system.
              </p>
              <div className="mt-6 inline-flex rounded-full border-2 border-[#FAD201] bg-[#00A1DE] px-5 py-2 text-sm font-black">
                System Management Portal
              </div>
            </section>

            {error && (
              <div className="rounded-2xl border-2 border-red-300 bg-white p-5 text-red-700 shadow">
                <p className="font-black">Unable to Load Dashboard</p>
                <p className="mt-1 text-sm">{error}</p>
                <button
                  onClick={loadOverview}
                  className="mt-4 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-800"
                >
                  Try Again
                </button>
              </div>
            )}

            <section id="users">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-black text-[#173042]">
                  User Statistics
                </h3>
                <span className="rounded-full border border-[#00A1DE] bg-white px-4 py-2 text-xs font-bold text-[#0879A5]">
                  Live dashboard data
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard title="Total Users" value={users?.total ?? 0} description="All registered accounts" color="border-[#00A1DE]" icon="👥" loading={loading} />
                <StatCard title="Citizens" value={users?.citizens ?? 0} description="Registered citizen accounts" color="border-[#20603D]" icon="🧑" loading={loading} />
                <StatCard title="Clerks" value={users?.clerks ?? 0} description="Registered clerk accounts" color="border-[#FAD201]" icon="🧑‍💼" loading={loading} />
                <StatCard title="Administrators" value={users?.administrators ?? 0} description="Administrator accounts" color="border-[#00A1DE]" icon="🛡️" loading={loading} />
                <StatCard title="Active Users" value={users?.active ?? 0} description="Accounts currently active" color="border-[#20603D]" icon="✅" loading={loading} />
                <StatCard title="Inactive Users" value={users?.inactive ?? 0} description="Accounts currently inactive" color="border-[#FAD201]" icon="⏸️" loading={loading} />
              </div>
            </section>

            <section id="requests">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-black text-[#173042]">
                  Service Request Statistics
                </h3>
                <span className="rounded-full border border-[#20603D] bg-white px-4 py-2 text-xs font-bold text-[#20603D]">
                  System-wide summary
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard title="Total Requests" value={requests?.total ?? 0} description="All submitted service requests" color="border-[#00A1DE]" icon="📋" loading={loading} />
                <StatCard title="Pending" value={requests?.pending ?? 0} description="Awaiting review" color="border-[#FAD201]" icon="⏳" loading={loading} />
                <StatCard title="Under Review" value={requests?.under_review ?? 0} description="Currently being reviewed" color="border-[#00A1DE]" icon="🔎" loading={loading} />
                <StatCard title="In Progress" value={requests?.in_progress ?? 0} description="Work currently in progress" color="border-[#00A1DE]" icon="⚙️" loading={loading} />
                <StatCard title="Completed" value={requests?.completed ?? 0} description="Successfully completed requests" color="border-[#20603D]" icon="✅" loading={loading} />
                <StatCard title="Rejected" value={requests?.rejected ?? 0} description="Requests that were rejected" color="border-[#FAD201]" icon="✖️" loading={loading} />
              </div>
            </section>

            <section className="rounded-3xl border-2 border-[#00A1DE] bg-white p-6 shadow-lg">
              <h3 className="text-lg font-black text-[#173042]">
                Administrator Responsibilities
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#EAF8FE] p-4">
                  <p className="font-black text-[#0879A5]">User Oversight</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Monitor citizen, clerk and administrator account totals.
                  </p>
                </div>
                <div className="rounded-xl bg-[#F0F7F1] p-4">
                  <p className="font-black text-[#20603D]">Service Monitoring</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Review service request totals and their current statuses.
                  </p>
                </div>
              </div>
            </section>

            <footer className="rounded-2xl border-t-4 border-[#FAD201] bg-[#20603D] px-5 py-6 text-center text-white">
              <p className="font-black">LOCAL GOVERNMENT SERVICE TRACKER</p>
              <p className="mt-2 text-xs font-medium text-white/70">
                Administrator Portal · Supporting better public service delivery
              </p>
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}

