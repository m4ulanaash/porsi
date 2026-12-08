"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  Plus,
  ReceiptText,
  Settings,
  Sparkles,
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { AmbientFinanceBackground } from "@/components/layout/AmbientFinanceBackground";
import { QuickTransactionModal } from "@/components/transactions/QuickTransactionModal";
import type { Category, TransactionRecord } from "@/types/domain";

interface QuickAddContextValue {
  openNewTransaction: () => void;
  openEditTransaction: (tx: TransactionRecord) => void;
}

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

export function useQuickTransaction() {
  const ctx = useContext(QuickAddContext);
  if (!ctx) {
    throw new Error("useQuickTransaction must be used inside AppShellClient");
  }
  return ctx;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transaksi", icon: ReceiptText },
  { href: "/budget", label: "Pos Budget", icon: PieChart },
  { href: "/advisor", label: "AI Advisor", icon: Sparkles },
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

export function AppShellClient({
  children,
  userEmail,
  userFullName,
  categories,
  todayDate,
  savingsBalance,
  emergencyBalance,
}: {
  children: React.ReactNode;
  userEmail?: string;
  userFullName?: string;
  categories: Category[];
  todayDate: string;
  savingsBalance: number;
  emergencyBalance: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const periodParam = searchParams.get("period");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionRecord | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("porsi-sidebar-collapsed") === "1") {
        setSidebarCollapsed(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleSidebar() {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("porsi-sidebar-collapsed", next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  const displayName = userFullName?.trim() || "Akun Pribadi";
  const initials = (userFullName?.trim() || userEmail || "P")
    .slice(0, 2)
    .toUpperCase();

  function buildHref(baseHref: string) {
    if (!periodParam) return baseHref;
    return `${baseHref}?period=${encodeURIComponent(periodParam)}`;
  }

  function openNewTransaction() {
    setEditingTx(null);
    setModalOpen(true);
  }

  function openEditTransaction(tx: TransactionRecord) {
    setEditingTx(tx);
    setModalOpen(true);
  }

  return (
    <ToastProvider>
      <QuickAddContext.Provider
        value={{ openNewTransaction, openEditTransaction }}
      >
      <div className="relative flex min-h-dvh">
        <AmbientFinanceBackground />
        {/* Modern Glass Desktop Sidebar (Collapsible) */}
        <aside
          className={`sticky top-0 z-10 hidden h-dvh shrink-0 flex-col border-r border-slate-200/80 bg-white/85 backdrop-blur-md transition-all duration-200 lg:flex ${
            sidebarCollapsed ? "w-20" : "w-68"
          }`}
        >
          <div
            className={`flex h-18 items-center ${
              sidebarCollapsed ? "justify-center px-2" : "justify-between px-5"
            }`}
          >
            {sidebarCollapsed ? (
              <Link
                href="/dashboard"
                title="PORSI"
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl shadow-sm ring-1 ring-brand-indigo/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/porsi-app-icon.svg"
                  alt="Logo PORSI"
                  className="h-9 w-9 object-cover"
                />
              </Link>
            ) : (
              <BrandLogo href="/dashboard" subtitle="Personal Finance & AI" />
            )}

            {!sidebarCollapsed ? (
              <div className="flex items-center gap-1.5">
                <ThemeToggle compact />
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Tutup sidebar"
                  title="Tutup sidebar"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-600 transition duration-200 hover:border-brand-cyan/60 hover:text-brand-indigo dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-brand-cyan"
                >
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>

          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-2 px-2 pb-3">
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Buka sidebar"
                title="Buka sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-600 transition duration-200 hover:border-brand-cyan/60 hover:text-brand-indigo dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-brand-cyan"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
              <ThemeToggle compact />
            </div>
          ) : null}

          <div className={sidebarCollapsed ? "px-3 pb-4" : "px-4 pb-4"}>
            <button
              type="button"
              onClick={openNewTransaction}
              title="Catat Transaksi"
              aria-label="Catat Transaksi"
              className={`group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-indigo to-brand-indigo-light text-sm font-bold text-white shadow-md shadow-brand-indigo/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-indigo/25 active:translate-y-0 ${
                sidebarCollapsed ? "h-11 px-0" : "px-4 py-3"
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
                <Plus
                  className="h-3.5 w-3.5 text-brand-cyan transition-transform duration-200 group-hover:rotate-90"
                  aria-hidden="true"
                />
              </span>
              {!sidebarCollapsed ? <span>Catat Transaksi</span> : null}
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={buildHref(item.href)}
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-label={sidebarCollapsed ? item.label : undefined}
                  className={`relative flex items-center rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 ${
                    sidebarCollapsed ? "justify-center px-0" : "gap-3 px-3.5"
                  } ${
                    active
                      ? "bg-brand-indigo/8 text-brand-indigo shadow-2xs ring-1 ring-brand-indigo/10"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-brand-ink"
                  }`}
                >
                  {active ? (
                    <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-cyan" />
                  ) : null}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-brand-indigo" : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                  {!sidebarCollapsed ? <span>{item.label}</span> : null}
                </Link>
              );
            })}
          </nav>

          <div
            className={`m-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 ${
              sidebarCollapsed ? "p-2" : "p-3"
            }`}
          >
            <div
              className={`flex items-center ${
                sidebarCollapsed ? "justify-center" : "gap-2.5"
              }`}
            >
              <div
                title={displayName}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-indigo text-xs font-extrabold text-brand-cyan"
              >
                {initials}
              </div>
              {!sidebarCollapsed ? (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-brand-ink">
                    {displayName}
                  </p>
                  {userEmail ? (
                    <p className="truncate text-[11px] text-slate-500">
                      {userEmail}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
            <form action={signOutAction} className="mt-2.5">
              <button
                type="submit"
                title="Keluar Sesi"
                aria-label="Keluar Sesi"
                className={`flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-600 transition duration-200 hover:border-brand-indigo/40 hover:bg-brand-indigo/5 hover:text-brand-indigo ${
                  sidebarCollapsed ? "px-0" : "px-3"
                }`}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {!sidebarCollapsed ? <span>Keluar Sesi</span> : null}
              </button>
            </form>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col pb-24 lg:pb-8">
          {/* Mobile Glass Top Header */}
          <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md lg:hidden">
            <BrandLogo href="/dashboard" />
            <div className="flex items-center gap-2">
              <ThemeToggle compact />
              <Link
                href={buildHref("/settings")}
                aria-label="Pengaturan"
                className={`rounded-xl p-2 transition ${
                  pathname.startsWith("/settings")
                    ? "bg-brand-indigo/10 text-brand-indigo"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Settings className="h-5 w-5" />
              </Link>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>

        {/* Floating Mobile Bottom Navigation */}
        <nav
          aria-label="Navigasi bawah mobile"
          className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 items-center rounded-2xl border border-slate-200/80 bg-white/90 px-2 py-1.5 shadow-lg shadow-slate-900/10 backdrop-blur-md lg:hidden"
        >
          {[
            { href: "/dashboard", label: "Home", icon: LayoutDashboard },
            { href: "/transactions", label: "Transaksi", icon: ReceiptText },
          ].map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={buildHref(item.href)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  active ? "text-brand-indigo" : "text-slate-500"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={openNewTransaction}
              aria-label="Tambah Transaksi Cepat"
              className="-mt-6 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-indigo to-brand-indigo-light text-white shadow-lg shadow-brand-indigo/35 ring-4 ring-white transition active:scale-95"
            >
              <Plus className="h-6 w-6 text-brand-cyan" />
            </button>
          </div>

          {[
            { href: "/budget", label: "Pos", icon: PieChart },
            { href: "/advisor", label: "AI Rekap", icon: Sparkles },
          ].map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={buildHref(item.href)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  active ? "text-brand-indigo" : "text-slate-500"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <QuickTransactionModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          categories={categories}
          defaultDate={todayDate}
          savingsBalance={savingsBalance}
          emergencyBalance={emergencyBalance}
          editingTransaction={editingTx}
        />
      </div>
      </QuickAddContext.Provider>
    </ToastProvider>
  );
}
