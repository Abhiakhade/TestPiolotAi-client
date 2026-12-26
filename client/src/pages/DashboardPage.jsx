import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import {
  CheckCircle2,
  FolderKanban,
  ScanSearch,
  X,
  XCircle,
} from "lucide-react";
import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/StatCard";
import CreateProjectForm from "../components/dashboard/CreateProjectForm";
import LiveScanBanner from "../components/dashboard/LiveScanBanner";
import ProjectsCard from "../components/dashboard/ProjectsCard";
import RecentScansCard from "../components/dashboard/RecentScansCard";
import ScanResultsPanel from "../components/dashboard/ScanResultsPanel";
import DiscoveredPagesCard from "../components/dashboard/DiscoveredPagesCard";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export default function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [scans, setScans] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeScan, setActiveScan] = useState(null);
  const [scanResults, setScanResults] = useState([]);
  const [liveScan, setLiveScan] = useState(null);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [creating, setCreating] = useState(false);
  const [discoveringId, setDiscoveringId] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [deletingScanId, setDeletingScanId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const fetchDashboardData = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const [projRes, scanRes] = await Promise.all([
        apiClient.get("/projects"),
        apiClient.get("/scans"),
      ]);
      setProjects(projRes.data.projects || []);
      setScans(scanRes.data.scans || []);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to load workspace data",
      });
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  const handleOpenScan = useCallback(async (scanId) => {
    try {
      const { data } = await apiClient.get(`/scans/${scanId}`);
      setActiveScan(data.scan);
      setScanResults(data.results || []);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Could not load scan results",
      });
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    const token = localStorage.getItem("testpilot_token");
    if (!token) return undefined;

    const socket = io(API_ORIGIN, { auth: { token } });

    socket.on("scan:progress", (payload) => {
      setLiveScan((prev) => ({
        ...(prev || {}),
        _id: payload.scanId,
        status: payload.status,
        progress: payload.progress,
      }));
    });

    socket.on("scan:completed", async ({ scanId, scan }) => {
      setLiveScan(null);
      setFeedback({
        type: "success",
        message: `Scan completed: ${scan.summary.passed} passed, ${scan.summary.failed} failed, ${scan.summary.warnings} warnings.`,
      });
      await fetchDashboardData();
      await handleOpenScan(scanId);
    });

    socket.on("scan:failed", async ({ message }) => {
      setLiveScan(null);
      setFeedback({ type: "error", message: `Scan failed: ${message}` });
      await fetchDashboardData();
    });

    socket.on("scan:cancelled", async () => {
      setLiveScan(null);
      setFeedback({ type: "error", message: "Scan was cancelled." });
      await fetchDashboardData();
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchDashboardData, handleOpenScan]);

  const handleSelectProject = useCallback(async (projectId) => {
    try {
      const { data } = await apiClient.get(`/projects/${projectId}`);
      setSelectedProject(data.project);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message || "Could not load project details",
      });
    }
  }, []);

  const handleCreateProject = useCallback(
    async (payload) => {
      setFeedback({ type: "", message: "" });
      setCreating(true);
      try {
        const { data } = await apiClient.post("/projects", payload);
        setFeedback({
          type: "success",
          message: `Project "${data.project.name}" created. Discover pages or run automated tests.`,
        });
        await fetchDashboardData();
        setSelectedProject(data.project);
        return true;
      } catch (err) {
        setFeedback({
          type: "error",
          message: err.response?.data?.message || "Failed to create project",
        });
        return false;
      } finally {
        setCreating(false);
      }
    },
    [fetchDashboardData],
  );

  const handleDiscover = useCallback(
    async (projectId) => {
      setFeedback({ type: "", message: "" });
      setDiscoveringId(projectId);
      try {
        const { data } = await apiClient.post(
          `/projects/${projectId}/discover`,
        );
        setSelectedProject(data.project);
        await fetchDashboardData();
        setFeedback({
          type: "success",
          message: `Discovered ${data.project.discoveredPages?.length || 0} pages on ${data.project.name}.`,
        });
      } catch (err) {
        setFeedback({
          type: "error",
          message: err.response?.data?.message || "Discovery failed",
        });
        await fetchDashboardData();
      } finally {
        setDiscoveringId(null);
      }
    },
    [fetchDashboardData],
  );

  const handleRunTests = useCallback(async (projectId) => {
    setFeedback({ type: "", message: "" });
    try {
      const { data } = await apiClient.post(`/projects/${projectId}/scans`);
      setLiveScan(data.scan);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message || "Could not queue automated scan",
      });
    }
  }, []);

  const handleCancelScan = useCallback(async (scanId) => {
    try {
      await apiClient.post(`/scans/${scanId}/cancel`);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to cancel scan",
      });
    }
  }, []);

  const handleDeleteProject = useCallback(
    async (project) => {
      const ok = window.confirm(
        `Delete project "${project.name}"? Associated scan history may also be removed.`,
      );
      if (!ok) return;

      setFeedback({ type: "", message: "" });
      setDeletingProjectId(project._id);
      try {
        await apiClient.delete(`/projects/${project._id}`);
        setProjects((prev) => prev.filter((p) => p._id !== project._id));
        setScans((prev) =>
          prev.filter((s) => (s.project?._id || s.project) !== project._id),
        );
        if (selectedProject?._id === project._id) setSelectedProject(null);
        if (
          activeScan &&
          (activeScan.project?._id || activeScan.project) === project._id
        ) {
          setActiveScan(null);
          setScanResults([]);
        }
        setFeedback({
          type: "success",
          message: `Project "${project.name}" deleted.`,
        });
      } catch (err) {
        setFeedback({
          type: "error",
          message: err.response?.data?.message || "Could not delete project.",
        });
      } finally {
        setDeletingProjectId(null);
      }
    },
    [activeScan, selectedProject],
  );

  const handleDeleteScan = useCallback(
    async (scan) => {
      const label = scan.project?.name || scan.targetUrl;
      const ok = window.confirm(`Delete this test scan for "${label}"?`);
      if (!ok) return;

      setFeedback({ type: "", message: "" });
      setDeletingScanId(scan._id);
      try {
        await apiClient.delete(`/scans/${scan._id}`);
        setScans((prev) => prev.filter((s) => s._id !== scan._id));
        if (activeScan?._id === scan._id) {
          setActiveScan(null);
          setScanResults([]);
        }
        setFeedback({ type: "success", message: "Test scan deleted." });
      } catch (err) {
        setFeedback({
          type: "error",
          message: err.response?.data?.message || "Could not delete scan.",
        });
      } finally {
        setDeletingScanId(null);
      }
    },
    [activeScan],
  );

  const totalPassed = scans.reduce(
    (sum, s) => sum + (s.summary?.passed || 0),
    0,
  );
  const totalFailed = scans.reduce(
    (sum, s) => sum + (s.summary?.failed || 0),
    0,
  );

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-indigo-950 dark:text-white">
            Welcome back, {user?.name || "Developer"}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Run background Playwright scans with live progress updates and
            screenshot evidence.
          </p>
        </div>
        <span className="self-start sm:self-auto rounded-full border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/5 px-3 py-1 text-[11px] font-medium text-indigo-950 dark:text-slate-300 backdrop-blur-sm">
          Socket.IO Live Sync
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 sm:mb-8">
        <StatCard
          label="Total Projects"
          value={String(projects.length)}
          hint="Authorized websites"
          icon={FolderKanban}
        />
        <StatCard
          label="Total Scans"
          value={String(scans.length)}
          hint="Executed test runs"
          icon={ScanSearch}
        />
        <StatCard
          label="Passed Tests"
          value={String(totalPassed)}
          hint="Verified assertions"
          icon={CheckCircle2}
        />
        <StatCard
          label="Failed Tests"
          value={String(totalFailed)}
          hint="Broken links, console & HTTP errors"
          icon={XCircle}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6 items-start">
        <div className="xl:sticky xl:top-24">
          <CreateProjectForm
            creating={creating}
            onCreateProject={handleCreateProject}
          />
        </div>

        <div className="space-y-6">
          <ProjectsCard
            projects={projects}
            loading={loadingProjects}
            selectedProjectId={selectedProject?._id}
            discoveringId={discoveringId}
            deletingProjectId={deletingProjectId}
            liveScanActive={Boolean(liveScan)}
            onSelectProject={handleSelectProject}
            onDiscover={handleDiscover}
            onRunTests={handleRunTests}
            onDeleteProject={handleDeleteProject}
          />
          {/* Project Scan */}

          {feedback.message && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium backdrop-blur-xl ${
                feedback.type === "error"
                  ? "border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200"
                  : "border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3]/90 dark:bg-amber-400/15 text-indigo-950 dark:text-[#FEF08A]"
              }`}
            >
              <span>{feedback.message}</span>
              <button
                type="button"
                onClick={() => setFeedback({ type: "", message: "" })}
                aria-label="Dismiss message"
                className="rounded-lg p-1 opacity-70 hover:opacity-100 transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <LiveScanBanner liveScan={liveScan} onCancelScan={handleCancelScan} />

          <RecentScansCard
            scans={scans}
            activeScanId={activeScan?._id}
            deletingScanId={deletingScanId}
            onOpenScan={handleOpenScan}
            onDeleteScan={handleDeleteScan}
          />

          <ScanResultsPanel
            activeScan={activeScan}
            scanResults={scanResults}
            apiOrigin={API_ORIGIN}
          />

          <DiscoveredPagesCard project={selectedProject} />
        </div>
      </div>
    </DashboardLayout>
  );
}
