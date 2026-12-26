
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }

      const response = await fetch("/api/auth/check", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.isAdmin) {
        await supabase.auth.signOut();
        setError("You are not authorized as a CloudSentry administrator.");
        setLoading(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050914] px-4 py-10 text-slate-100">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-400/10 text-3xl text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.15)]">
            ◈
          </div>

          <h1 className="text-3xl font-black tracking-wide text-white">
            CLOUD<span className="text-cyan-400">SENTRY</span>
          </h1>

          <p className="mt-2 text-[10px] tracking-[0.3em] text-slate-500">
            SECURITY COMMAND CENTER
          </p>
        </div>

        <div className="rounded-2xl border border-cyan-500/15 bg-[#0a1323] p-7 shadow-2xl shadow-black/30 sm:p-9">
          <div className="mb-7">
            <p className="text-[10px] font-bold tracking-[0.2em] text-cyan-400">
              ADMINISTRATOR ACCESS
            </p>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Welcome Back
            </h2>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Sign in to access your security monitoring dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Administrator Email
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@cloudsentry.com"
                className="w-full rounded-xl border border-slate-700 bg-[#080f1d] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Password
              </label>

              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-700 bg-[#080f1d] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-cyan-400 py-3 text-sm font-bold text-[#04111d] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "AUTHENTICATING..." : "SIGN IN"}
            </button>
          </form>

          <div className="mt-7 border-t border-slate-800 pt-5 text-center">
            <p className="text-[9px] tracking-wider text-slate-600">
              RESTRICTED ACCESS // AUTHORIZED PERSONNEL ONLY
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-[9px] tracking-wider text-slate-600">
          CLOUDSENTRY SECURITY SYSTEM
        </p>
      </div>
    </div>
  );
}
