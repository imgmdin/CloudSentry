
"use client";

import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050914] px-4 text-slate-100">
      <div className="w-full max-w-lg rounded-2xl border border-red-500/20 bg-[#0a1323] p-8 text-center shadow-2xl shadow-black/30">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-4xl text-red-400">
          !
        </div>

        <p className="text-[10px] font-bold tracking-[0.3em] text-red-400">
          SECURITY ALERT
        </p>

        <h1 className="mt-3 text-3xl font-black tracking-wide text-white">
          ACCESS DENIED
        </h1>

        <p className="mt-4 text-sm leading-6 text-slate-400">
          Your account is not authorized to access the CloudSentry Security
          Command Center. Please contact the system administrator if you
          believe this is a mistake.
        </p>

        <div className="mt-8 rounded-xl border border-red-500/10 bg-red-500/5 p-4">
          <p className="text-[10px] tracking-widest text-red-300">
            UNAUTHORIZED ACCESS ATTEMPT
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Restricted system // Administrator access only
          </p>
        </div>

        <Link
          href="/login"
          className="mt-7 inline-flex rounded-xl bg-cyan-400 px-7 py-3 text-sm font-bold text-[#04111d] transition hover:bg-cyan-300"
        >
          RETURN TO LOGIN
        </Link>

        <p className="mt-8 text-[9px] tracking-wider text-slate-600">
          CLOUDSENTRY // SECURITY OPERATIONS
        </p>
      </div>
    </main>
  );
}
