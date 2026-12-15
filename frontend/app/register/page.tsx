"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: "http://localhost:3000/auth/callback",
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      if (!data.user) {
        throw new Error("Your account could not be created. Please try again.");
      }

      if (data.session?.access_token) {
        const response = await fetch(
          "http://127.0.0.1:8001/api/accounts/register/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${data.session.access_token}`,
            },
            body: JSON.stringify({
              full_name: fullName.trim(),
            }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error ||
              result.detail ||
              "Your account was created, but your profile could not be saved."
          );
        }

        setMessage(
          "Your citizen account has been created successfully. You can now log in."
        );
      } else {
        setMessage(
          "Your registration was received. Please check your email to confirm your account, then log in."
        );
      }

      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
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
              📝
            </div>

            <p className="mb-2 text-sm font-black uppercase tracking-widest text-[#20603D]">
              Citizen registration
            </p>

            <h1 className="text-3xl font-black text-[#173042]">
              Create your account
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Join us and help improve services in your community.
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

          {message && (
            <div
              role="status"
              className="mb-5 rounded-xl border-l-4 border-[#20603D] bg-green-50 p-3 text-sm font-medium text-[#20603D]"
            >
              {message}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label htmlFor="fullName" className="mb-2 block text-sm font-bold text-[#173042]">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                required
                maxLength={150}
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-300 bg-[#F5FAFC] px-4 py-3 text-[#173042] placeholder:text-slate-400 outline-none focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/20"
              />
            </div>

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
                className="w-full rounded-xl border border-slate-300 bg-[#F5FAFC] px-4 py-3 text-[#173042] placeholder:text-slate-400 outline-none focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/20"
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
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-slate-300 bg-[#F5FAFC] px-4 py-3 text-[#173042] placeholder:text-slate-400 outline-none focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/20"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-bold text-[#173042]">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter your password again"
                className="w-full rounded-xl border border-slate-300 bg-[#F5FAFC] px-4 py-3 text-[#173042] placeholder:text-slate-400 outline-none focus:border-[#00A1DE] focus:ring-4 focus:ring-[#00A1DE]/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl border-b-4 border-[#20603D] bg-[#00A1DE] px-5 py-3.5 font-black text-white shadow-lg hover:bg-[#0089BD] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account →"}
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-[#FFF4B8] p-4 text-center">
            <p className="font-bold text-[#173042]">Together, we improve our communities.</p>
            <p className="mt-1 text-xs text-slate-700">
              Register to submit and follow your local service requests.
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link href="/login" className="font-black text-[#0088BD] hover:text-[#20603D] hover:underline">
              Log in
            </Link>
          </p>
        </section>

        <p className="mt-6 text-center text-xs font-semibold text-white">
          Rwanda · Local Government Service Tracker
        </p>
      </div>
    </main>
  );
}
