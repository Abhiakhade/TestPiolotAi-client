import { memo } from "react";
import { Link } from "react-router-dom";
import { Clock, ExternalLink, Loader2, Trash2 } from "lucide-react";

const RecentScansCard = memo(function RecentScansCard({
  scans,
  activeScanId,
  deletingScanId,
  onOpenScan,
  onDeleteScan,
}) {
  if (scans.length === 0) return null;

  return (
    <section className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 to-[#F3EEFF]/88 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-5 sm:p-6 text-indigo-950 dark:text-slate-100 shadow-sm shadow-violet-950/5 dark:shadow-black/30">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-sm sm:text-base font-bold text-indigo-950 dark:text-white">
          Recent Test Scans
        </h2>
        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
          {scans.length} total
        </span>
      </div>

      <div className="space-y-2.5">
        {scans.map((scan) => {
          const isDeleting = deletingScanId === scan._id;
          const isActive = activeScanId === scan._id;
          const label = scan.project?.name || scan.targetUrl;

          return (
            <div
              key={scan._id}
              className={`rounded-2xl border p-3.5 transition flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                isActive
                  ? "border-amber-400/70 dark:border-amber-300/40 bg-[#FEF9C3]/45 dark:bg-white/[0.08]"
                  : "border-violet-950/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] hover:border-violet-500/30 dark:hover:border-white/20 hover:bg-white/85 dark:hover:bg-white/[0.06]"
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-indigo-950 dark:text-white truncate">
                  {label}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 opacity-75" />
                    {new Date(scan.createdAt).toLocaleString()}
                  </span>
                  <span>·</span>
                  <span>{(scan.durationMs / 1000).toFixed(1)}s</span>
                  <span>·</span>
                  <span className="capitalize font-medium text-indigo-950 dark:text-slate-200">
                    {scan.status}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] shrink-0">
                <span className="rounded-lg border border-emerald-300/80 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-300">
                  {scan.summary?.passed || 0} passed
                </span>
                <span className="rounded-lg border border-rose-300/80 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 font-medium text-rose-800 dark:text-rose-300">
                  {scan.summary?.failed || 0} failed
                </span>
                <span className="rounded-lg border border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3] dark:bg-amber-400/15 px-2 py-0.5 font-medium text-indigo-950 dark:text-[#FEF08A]">
                  {scan.summary?.warnings || 0} warnings
                </span>

                <button
                  type="button"
                  onClick={() => onOpenScan(scan._id)}
                  className="rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 px-2.5 py-1 font-medium text-indigo-950 dark:text-slate-100 transition cursor-pointer"
                >
                  Quick View
                </button>

                <Link
                  to={`/scans/${scan._id}`}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FEF08A] border border-amber-400/70 hover:bg-[#FDE047] px-2.5 py-1 font-semibold text-indigo-950 transition"
                >
                  <span>Full Report</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDeleteScan(scan)}
                  title="Delete scan"
                  aria-label={`Delete scan for ${label}`}
                  className="inline-flex items-center justify-center rounded-xl border border-rose-300/70 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 disabled:opacity-60 p-1.5 text-rose-700 dark:text-rose-300 transition cursor-pointer"
                >
                  {isDeleting ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
});

export default RecentScansCard;
