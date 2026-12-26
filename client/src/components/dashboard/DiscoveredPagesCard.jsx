import { memo } from "react";

const DiscoveredPagesCard = memo(function DiscoveredPagesCard({ project }) {
  if (!project) return null;

  const pages = project.discoveredPages || [];

  return (
    <section className="rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 to-[#F3EEFF]/88 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-5 text-indigo-950 dark:text-slate-100 shadow-sm shadow-violet-950/5 dark:shadow-black/30">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-indigo-950 dark:text-white">
            Discovered Pages — {project.name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {pages.length} pages recorded
          </p>
        </div>
        <span className="rounded-lg border border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3] dark:bg-amber-400/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-950 dark:text-[#FEF08A]">
          {project.discoveryStatus}
        </span>
      </div>

      {pages.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-violet-950/15 dark:border-white/10 text-slate-600 dark:text-slate-400">
                <th className="py-2 pr-3">Page URL</th>
                <th className="py-2 px-2">HTTP</th>
                <th className="py-2 px-2">Links</th>
                <th className="py-2 px-2">Buttons</th>
                <th className="py-2 pl-2">Forms</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-violet-950/10 dark:divide-white/10 text-indigo-950 dark:text-slate-200">
              {pages.map((pg, idx) => (
                <tr key={`${pg.url}-${idx}`}>
                  <td className="py-2 pr-3 max-w-xs truncate" title={pg.url}>
                    <div className="font-semibold text-indigo-950 dark:text-white truncate">
                      {pg.title}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {pg.url}
                    </div>
                  </td>
                  <td className="py-2 px-2">{pg.statusCode ?? "—"}</td>
                  <td className="py-2 px-2">{pg.linksCount}</td>
                  <td className="py-2 px-2">{pg.buttonsCount}</td>
                  <td className="py-2 pl-2">{pg.formsCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-slate-600 dark:text-slate-400">
          No pages discovered yet for this project.
        </p>
      )}
    </section>
  );
});

export default DiscoveredPagesCard;
