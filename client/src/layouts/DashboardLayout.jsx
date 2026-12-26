// client/src/layouts/DashboardLayout.jsx
import { Link } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import DashboardSidebar from "../components/layouts/DashboardSidebar";
import ThemeToggle from "../components/ThemeToggle";

export default function DashboardLayout({ children, activeTab, onSelectTab }) {
  const { user, logout, openAuthModal } = useAuth();

  return (
    <div className="min-h-screen text-indigo-950 dark:text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-violet-950/10 dark:border-white/10 bg-[#F6F3FF]/85 dark:bg-[#0F0C24]/85 backdrop-blur-xl shadow-2xs transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 border border-white/80 dark:border-white/15 flex items-center justify-center shadow-sm shadow-violet-500/20">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold tracking-tight text-indigo-950 dark:text-white text-sm sm:text-base truncate">
                TestPilot AI
              </span>
              <span className="hidden sm:inline-block rounded-lg bg-[#FEF9C3] dark:bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-950 dark:text-[#FEF08A] border border-amber-400/70 dark:border-amber-300/30">
                QA Studio
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <ThemeToggle />

            {user ? (
              <>
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-semibold text-indigo-950 dark:text-white truncate max-w-[160px]">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 capitalize">
                    {user.plan || "free"} plan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-950 dark:text-slate-100 hover:bg-[#FEF9C3] dark:hover:bg-white/20 transition cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 text-violet-700 dark:text-[#FEF08A]" />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/75 bg-[#FEF08A] px-3.5 py-1.5 text-xs font-semibold text-indigo-950 hover:bg-[#FDE047] transition cursor-pointer"
              >
                <span>Sign in</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 lg:gap-8">
        <DashboardSidebar activeTab={activeTab} onSelectTab={onSelectTab} />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
