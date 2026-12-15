
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const started = useRef(false);
  const [message, setMessage] = useState("Confirming your email address...");
  const [error, setError] = useState("");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function completeRegistration() {
      try {
        const code = new URLSearchParams(window.location.search).get("code");

        if (!code) {
          throw new Error("The confirmation link is invalid or has expired.");
        }

        const { data, error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);

        if (exchangeError) throw exchangeError;

        const session = data.session;

        if (!session?.access_token) {
          throw new Error("We could not establish your login session.");
        }

        const fullName =
          data.user.user_metadata?.full_name?.trim() || "";

        if (!fullName) {
          throw new Error("Your full name is missing. Please contact support.");
        }

        setMessage("Saving your citizen profile...");

        const response = await fetch(
          "http://127.0.0.1:8001/api/accounts/register/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ full_name: fullName }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || result.detail ||
            "Your profile could not be saved."
          );
        }

        setMessage(
          "Your email is confirmed and your citizen profile is ready. You can now log in."
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      }
    }

    completeRegistration();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-4 text-5xl">🏛️</div>

        <h1 className="mb-4 text-2xl font-extrabold text-slate-900">
          Email confirmation
        </h1>

        {error ? (
          <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <p role="status" className="rounded-lg bg-sky-50 p-4 text-sm text-sky-800">
            {message}
          </p>
        )}

        {!error && message.startsWith("Your email is confirmed") && (
          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-sky-600 px-6 py-3 font-bold text-white hover:bg-sky-700"
          >
            Continue to login
          </Link>
        )}

        {error && (
          <Link href="/register" className="mt-6 inline-block font-semibold text-sky-700 hover:underline">
            Return to registration
          </Link>
        )}
      </section>
    </main>
  );
}
