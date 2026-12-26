import { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ExternalLink,
  XCircle,
} from "lucide-react";

const STATUS_TABS = ["all", "passed", "failed", "warning"];

const ScanResultsPanel = memo(function ScanResultsPanel({
  activeScan,
  scanResults,
  apiOrigin,
}) {
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredResults = useMemo(
    () =>
      statusFilter === "all"
        ? scanResults
        : scanResults.filter((r) => r.status === statusFilter),
    [scanResults, statusFilter],
  );

  if (!activeScan) return null;

  return (
    <section className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 to-[#F3EEFF]/88 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-5 text-indigo-950 dark:text-slate-100 shadow-sm shadow-violet-950/5 dark:shadow-black/30">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-indigo-950 dark:text-white">
            Test Execution Results ({activeScan.summary?.totalTests || 0}{" "}
            checks)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
            {activeScan.targetUrl}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <Link
            to={`/scans/${activeScan._id}`}
            className="inline-flex items-center gap-1 rounded-xl bg-[#FEF08A] border border-amber-400/70 hover:bg-[#FDE047] px-2.5 py-1 font-semibold text-indigo-950 mr-1 transition"
          >
            <span>Compare & Export</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-2.5 py-1 capitalize font-medium transition cursor-pointer ${
                statusFilter === tab
                  ? "bg-violet-700 text-white"
                  : "border border-violet-950/15 dark:border-white/15 bg-white/80 dark:bg-white/10 text-indigo-950 dark:text-slate-200 hover:bg-white dark:hover:bg-white/20"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filteredResults.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-400">
            No checks match the selected &ldquo;{statusFilter}&rdquo; filter.
          </p>
        ) : (
          filteredResults.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/80 dark:bg-black/30 p-3.5 space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "passed" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    {item.status === "failed" && (
                      <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                    {item.status === "warning" && (
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-indigo-950 dark:text-white">
                      {item.name}
                    </span>
                    <span className="rounded-md border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-950 dark:text-[#FEF08A]">
                      {item.viewport}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                    {item.targetUrl}
                  </p>
                  {item.failureReason && (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                      {item.failureReason}
                    </p>
                  )}
                </div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  {item.durationMs}ms
                </span>
              </div>

              {item.screenshotUrl && (
                <div className="pt-1">
                  <a
                    href={`${apiOrigin}${item.screenshotUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-violet-700 dark:text-[#FEF08A] hover:text-indigo-950 dark:hover:text-white mb-1.5"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Open full screenshot evidence</span>
                  </a>
                  <img
                    src={`${apiOrigin}${item.screenshotUrl}`}
                    alt={`Evidence for ${item.name}`}
                    className="max-h-48 rounded-xl border border-violet-950/15 dark:border-white/10 object-cover"
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
});

export default ScanResultsPanel;
