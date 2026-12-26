// client/src/components/report/ScanComparisonPanel.jsx
import { memo } from "react";
import { GitCompareArrows } from "lucide-react";

const ScanComparisonPanel = memo(function ScanComparisonPanel({
  projectScans,
  compareScanId,
  onChangeCompareScan,
  comparison,
}) {
  if (!projectScans?.length) return null;

  return (
    <div className="rounded-2xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 to-[#F3EEFF]/88 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-4 sm:p-5 text-indigo-950 dark:text-slate-100 shadow-sm shadow-violet-950/5 dark:shadow-black/30">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-950 dark:text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-white/10">
            <GitCompareArrows className="h-4 w-4 text-violet-800 dark:text-[#FEF08A]" />
          </span>
          <span>Compare Against Another Scan Run</span>
        </div>
        <select
          value={compareScanId}
          onChange={(e) => onChangeCompareScan(e.target.value)}
          className="rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3 py-1.5 text-xs text-indigo-950 dark:text-white focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
        >
          <option value="">Select baseline scan...</option>
          {projectScans.map((s) => (
            <option key={s._id} value={s._id}>
              {new Date(s.createdAt).toLocaleString()} ({s.summary?.passed || 0}{" "}
              passed / {s.summary?.failed || 0} failed)
            </option>
          ))}
        </select>
      </div>

      {comparison && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-violet-950/10 dark:border-white/10 pt-4 text-xs">
          <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/30 bg-emerald-50/85 dark:bg-emerald-950/40 p-3">
            <p className="font-semibold text-emerald-900 dark:text-emerald-300">
              Fixed Issues ({comparison.fixed.length})
            </p>
            <p className="text-[11px] text-emerald-800/80 dark:text-slate-300 mt-1">
              Checks that failed previously and now pass.
            </p>
          </div>
          <div className="rounded-xl border border-rose-300/80 dark:border-rose-500/30 bg-rose-50/85 dark:bg-rose-950/40 p-3">
            <p className="font-semibold text-rose-900 dark:text-rose-300">
              New Regressions ({comparison.regressed.length})
            </p>
            <p className="text-[11px] text-rose-800/80 dark:text-slate-300 mt-1">
              Checks that passed previously and now fail.
            </p>
          </div>
          <div className="rounded-xl border border-amber-400/80 dark:border-amber-300/35 bg-[#FEF9C3]/90 dark:bg-amber-400/15 p-3">
            <p className="font-semibold text-indigo-950 dark:text-[#FEF08A]">
              Still Failing ({comparison.stillFailing.length})
            </p>
            <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-1">
              Unresolved failures across both runs.
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

export default ScanComparisonPanel;
