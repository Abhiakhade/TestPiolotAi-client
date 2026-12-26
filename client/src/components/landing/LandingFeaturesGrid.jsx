// client/src/components/landing/LandingFeaturesGrid.jsx
import { memo } from "react";
import { Camera, Cpu, Radio, ShieldCheck } from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "SSRF-Safe Page Discovery",
    desc: "Crawl authorized web apps safely while blocking private/loopback ranges.",
  },
  {
    icon: Radio,
    title: "Live Socket.IO Execution",
    desc: "Track real-time scan progress, cancel mid-run, and inspect outcomes live.",
  },
  {
    icon: Camera,
    title: "Visual Screenshot Proof",
    desc: "Capture viewport evidence across desktop and mobile layout checks.",
  },
  {
    icon: Cpu,
    title: "AI Root-Cause Diagnosis",
    desc: "Get actionable fixes, health scores, scan comparisons, and JSON/HTML exports.",
  },
];

const LandingFeaturesGrid = memo(function LandingFeaturesGrid() {
  return (
    <section className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {FEATURES.map((feat) => {
        const Icon = feat.icon;
        return (
          <div
            key={feat.title}
            className="rounded-2xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/90 to-[#F3EEFF]/85 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-5 shadow-sm shadow-violet-950/5 dark:shadow-black/30 hover:border-amber-400/75 dark:hover:border-amber-300/40 transition"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-white/10 text-violet-800 dark:text-[#FEF08A] mb-3.5">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-semibold text-indigo-950 dark:text-white">
              {feat.title}
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {feat.desc}
            </p>
          </div>
        );
      })}
    </section>
  );
});

export default LandingFeaturesGrid;
