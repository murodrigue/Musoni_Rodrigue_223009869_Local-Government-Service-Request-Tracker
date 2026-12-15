
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    let loginSucceeded = false;

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      if (!data.session) {
        throw new Error("Login could not be completed. Please try again.");
      }

      const fullName =
        data.user.user_metadata?.full_name?.trim() || "";

      if (!fullName) {
        throw new Error(
          "Your account profile is incomplete. Please contact support."
        );
      }

      const response = await fetch(
        "http://127.0.0.1:8001/api/accounts/register/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.session.access_token}`,
          },
          body: JSON.stringify({ full_name: fullName }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.detail ||
            "Unable to verify your citizen account."
        );
      }

      if (result.role !== "citizen") {
        throw new Error(
          "Access denied. This login page is for registered Citizens only."
        );
      }

      loginSucceeded = true;
      router.push("/dashboard");
    } catch (err) {
      if (!loginSucceeded) {
        await supabase.auth.signOut();
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#00A1DE] px-4 py-12">
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#FAD201]/40 blur-3xl" />
      <div className="absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-[#20603D]/60 blur-3xl" />

      <div className="absolute left-0 top-0 flex h-3 w-full">
        <div className="w-1/3 bg-[#20603D]" />
        <div className="w-1/3 bg-[#FAD201]" />
        <div className="w-1/3 bg-white" />
      </div>

      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#FAD201] bg-[#20603D] text-3xl shadow-lg">
            🏛️
          </span>
          <span className="text-xl font-black text-white">
            LOCAL SERVICE
            <span className="block text-sm font-black tracking-[0.25em] text-[#FAD201]">
              TRACKER
            </span>
          </span>
        </Link>

        <section className="overflow-hidden rounded-3xl border-t-8 border-[#FAD201] bg-white p-7 shadow-2xl sm:p-9">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00A1DE]/15 text-3xl">
              👤
            </div>

            <p className="mb-2 text-sm font-black uppercase tracking-widest text-[#20603D]">
              Citizen portal
            </p>

            <h1 className="text-3xl font-black text-[#173042]">
              Welcome back
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Log in to manage and track your service requests.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border-l-4 border-red-600 bg-red-50 p-3 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-bold text-[#173042]">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-[#F5FAFC] px-4 py-3 text-[#173042] outline-none focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/20"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-bold text-[#173042]">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 bg-[#F5FAFC] px-4 py-3 text-[#173042] outline-none focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-5 py-3.5 font-black text-white shadow-lg hover:bg-[#0089BD] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Verifying your account..." : "Log in →"}
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-[#FFF4B8] p-4 text-center">
            <p className="font-bold text-[#173042]">Your community. Your voice.</p>
            <p className="mt-1 text-xs text-slate-700">
              Access your account and stay informed about local services.
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link href="/register" className="font-black text-[#0088BD] hover:text-[#20603D] hover:underline">
              Create an account
            </Link>
          </p>

          <p className="mt-4 text-center text-sm text-slate-600">
            Are you an Administrator?{" "}
            <Link href="/administrator/login" className="font-black text-[#20603D] hover:text-[#00A1DE] hover:underline">
              Administrator Login
            </Link>
          </p>

          <p className="mt-4 text-center text-sm text-slate-600">
            Are you a Clerk?{" "}
            <Link href="/clerk/login" className="font-black text-[#0088BD] hover:text-[#20603D] hover:underline">
              Clerk Login
            </Link>
          </p>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center">
            <Link href="/" className="text-sm font-bold text-[#20603D] hover:text-[#00A1DE]">
              ← Back to Home
            </Link>
          </div>
        </section>

        <p className="mt-6 text-center text-xs font-semibold text-white">
          Rwanda · Local Government Service Tracker
        </p>
      </div>
    </main>
  );
}

