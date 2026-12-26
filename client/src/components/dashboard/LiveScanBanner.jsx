import { Loader2, Square } from "lucide-react";

export default function LiveScanBanner({ liveScan, onCancelScan }) {
  if (!liveScan) return null;

  const percent = Math.min(100, Math.max(5, liveScan.progress?.percent || 5));

  return (
    <div className="mb-6 rounded-2xl border border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3]/90 dark:bg-amber-400/10 backdrop-blur-xl p-4 text-indigo-950 dark:text-slate-100 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-950 dark:text-[#FEF08A]">
            <Loader2 className="h-4 w-4 animate-spin text-violet-700 dark:text-[#FEF08A]" />
            <span>
              {liveScan.progress?.stage || "Running scan"} (
              {liveScan.progress?.percent ?? 0}%)
            </span>
          </div>
          {liveScan.progress?.currentPage && (
            <p className="mt-1 text-[11px] text-slate-700 dark:text-slate-300 truncate">
              Target: {liveScan.progress.currentPage}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onCancelScan(liveScan._id)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-950/70 px-3 py-1.5 text-xs font-medium text-rose-800 dark:text-rose-200 cursor-pointer"
        >
          <Square className="h-3 w-3 fill-current" />
          Cancel Scan
        </button>
      </div>
      <div className="mt-3 h-2 w-full rounded-full bg-violet-950/10 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-violet-600 to-amber-400 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
