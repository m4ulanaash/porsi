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
import { PorsiLogoIcon } from "@/components/marketing/PorsiLogoIcon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { AmbientFinanceBackground } from "@/components/layout/AmbientFinanceBackground";
import { QuickTransactionModal } from "@/components/transactions/QuickTransactionModal";
import {
  getAvatarStyleClasses,
  type UserProfileData,
} from "@/lib/domain/profile";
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
  userProfile,
  categories,
  todayDate,
  savingsBalance,
  emergencyBalance,
}: {
  children: React.ReactNode;
  userEmail?: string;
  userProfile: UserProfileData;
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

  const displayName = userProfile.fullName.trim() || "Akun Pribadi";
  const displaySub = userProfile.username
    ? `@${userProfile.username}`
    : userEmail || "";
  const avatarStyle = getAvatarStyleClasses(userProfile.avatarStyle);
  const initials = (userProfile.fullName.trim() || userEmail || "P")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);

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
        <div className="relative flex min-h-dvh bg-[#F5F5F5] text-[#111827] transition-colors duration-200 dark:bg-[#0B1120] dark:text-[#F8FAFC]">
          <AmbientFinanceBackground />

          {/* Unified Editorial Glass Desktop Sidebar */}
          <aside
            className={`sticky top-0 z-10 hidden h-dvh shrink-0 flex-col border-r border-black/[0.07] bg-[#FFFFFF]/80 backdrop-blur-xl transition-all duration-200 lg:flex dark:border-white/10 dark:bg-[#0B1120]/85 ${
              sidebarCollapsed ? "w-20" : "w-72"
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
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 hover:scale-105"
                >
                  <PorsiLogoIcon className="h-7 w-7" />
                </Link>
              ) : (
                <BrandLogo href="/dashboard" subtitle="Personal Finance & AI" />
              )}

              {!sidebarCollapsed ? (
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Tutup sidebar"
                  title="Tutup sidebar"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-[#FFFFFF]/80 text-slate-600 transition-colors duration-200 hover:border-[#06B6D4]/60 hover:text-[#272D73] dark:border-white/15 dark:bg-[#111827]/80 dark:text-slate-300 dark:hover:text-[#06B6D4]"
                >
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {sidebarCollapsed ? (
              <div className="flex flex-col items-center gap-2 px-2 pb-3">
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Buka sidebar"
                  title="Buka sidebar"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-[#FFFFFF]/80 text-slate-600 transition-colors duration-200 hover:border-[#06B6D4]/60 hover:text-[#272D73] dark:border-white/15 dark:bg-[#111827]/80 dark:text-slate-300 dark:hover:text-[#06B6D4]"
                >
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                </button>
                <ThemeToggle compact />
              </div>
            ) : null}

            {/* Primary Pill CTA matching Landing Page */}
            <div className={sidebarCollapsed ? "px-3 pb-4" : "px-4 pb-4"}>
              <button
                type="button"
                onClick={openNewTransaction}
                title="Catat Transaksi"
                aria-label="Catat Transaksi"
                className={`porsi-btn-interactive group flex w-full items-center rounded-full bg-[#272D73] text-sm font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE] ${
                  sidebarCollapsed
                    ? "h-11 justify-center px-0"
                    : "justify-between gap-3 py-2 pl-5 pr-2"
                }`}
              >
                {!sidebarCollapsed ? <span>Catat Transaksi</span> : null}
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFFFFF] text-[#272D73] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#06B6D4] group-hover:text-white dark:bg-[#0B1120] dark:text-[#06B6D4] dark:group-hover:bg-[#FFFFFF] dark:group-hover:text-[#0B1120]">
                  <Plus
                    className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>

            {/* Unified Pill Navigation */}
            <nav className="flex-1 space-y-1.5 px-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={buildHref(item.href)}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-label={sidebarCollapsed ? item.label : undefined}
                    className={`group relative flex items-center rounded-full py-2.5 text-sm font-medium transition-all duration-200 ${
                      sidebarCollapsed
                        ? "justify-center px-0"
                        : "justify-between px-4"
                    } ${
                      active
                        ? "bg-[#272D73] text-white shadow-sm dark:bg-[#06B6D4]/15 dark:text-[#22D3EE] dark:ring-1 dark:ring-[#06B6D4]/30"
                        : "text-black/65 hover:bg-black/[0.04] hover:text-[#111827] dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          active
                            ? "text-[#06B6D4] dark:text-[#22D3EE]"
                            : "text-black/40 group-hover:text-[#272D73] dark:text-slate-400 dark:group-hover:text-[#22D3EE]"
                        }`}
                        aria-hidden="true"
                      />
                      {!sidebarCollapsed ? <span>{item.label}</span> : null}
                    </span>
                    {!sidebarCollapsed && active ? (
                      <span
                        className="h-2 w-2 rounded-full bg-[#06B6D4] shadow-[0_0_8px_rgba(6,182,212,0.85)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            {/* Theme + Account Footer Card */}
            <div
              className={`m-3 rounded-2xl border border-black/[0.07] bg-[#F5F5F5]/85 backdrop-blur dark:border-white/10 dark:bg-[#111827]/85 ${
                sidebarCollapsed ? "p-2" : "p-3.5"
              }`}
            >
              {!sidebarCollapsed ? (
                <div className="mb-3 flex items-center justify-between border-b border-black/[0.06] pb-3 dark:border-white/10">
                  <span className="text-xs font-medium text-black/55 dark:text-slate-400">
                    Tema Tampilan
                  </span>
                  <ThemeToggle variant="segmented" />
                </div>
              ) : null}

              <Link
                href={buildHref("/settings")}
                title="Edit Profil & Pengaturan"
                className={`group flex items-center rounded-xl transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05] ${
                  sidebarCollapsed
                    ? "justify-center p-0.5"
                    : "gap-2.5 p-1 -m-1"
                }`}
              >
                <div
                  title={displayName}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-semibold ring-2 ring-transparent transition-all group-hover:ring-[#06B6D4]/60 ${
                    userProfile.avatarUrl
                      ? "bg-[#111827]"
                      : `${avatarStyle.bgClass} ${avatarStyle.textClass}`
                  }`}
                >
                  {userProfile.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={userProfile.avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials || "P"
                  )}
                </div>
                {!sidebarCollapsed ? (
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#111827] group-hover:text-[#272D73] dark:text-white dark:group-hover:text-[#22D3EE]">
                      {displayName}
                    </p>
                    {displaySub ? (
                      <p className="truncate text-[11px] text-black/55 dark:text-slate-400">
                        {displaySub}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </Link>

              <form action={signOutAction} className="mt-3">
                <button
                  type="submit"
                  title="Keluar (Logout)"
                  aria-label="Keluar (Logout)"
                  className={`flex w-full items-center justify-center gap-1.5 rounded-full border border-black/10 bg-[#FFFFFF]/90 py-2 text-xs font-medium text-black/75 transition-colors duration-200 hover:border-red-400/60 hover:bg-red-50 hover:text-red-600 dark:border-white/12 dark:bg-[#0B1120]/80 dark:text-slate-200 dark:hover:border-red-400/50 dark:hover:bg-red-950/40 dark:hover:text-red-300 ${
                    sidebarCollapsed ? "px-0" : "px-3"
                  }`}
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  {!sidebarCollapsed ? <span>Keluar</span> : null}
                </button>
              </form>
            </div>
          </aside>

          {/* Main Content Column */}
          <div className="relative z-10 flex min-w-0 flex-1 flex-col pb-24 lg:pb-10">
            {/* Mobile Glass Top Header */}
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/[0.07] bg-[#F5F5F5]/85 px-4 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-[#0B1120]/85">
              <BrandLogo href="/dashboard" />
              <div className="flex items-center gap-2">
                <ThemeToggle variant="segmented" />
                <Link
                  href={buildHref("/settings")}
                  aria-label="Profil & Pengaturan"
                  title="Profil & Pengaturan"
                  className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full text-xs font-semibold transition-all ${
                    pathname.startsWith("/settings")
                      ? "ring-2 ring-[#06B6D4]"
                      : "ring-1 ring-black/10 hover:ring-[#06B6D4]/60 dark:ring-white/15"
                  } ${
                    userProfile.avatarUrl
                      ? "bg-[#111827]"
                      : `${avatarStyle.bgClass} ${avatarStyle.textClass}`
                  }`}
                >
                  {userProfile.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={userProfile.avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials || "P"
                  )}
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    title="Keluar (Logout)"
                    aria-label="Keluar (Logout)"
                    className="inline-flex rounded-full p-2 text-black/65 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </header>

            <main className="mx-auto w-full max-w-[82rem] flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
              {children}
            </main>
          </div>

          {/* Floating Mobile Bottom Navigation */}
          <nav
            aria-label="Navigasi bawah mobile"
            className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 items-center rounded-full border border-black/10 bg-[#FFFFFF]/90 px-3 py-1.5 shadow-lg shadow-black/10 backdrop-blur-xl lg:hidden dark:border-white/12 dark:bg-[#111827]/90"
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
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "text-[#272D73] dark:text-[#22D3EE]"
                      : "text-black/50 dark:text-slate-400"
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
                className="porsi-btn-interactive -mt-6 flex h-13 w-13 items-center justify-center rounded-full bg-[#272D73] text-white shadow-lg shadow-[#272D73]/30 ring-4 ring-[#F5F5F5] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:ring-[#0B1120]"
              >
                <Plus className="h-6 w-6" />
              </button>
            </div>

            {[
              { href: "/budget", label: "Pos", icon: PieChart },
              { href: "/advisor", label: "AI", icon: Sparkles },
            ].map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={buildHref(item.href)}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "text-[#272D73] dark:text-[#22D3EE]"
                      : "text-black/50 dark:text-slate-400"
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
