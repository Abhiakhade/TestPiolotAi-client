// client/src/components/layouts/DashboardSidebar.jsx
import { memo } from "react";
import { FolderKanban, ScanSearch } from "lucide-react";

const DashboardSidebar = memo(function DashboardSidebar({
  activeTab = "overview",
  onSelectTab,
}) {
  return (
    <aside className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 to-[#F3EEFF]/88 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-3 shadow-sm shadow-violet-950/5 dark:shadow-black/30 h-fit flex lg:flex-col gap-1.5 overflow-x-auto">
      <button
        type="button"
        onClick={() => onSelectTab?.("overview")}
        className={`flex shrink-0 items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
          activeTab === "overview"
            ? "bg-[#FEF08A] border border-amber-400/75 text-indigo-950 shadow-2xs"
            : "text-indigo-950/75 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-white/10 hover:text-indigo-950 dark:hover:text-white"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <ScanSearch
            className={`h-4 w-4 ${
              activeTab === "overview"
                ? "text-violet-800"
                : "text-violet-700 dark:text-[#FEF08A]"
            }`}
          />
          <span>Overview</span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab?.("projects")}
        className={`flex shrink-0 items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-medium transition cursor-pointer ${
          activeTab === "projects"
            ? "bg-[#FEF08A] border border-amber-400/75 text-indigo-950 font-semibold shadow-2xs"
            : "text-indigo-950/75 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-white/10 hover:text-indigo-950 dark:hover:text-white"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <FolderKanban className="h-4 w-4 text-violet-700 dark:text-[#FEF08A]" />
          <span>Projects</span>
        </span>
        <span className="rounded-lg border border-violet-950/10 dark:border-white/10 bg-white/80 dark:bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-violet-800 dark:text-[#FEF08A]">
          Live
        </span>
      </button>
    </aside>
  );
});

export default DashboardSidebar;
