// client/src/components/StatCard.jsx
export default function StatCard({ label, value, hint, icon: Icon, badge }) {
  return (
    <div className="rounded-2xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/90 to-[#F3EEFF]/85 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 p-4 sm:p-5 text-indigo-950 dark:text-slate-100 shadow-sm shadow-violet-950/5 dark:shadow-black/30 backdrop-blur-xl transition hover:border-amber-400/75 dark:hover:border-amber-300/40">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          {label}
        </span>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-white/10">
            <Icon className="h-4 w-4 text-violet-800 dark:text-[#FEF08A]" />
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xl sm:text-2xl font-bold tracking-tight text-indigo-950 dark:text-white">
          {value}
        </span>
        {badge && (
          <span className="rounded-lg border border-amber-400/60 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-indigo-950 dark:text-[#FEF08A]">
            {badge}
          </span>
        )}
      </div>
      {hint && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}
