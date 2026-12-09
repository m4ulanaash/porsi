"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import {
  signInWithGoogleAction,
  signInWithPasswordAction,
  signUpWithPasswordAction,
} from "@/actions/auth";

export function AuthForm({
  mode,
  initialAlert,
}: {
  mode: "login" | "register";
  initialAlert?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(initialAlert ?? null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const action =
        mode === "login" ? signInWithPasswordAction : signUpWithPasswordAction;
      const res = await action(formData);
      if (res && !res.ok) {
        setError(res.error ?? "Terjadi kesalahan autentikasi.");
      } else if (res && res.message) {
        setSuccessMsg(res.message);
      }
    });
  }

  function handleGoogle() {
    setError(null);
    startTransition(async () => {
      const res = await signInWithGoogleAction();
      if (res && !res.ok) {
        setError(res.error ?? "Gagal memulai login Google.");
      }
    });
  }

  return (
    <div className="card-modern w-full max-w-md rounded-3xl p-8">
      <div className="mb-6">
        <p className="mb-1.5 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
          {mode === "login" ? "Selamat Datang Kembali" : "Mulai Bersama PORSI"}
        </p>
        <h1
          className="text-3xl font-medium leading-tight text-[#111827] dark:text-white"
          style={{ letterSpacing: "-0.03em" }}
        >
          {mode === "login"
            ? "Masuk ke Akun PORSI"
            : "Buat Akun PORSI Gratis"}
        </h1>
        <p className="mt-2 text-sm text-black/60 dark:text-slate-400">
          {mode === "login"
            ? "Lanjutkan disiplin alokasi pos keuangan Anda."
            : "Setup pos keuangan & indikator investasi kurang dari 30 detik."}
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-300" />
          <span>{error}</span>
        </div>
      ) : null}

      {successMsg ? (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-brand-cyan bg-brand-cyan/15 p-3.5 text-sm text-brand-cyan"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
          <span>{successMsg}</span>
        </div>
      ) : null}

      <button
        type="button"
        disabled={isPending}
        onClick={handleGoogle}
        className="flex w-full items-center justify-center gap-2.5 rounded-full border border-black/12 bg-[#FFFFFF]/95 px-5 py-3 text-sm font-medium text-slate-900 transition-all duration-200 hover:border-[#272D73]/40 hover:bg-[#FFFFFF] disabled:opacity-60 dark:border-white/20 dark:bg-[#162033] dark:text-[#F8FAFC] dark:hover:border-[#06B6D4]/60 dark:hover:bg-[#1E293B]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24A7.18 7.18 0 0 1 4.91 12c0-.78.14-1.54.37-2.24V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.93.46 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        Lanjutkan dengan Google
      </button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          atau dengan email
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none focus:ring-2 focus:ring-brand-cyan/25"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Kata Sandi
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            placeholder="Minimal 6 karakter"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none focus:ring-2 focus:ring-brand-cyan/25"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="porsi-btn-interactive flex w-full items-center justify-center gap-2 rounded-full bg-[#272D73] px-6 py-3 text-sm font-medium text-white hover:bg-[#1A1F54] disabled:opacity-60 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {mode === "login" ? "Masuk Sekarang" : "Daftar & Mulai Onboarding"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-semibold text-brand-indigo hover:text-brand-cyan-dark"
            >
              Daftar gratis
            </Link>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-semibold text-brand-indigo hover:text-brand-cyan-dark"
            >
              Masuk di sini
            </Link>
          </>
        )}
      </p>

      <p className="mt-4 text-center text-xs text-slate-400">
        Dengan menggunakan PORSI, Anda menyetujui{" "}
        <Link href="/terms" className="underline hover:text-slate-600">
          Ketentuan & Disclaimer
        </Link>{" "}
        serta{" "}
        <Link href="/privacy" className="underline hover:text-slate-600">
          Kebijakan Privasi
        </Link>
        .
      </p>
    </div>
  );
}
