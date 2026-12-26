// client/src/components/home/HowItWorksSection.jsx
import { memo } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FlaskConical,
  Globe,
  PlayCircle,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Add & Verify Your Site",
    description:
      "Enter your staging or live website URL and confirm authorization. Built-in SSRF protection validates DNS before launching any browser.",
    icon: ShieldCheck,
    accent: "from-violet-600 to-indigo-700",
    tag: "SSRF-Safe",
  },
  {
    step: "02",
    title: "Discover Pages Automatically",
    description:
      "Our headless Playwright crawler maps internal links, forms, buttons, and HTTP statuses up to your configured depth and page limit.",
    icon: ScanSearch,
    accent: "from-purple-600 to-violet-700",
    tag: "Playwright Crawler",
  },
  {
    step: "03",
    title: "Run Live Scans & Evidence",
    description:
      "Watch real-time Socket.IO progress as TestPilot AI checks broken links, console errors, and layouts—capturing screenshot proof for every check.",
    icon: FlaskConical,
    accent: "from-indigo-600 to-violet-700",
    tag: "Live Socket.IO",
  },
  {
    step: "04",
    title: "AI Diagnosis & Export",
    description:
      "Get root-cause explanations, priority fix steps, scan-to-scan comparisons, and shareable DOC, HTML, or JSON reports named after your project.",
    icon: Sparkles,
    accent: "from-amber-400 to-yellow-500",
    tag: "One-Click Export",
  },
];

// Replace these URLs with your actual live links / YouTube demo whenever ready
const RESOURCES = [
  {
    title: "Watch Quick Walkthrough",
    subtitle: "2-min demo on YouTube",
    href: "https://www.youtube.com/@your-channel-or-demo",
    icon: PlayCircle,
    badge: "Video",
    external: true,
  },
  {
    title: "Live Developer Portfolio",
    subtitle: "abhiakhadeport.netlify.app",
    href: "https://abhiakhadeport.netlify.app",
    icon: Globe,
    badge: "Website",
    external: true,
  },
  {
    title: "Source Code & Docs",
    subtitle: "github.com/Abhiakhade",
    href: "https://github.com/Abhiakhade",
    icon: BookOpen,
    badge: "GitHub",
    external: true,
  },
];

const HowItWorksSection = memo(function HowItWorksSection({ onGetStarted }) {
  return (
    <section
      id="how-it-works"
      className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3]/85 dark:bg-amber-400/15 px-3 py-1 text-[11px] font-semibold text-indigo-950 dark:text-[#FEF08A] backdrop-blur-sm mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          Simple 4-Step Workflow
        </span>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-indigo-950 dark:text-white">
          How TestPilot AI Works
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          From URL to shareable QA report in minutes—no test scripts or manual
          browser setup required.
        </p>
      </div>

      {/* 4 Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.article
              key={item.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="group relative flex flex-col rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/90 to-[#F3EEFF]/80 dark:from-[#1A1538]/85 dark:to-[#130F29]/85 backdrop-blur-xl p-5 sm:p-6 shadow-sm shadow-violet-950/5 dark:shadow-black/30 hover:border-amber-400/70 dark:hover:border-amber-300/40 transition"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-md`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-extrabold tracking-wider text-violet-700/70 dark:text-[#FEF08A]/80">
                  STEP {item.step}
                </span>
              </div>

              <h3 className="text-base font-bold text-indigo-950 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                {item.description}
              </p>

              <div className="mt-4 pt-3 border-t border-violet-950/10 dark:border-white/10">
                <span className="inline-block rounded-lg border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3]/80 dark:bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-950 dark:text-[#FEF08A]">
                  {item.tag}
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Video Demo & Useful Links Strip */}
      <div className="mt-10 rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-r from-[#F4EFFF]/90 via-[#FAF8FF]/90 to-[#FEFCE8]/90 dark:from-[#1C163B]/90 dark:via-[#14102E]/90 dark:to-[#1E1938]/90 backdrop-blur-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-indigo-950 dark:text-white">
              Resources, Demo Video & Links
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Learn more about the architecture, watch a quick walkthrough, or
              explore the source.
            </p>
          </div>
          {onGetStarted && (
            <button
              type="button"
              onClick={onGetStarted}
              className="self-start lg:self-auto inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 px-4 py-2 text-xs font-semibold text-white ring-1 ring-amber-200/50 shadow-sm transition cursor-pointer"
            >
              <span>Try It on Your Site</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FEF08A]" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {RESOURCES.map((res) => {
            const Icon = res.icon;
            return (
              <a
                key={res.title}
                href={res.href}
                target={res.external ? "_blank" : undefined}
                rel={res.external ? "noreferrer noopener" : undefined}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/[0.04] hover:bg-[#FEF9C3]/65 dark:hover:bg-white/[0.09] hover:border-amber-400/70 dark:hover:border-amber-300/40 p-3.5 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300/70 dark:border-amber-300/30 bg-[#FEF9C3] dark:bg-amber-400/15 text-violet-800 dark:text-[#FEF08A]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-indigo-950 dark:text-white truncate">
                        {res.title}
                      </p>
                      <span className="rounded-md bg-violet-100 dark:bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-violet-800 dark:text-slate-300">
                        {res.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {res.subtitle}
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400 group-hover:text-violet-700 dark:group-hover:text-[#FEF08A] transition" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
});

export default HowItWorksSection;
