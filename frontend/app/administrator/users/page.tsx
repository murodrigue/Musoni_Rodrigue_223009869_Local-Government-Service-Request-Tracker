"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type AdminUser = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  status: string;
  date_joined: string;
};

export default function AdministratorUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/administrator/login");
        return;
      }

      const response = await fetch(
        "http://127.0.0.1:8001/api/accounts/admin/users/",
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (response.status === 401) {
        await supabase.auth.signOut();
        router.replace("/administrator/login");
        return;
      }

      if (response.status === 403) {
        throw new Error("Access denied. Administrator permission is required.");
      }

      if (!response.ok) {
        throw new Error("Unable to load users. Please try again.");
      }

      const data = await response.json();
      setUsers(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function changeStatus(user: AdminUser) {
    const newStatus = user.status === "active" ? "inactive" : "active";

    if (!window.confirm(
      `Are you sure you want to ${newStatus === "active" ? "activate" : "deactivate"} ${user.full_name}?`
    )) return;

    setUpdatingId(user.id);
    setError("");

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/administrator/login");
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:8001/api/accounts/admin/users/${user.id}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update account status.");
      }

      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setUpdatingId("");
    }
  }

  const activeUsers = users.filter((user) => user.status === "active").length;
  const inactiveUsers = users.filter((user) => user.status === "inactive").length;

  return (
    <main className="min-h-screen bg-[#EAF5FA] text-[#173042]">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col bg-[#173042] p-6 text-white md:flex">
          <h1 className="text-2xl font-black">Service Tracker</h1>
          <p className="mt-1 text-xs text-slate-300">Administrator Portal</p>

          <nav className="mt-10 space-y-3">
            <Link href="/administrator/dashboard" className="block rounded-xl px-4 py-3 hover:bg-white/10">
              Dashboard
            </Link>
            <Link href="/administrator/users" className="block rounded-xl border-l-4 border-[#FAD201] bg-[#20603D] px-4 py-3 font-bold">
              User Management
            </Link>
            <Link href="/clerk/dashboard" className="block rounded-xl px-4 py-3 hover:bg-white/10">
              Staff Workspace
            </Link>
            <Link href="/" className="block rounded-xl px-4 py-3 hover:bg-white/10">
              Public Website
            </Link>
          </nav>

          <div className="mt-auto border-t border-white/20 pt-5 text-xs text-slate-300">
            Local Government Service Request Tracker
          </div>
        </aside>

        <section className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#20603D]">ADMINISTRATION</p>
              <h2 className="mt-1 text-3xl font-black">User Management</h2>
              <p className="mt-2 text-sm text-slate-600">
                View registered accounts and manage their access.
              </p>
            </div>

            <button
              onClick={loadUsers}
              disabled={loading}
              className="rounded-xl bg-[#00A1DE] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-[#087FAE] disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh Users"}
            </button>
          </header>

          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">Total Users</p>
              <p className="mt-2 text-3xl font-black">{loading ? "..." : users.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">Active Accounts</p>
              <p className="mt-2 text-3xl font-black text-[#20603D]">{loading ? "..." : activeUsers}</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">Inactive Accounts</p>
              <p className="mt-2 text-3xl font-black text-amber-600">{loading ? "..." : inactiveUsers}</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h3 className="text-lg font-black">Registered Users</h3>
              <p className="mt-1 text-sm text-slate-500">
                Account details retrieved from the system.
              </p>
            </div>

            {loading ? (
              <div className="p-10 text-center text-slate-500">Loading registered users...</div>
            ) : users.length === 0 ? (
              <div className="p-10 text-center text-slate-500">No registered users were returned.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#EEF7F0] text-[#173042]">
                    <tr>
                      <th className="px-5 py-4 font-black">User</th>
                      <th className="px-5 py-4 font-black">Role</th>
                      <th className="px-5 py-4 font-black">Status</th>
                      <th className="px-5 py-4 font-black">Date Joined</th>
                      <th className="px-5 py-4 font-black">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((user) => (
                      <tr key={user.id} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-bold">{user.full_name}</p>
                          <p className="mt-1 text-xs text-slate-500">{user.email}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-[#EAF5FA] px-3 py-1 text-xs font-bold capitalize">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                            user.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-amber-100 text-amber-800"
                          }`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {user.date_joined
                            ? new Date(user.date_joined).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => changeStatus(user)}
                            disabled={updatingId === user.id}
                            className={`rounded-lg px-3 py-2 text-xs font-bold text-white transition disabled:opacity-50 ${
                              user.status === "active"
                                ? "bg-amber-600 hover:bg-amber-700"
                                : "bg-[#20603D] hover:bg-green-800"
                            }`}
                          >
                            {updatingId === user.id
                              ? "Updating..."
                              : user.status === "active"
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <p className="mt-6 text-xs text-slate-500">
            Account status changes are recorded in the system. You cannot deactivate your own administrator account.
          </p>
        </section>
      </div>
    </main>
  );
}
