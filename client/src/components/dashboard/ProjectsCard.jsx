import { memo } from "react";
import { FlaskConical, Globe, Loader2, Play, Trash2 } from "lucide-react";
import Loader from "../Loader";

const ProjectsCard = memo(function ProjectsCard({
  projects,
  loading,
  selectedProjectId,
  discoveringId,
  deletingProjectId,
  liveScanActive,
  onSelectProject,
  onDiscover,
  onRunTests,
  onDeleteProject,
}) {
  return (
    <section className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 to-[#F3EEFF]/88 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-5 sm:p-6 text-indigo-950 dark:text-slate-100 shadow-sm shadow-violet-950/5 dark:shadow-black/30">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-sm sm:text-base font-bold text-indigo-950 dark:text-white">
          Your Projects
        </h2>
        {projects.length > 0 && (
          <span className="rounded-full border border-amber-400/60 dark:border-amber-300/30 bg-[#FEF9C3]/80 dark:bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-950 dark:text-[#FEF08A]">
            {projects.length} active
          </span>
        )}
      </div>

      {loading ? (
        <Loader
          size="sm"
          label="Loading projects..."
          subtitle="Fetching your authorized sites"
        />
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-950/15 dark:border-white/15 bg-white/40 dark:bg-white/[0.02] p-6 text-center">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            No projects yet. Create one on the left to start discovering and
            testing pages.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((proj) => {
            const isDiscovering = discoveringId === proj._id;
            const isDeleting = deletingProjectId === proj._id;
            const isSelected = selectedProjectId === proj._id;

            return (
              <div
                key={proj._id}
                className={`rounded-2xl border p-4 transition flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 ${
                  isSelected
                    ? "border-amber-400/70 dark:border-amber-300/40 bg-[#FEF9C3]/55 dark:bg-white/[0.08]"
                    : "border-violet-950/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] hover:border-violet-500/30 dark:hover:border-white/20 hover:bg-white/85 dark:hover:bg-white/[0.06]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectProject(proj._id)}
                    className="text-left text-sm font-bold text-indigo-950 dark:text-white hover:text-violet-700 dark:hover:text-[#FEF08A] truncate block cursor-pointer"
                  >
                    {proj.name}
                  </button>
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate flex items-center gap-1.5 mt-1">
                    <Globe className="h-3.5 w-3.5 text-violet-700/70 dark:text-[#FEF08A] shrink-0" />
                    <span className="truncate">{proj.targetUrl}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md border border-violet-950/10 dark:border-white/10 bg-white/80 dark:bg-white/5 px-2 py-0.5 text-slate-700 dark:text-slate-300">
                      {proj.discoveredPagesCount ?? 0} pages discovered
                    </span>
                    <span className="rounded-md border border-emerald-300/70 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/40 px-2 py-0.5 font-medium capitalize text-emerald-800 dark:text-emerald-300">
                      {proj.discoveryStatus}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isDiscovering || isDeleting}
                    onClick={() => onDiscover(proj._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-white/10 hover:bg-[#FEF9C3] dark:hover:bg-white/15 disabled:opacity-60 px-3 py-1.5 text-xs font-medium text-indigo-950 dark:text-slate-100 transition cursor-pointer"
                  >
                    {isDiscovering ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Crawling...
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 text-violet-700 dark:text-[#FEF08A]" />
                        Discover
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={liveScanActive || isDeleting}
                    onClick={() => onRunTests(proj._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-60 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-amber-200/50 transition cursor-pointer"
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-[#FEF08A]" />
                    Run Tests
                  </button>

                  <button
                    type="button"
                    disabled={isDeleting || isDiscovering}
                    onClick={() => onDeleteProject(proj)}
                    title="Delete project"
                    aria-label={`Delete project ${proj.name}`}
                    className="inline-flex items-center justify-center rounded-xl border border-rose-300/70 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 disabled:opacity-60 p-1.5 text-rose-700 dark:text-rose-300 transition cursor-pointer"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
});

export default ProjectsCard;
