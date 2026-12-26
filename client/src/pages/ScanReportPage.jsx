// client/src/pages/ScanReportPage.jsx
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Search,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import DashboardLayout from "../layouts/DashboardLayout";
import ScanComparisonPanel from "../components/report/ScanComparisonPanel";
import Loader from "../components/Loader";
import apiClient from "../api/client";
import { exportScanToDoc } from "../utils/exportScanDoc";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function sanitizeFileBaseName(value) {
  return (
    String(value || "testpilot-report")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "") || "testpilot-report"
  );
}

export default function ScanReportPage() {
  const { scanId } = useParams();
  const [scan, setScan] = useState(null);
  const [results, setResults] = useState([]);
  const [projectScans, setProjectScans] = useState([]);
  const [compareScanId, setCompareScanId] = useState("");
  const [comparison, setComparison] = useState(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [exportingFormat, setExportingFormat] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function loadReport() {
      setLoading(true);
      setError("");
      setNotice("");
      try {
        const { data } = await apiClient.get(`/scans/${scanId}`);
        if (!active) return;
        setScan(data.scan);
        setResults(data.results || []);

        const projectId = data.scan?.project?._id || data.scan?.project;
        if (projectId) {
          const listRes = await apiClient.get(`/scans?projectId=${projectId}`);
          if (!active) return;
          const others = (listRes.data.scans || []).filter(
            (s) => s._id !== scanId && s.status === "completed",
          );
          setProjectScans(others);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load scan report");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReport();
    return () => {
      active = false;
    };
  }, [scanId]);

  useEffect(() => {
    if (!compareScanId) {
      setComparison(null);
      return;
    }
    let active = true;
    apiClient
      .get(`/scans/compare?baseScanId=${compareScanId}&targetScanId=${scanId}`)
      .then(({ data }) => {
        if (active) setComparison(data);
      })
      .catch(() => {
        if (active) setComparison(null);
      });
    return () => {
      active = false;
    };
  }, [compareScanId, scanId]);

  const projectBaseName = useMemo(() => {
    const raw = scan?.project?.name || scan?.targetUrl || `scan-${scanId}`;
    return sanitizeFileBaseName(raw);
  }, [scan, scanId]);

  async function handleExport(format) {
    if (!scan) return;
    setExportingFormat(format);
    setError("");
    setNotice("");
    try {
      const response = await apiClient.get(
        `/scans/${scanId}/export?format=${format}`,
        {
          responseType: "blob",
        },
      );
      const blob = new Blob([response.data], {
        type: format === "html" ? "text/html" : "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projectBaseName}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setNotice(`Downloaded ${projectBaseName}.${format}`);
    } catch {
      setError(`Failed to export ${format.toUpperCase()} report`);
    } finally {
      setExportingFormat(null);
    }
  }

  function handleExportDoc() {
    if (!scan) return;
    setExportingFormat("doc");
    setError("");
    setNotice("");
    try {
      exportScanToDoc({
        scan,
        results,
        projectName: scan?.project?.name,
      });
      setNotice(`Downloaded ${projectBaseName}.doc`);
    } catch {
      setError("Failed to export DOC report");
    } finally {
      setExportingFormat(null);
    }
  }

  async function handleAnalyzeScan() {
    setAnalyzing(true);
    setError("");
    setNotice("");
    try {
      const { data } = await apiClient.post(`/scans/${scanId}/analyze`);
      setScan(data.scan);
      setResults(data.results || []);
      setNotice("AI QA diagnosis updated.");
    } catch (err) {
      setError(err.response?.data?.message || "AI analysis failed");
    } finally {
      setAnalyzing(false);
    }
  }

  const categories = useMemo(() => {
    return ["all", ...Array.from(new Set(results.map((r) => r.category)))];
  }, [results]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return results.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter)
        return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.targetUrl.toLowerCase().includes(q) &&
        !(item.failureReason || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [results, statusFilter, categoryFilter, searchQuery]);

  if (loading) {
    return (
      <DashboardLayout>
        <Loader
          size="md"
          label="Loading detailed scan report..."
          subtitle="Fetching checks, AI diagnosis, and screenshots"
        />
      </DashboardLayout>
    );
  }

  if (error && !scan) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 p-5 text-sm font-medium text-rose-800 dark:text-rose-200 space-y-3">
          <p>{error}</p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  if (!scan) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 p-4 text-sm font-medium text-rose-800 dark:text-rose-200">
          Scan report not found
        </div>
      </DashboardLayout>
    );
  }

  const isExporting = Boolean(exportingFormat);

  return (
    <DashboardLayout>
      <div className="space-y-6 text-indigo-950 dark:text-slate-100">
        {(error || notice) && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium backdrop-blur-xl ${
              error
                ? "border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200"
                : "border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3]/90 dark:bg-amber-400/15 text-indigo-950 dark:text-[#FEF08A]"
            }`}
          >
            <span>{error || notice}</span>
            <button
              type="button"
              onClick={() => {
                setError("");
                setNotice("");
              }}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-br from-[#FAF8FF]/92 via-[#F2EEFF]/88 to-[#FEFCE8]/92 dark:from-[#1A1538]/85 dark:via-[#14102E]/85 dark:to-[#1E1938]/85 backdrop-blur-xl p-5 sm:p-6 shadow-sm shadow-violet-950/5 dark:shadow-black/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 dark:text-[#FEF08A] hover:text-indigo-950 dark:hover:text-white transition mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <h1 className="text-lg sm:text-2xl font-bold text-indigo-950 dark:text-white truncate">
              Scan Report — {scan.project?.name || scan.targetUrl}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
              {scan.targetUrl} · {new Date(scan.createdAt).toLocaleString()} ·{" "}
              <span className="font-semibold text-violet-800 dark:text-[#FEF08A]">
                {(scan.durationMs / 1000).toFixed(1)}s
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportDoc}
              disabled={isExporting}
              className="inline-flex items-center gap-2 rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-white/10 hover:bg-[#FEF9C3] dark:hover:bg-white/20 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-indigo-950 dark:text-white transition cursor-pointer"
            >
              {exportingFormat === "doc" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-700 dark:text-[#FEF08A]" />
              ) : (
                <FileText className="h-3.5 w-3.5 text-violet-700 dark:text-[#FEF08A]" />
              )}
              <span>Export Docs</span>
            </button>

            <button
              type="button"
              onClick={() => handleExport("json")}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-indigo-950 dark:text-slate-100 transition cursor-pointer"
            >
              {exportingFormat === "json" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-700 dark:text-[#FEF08A]" />
              ) : (
                <Download className="h-3.5 w-3.5 text-violet-700 dark:text-[#FEF08A]" />
              )}
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => handleExport("html")}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF08A] border border-amber-400/70 hover:bg-[#FDE047] disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-indigo-950 transition cursor-pointer"
            >
              {exportingFormat === "html" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-800" />
              ) : (
                <Download className="h-3.5 w-3.5 text-violet-800" />
              )}
              Export HTML
            </button>

            <button
              type="button"
              disabled={analyzing || isExporting}
              onClick={handleAnalyzeScan}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-amber-200/50 shadow-sm transition cursor-pointer"
            >
              {analyzing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FEF08A]" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#FEF08A]" />
              )}
              {analyzing ? "Analyzing..." : "Analyze with AI"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-xl p-4 shadow-2xs">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Pages Tested
            </p>
            <p className="mt-1 text-xl font-bold text-violet-800 dark:text-[#FEF08A]">
              {scan.summary?.pagesTested || 0}
            </p>
          </div>
          <div className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-xl p-4 shadow-2xs">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Total Checks
            </p>
            <p className="mt-1 text-xl font-bold text-indigo-950 dark:text-white">
              {scan.summary?.totalTests || 0}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-300/80 dark:border-emerald-500/30 bg-emerald-50/85 dark:bg-emerald-950/40 backdrop-blur-xl p-4 shadow-2xs">
            <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              Passed
            </p>
            <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-400">
              {scan.summary?.passed || 0}
            </p>
          </div>
          <div className="rounded-2xl border border-rose-300/80 dark:border-rose-500/30 bg-rose-50/85 dark:bg-rose-950/40 backdrop-blur-xl p-4 shadow-2xs">
            <p className="text-[11px] font-medium text-rose-800 dark:text-rose-300">
              Failed
            </p>
            <p className="mt-1 text-xl font-bold text-rose-700 dark:text-rose-400">
              {scan.summary?.failed || 0}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-400/80 dark:border-amber-300/35 bg-[#FEF9C3]/90 dark:bg-amber-400/15 backdrop-blur-xl p-4 shadow-2xs col-span-2 sm:col-span-1">
            <p className="text-[11px] font-medium text-indigo-950/80 dark:text-[#FEF08A]/90">
              Warnings
            </p>
            <p className="mt-1 text-xl font-bold text-indigo-950 dark:text-[#FEF08A]">
              {scan.summary?.warnings || 0}
            </p>
          </div>
        </div>

        {scan.aiInsights?.summary && (
          <div className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-br from-[#F4EFFF]/95 via-[#FAF8FF]/92 to-[#FEFCE8]/95 dark:from-[#1C163B]/90 dark:via-[#14102E]/90 dark:to-[#1E1938]/90 backdrop-blur-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-indigo-950 dark:text-white">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-white/10">
                  <Sparkles className="h-4 w-4 text-violet-800 dark:text-[#FEF08A]" />
                </span>
                <span>AI QA Diagnosis & Insights</span>
                <span className="rounded-full border border-violet-950/15 dark:border-white/15 bg-white/80 dark:bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                  {scan.aiInsights.source || "rule-engine"}
                </span>
              </div>
              {typeof scan.aiInsights.healthScore === "number" && (
                <span className="self-start sm:self-auto rounded-full border border-amber-400/80 bg-[#FEF08A] px-3 py-1 text-xs font-bold text-indigo-950">
                  Health Score: {scan.aiInsights.healthScore}/100
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {scan.aiInsights.summary}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/80 dark:bg-black/30 p-3.5">
                <p className="font-bold text-indigo-950 dark:text-white mb-1.5">
                  Top Priority Fixes
                </p>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {(scan.aiInsights.topPriorities || []).map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/80 dark:bg-black/30 p-3.5">
                <p className="font-bold text-indigo-950 dark:text-white mb-1.5">
                  Recommended Next Tests
                </p>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {(scan.aiInsights.recommendedTests || []).map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <ScanComparisonPanel
          projectScans={projectScans}
          compareScanId={compareScanId}
          onChangeCompareScan={setCompareScanId}
          comparison={comparison}
        />

        <div className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 to-[#F3EEFF]/88 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-5 shadow-sm shadow-violet-950/5 dark:shadow-black/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="h-3.5 w-3.5 text-violet-700/70 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search checks by title, URL, or error..."
                className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 pl-8 pr-3 py-2 text-xs text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3 py-1.5 text-indigo-950 dark:text-white focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "all" ? "All categories" : cat}
                  </option>
                ))}
              </select>

              {["all", "passed", "failed", "warning"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-xl px-3 py-1.5 capitalize font-medium transition cursor-pointer ${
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

          <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-3">
            Showing {filteredResults.length} of {results.length} checks
          </p>

          <div className="space-y-3">
            {filteredResults.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-white/80 dark:border-white/10 bg-white/80 dark:bg-black/30 p-4 space-y-2.5 transition hover:border-amber-300/80 dark:hover:border-amber-300/40"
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
                      <span className="rounded-md border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-amber-400/15 px-2 py-0.5 text-[10px] font-medium text-indigo-950 dark:text-[#FEF08A]">
                        {item.category}
                      </span>
                      <span className="rounded-md border border-violet-950/10 dark:border-white/10 bg-[#F4EFFF] dark:bg-white/10 px-2 py-0.5 text-[10px] font-medium text-violet-900 dark:text-slate-200">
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
                    {item.aiAnalysis?.rootCause && (
                      <div className="mt-2 rounded-xl border border-amber-300/70 dark:border-amber-300/30 bg-[#FEFCE8]/90 dark:bg-amber-400/10 p-3 space-y-1.5 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-indigo-950 dark:text-white">
                            AI Root Cause
                          </span>
                          {item.aiAnalysis.severity && (
                            <span className="rounded-full border border-violet-950/15 dark:border-white/15 bg-white dark:bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-800 dark:text-[#FEF08A]">
                              {item.aiAnalysis.severity}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-700 dark:text-slate-200">
                          {item.aiAnalysis.rootCause}
                        </p>
                        <p className="text-emerald-800 dark:text-emerald-300">
                          <strong>Suggested fix:</strong>{" "}
                          {item.aiAnalysis.suggestedFix}
                        </p>
                        {item.aiAnalysis.fixSteps?.length > 0 && (
                          <ol className="list-decimal pl-4 space-y-0.5 text-slate-700 dark:text-slate-300 text-[11px]">
                            {item.aiAnalysis.fixSteps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                    {item.durationMs}ms
                  </span>
                </div>

                {item.screenshotUrl && (
                  <div className="pt-1">
                    <a
                      href={`${API_ORIGIN}${item.screenshotUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-violet-700 dark:text-[#FEF08A] hover:text-indigo-950 dark:hover:text-white mb-1.5"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Open full screenshot evidence</span>
                    </a>
                    <img
                      src={`${API_ORIGIN}${item.screenshotUrl}`}
                      alt={`Evidence for ${item.name}`}
                      className="max-h-56 rounded-xl border border-violet-950/15 dark:border-white/10 object-cover shadow-xs"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
