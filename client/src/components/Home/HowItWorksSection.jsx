import { memo, useEffect, useState } from "react";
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
  Gauge,
  Bug,
  Camera,
  FileCheck2,
  Sun,
  Moon,
} from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Connect Your Website",
    description:
      "Add your staging or live URL. Verify authorization with built-in URL validation and SSRF protection.",
    icon: ShieldCheck,
    tag: "Secure Setup",
    accent: "from-violet-600 to-indigo-600",
  },
  {
    step: "02",
    title: "Discover Website Pages",
    description:
      "Automatically crawl internal pages and discover links, forms and navigation paths using Playwright.",
    icon: ScanSearch,
    tag: "Smart Crawling",
    accent: "from-indigo-600 to-blue-600",
  },
  {
    step: "03",
    title: "Run Automated Tests",
    description:
      "Execute browser checks, detect broken links and console errors, capture screenshots and track live progress.",
    icon: FlaskConical,
    tag: "Live Testing",
    accent: "from-blue-600 to-cyan-600",
  },
  {
    step: "04",
    title: "Analyze & Export Results",
    description:
      "Review failures, inspect evidence, get AI-assisted diagnosis and export detailed testing reports.",
    icon: Sparkles,
    tag: "Smart Reports",
    accent: "from-amber-500 to-orange-500",
  },
];

const CAPABILITIES = [
  {
    icon: Globe,
    title: "Website Crawling",
    description: "Discover internal pages",
  },
  {
    icon: Bug,
    title: "Bug Detection",
    description: "Identify website issues",
  },
  {
    icon: Camera,
    title: "Visual Evidence",
    description: "Screenshot-based results",
  },
  {
    icon: Gauge,
    title: "Scan Monitoring",
    description: "Track live test progress",
  },
  {
    icon: FileCheck2,
    title: "QA Reports",
    description: "Export scan results",
  },
  {
    icon: ShieldCheck,
    title: "Secure Scanning",
    description: "Validate target URLs",
  },
];

const RESOURCES = [
  {
    title: "Project Demo",
    subtitle: "Explore TestPilot AI",
    href: "https://aiwebsitetesting.vercel.app/",
    icon: PlayCircle,
    badge: "Live",
  },
  {
    title: "Developer Portfolio",
    subtitle: "abhijitakhadeport.netlify.app",
    href: "https://abhiakhadeport.netlify.app/",
    icon: Globe,
    badge: "Portfolio",
  },
  {
    title: "Source Code",
    subtitle: "Explore GitHub projects",
    href: "https://github.com/Abhiakhade",
    icon: BookOpen,
    badge: "GitHub",
  },
];

function getInitialDarkMode() {
  if (typeof window === "undefined") return false;
  const saved = window.localStorage.getItem("theme");
  if (saved === "dark") return true;
  if (saved === "light") return false;
  return document.documentElement.classList.contains("dark");
}

const HowItWorksSection = memo(function HowItWorksSection({ onGetStarted }) {
  const [isDark, setIsDark] = useState(getInitialDarkMode);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      window.localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      window.localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return (
    <section
      id="how-it-works"
      className="relative mx-auto w-full max-w-7xl px-4 py-10 transition-colors duration-300 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-8 -z-10 mx-auto h-56 max-w-3xl rounded-full bg-gradient-to-r from-violet-500/10 via-indigo-500/10 to-amber-400/10 blur-3xl dark:from-violet-500/15 dark:via-indigo-500/10 dark:to-amber-400/5 sm:h-64"
      />

      {/* Top Row: Badge + Responsive Light/Dark Toggle */}
      <div className="mb-8 flex flex-col items-center justify-center gap-3 sm:relative sm:mb-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/90 bg-violet-50/90 px-3 py-1 text-[10px] font-bold tracking-wider text-violet-700 shadow-xs backdrop-blur-sm dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-300">
          <Sparkles className="h-3 w-3" />
          HOW IT WORKS
        </span>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-md transition-all hover:border-violet-300 hover:bg-violet-50/70 focus:outline-none focus:ring-2 focus:ring-violet-400/60 dark:border-white/15 dark:bg-[#1b1735]/90 dark:text-slate-200 dark:hover:border-violet-400/40 dark:hover:bg-[#231e44] sm:absolute sm:top-0 sm:right-0"
        >
          {isDark ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-violet-600" />
              <span>Dark</span>
            </>
          )}
        </button>

        {/* Header Text */}
        <div className="mx-auto mt-1 max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl lg:text-4xl">
            Quality Testing,{" "}
            <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Made Simple.
            </span>
          </h2>

          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
            From website discovery to actionable QA reports. Automate your
            testing workflow with TestPilot AI.
          </p>
        </div>
      </div>

      {/* Workflow Grid */}
      <div className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {/* Desktop Connector Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-11 right-12 left-12 hidden h-px bg-gradient-to-r from-violet-200 via-indigo-200 to-amber-200 dark:from-violet-500/25 dark:via-indigo-500/25 dark:to-amber-500/25 lg:block"
        />

        {STEPS.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.article
              key={item.step}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.35,
                delay: index * 0.06,
                ease: "easeOut",
              }}
              className="group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-300/90 hover:bg-white hover:shadow-lg hover:shadow-violet-500/10 dark:border-white/10 dark:bg-[#17152b]/85 dark:hover:border-violet-400/40 dark:hover:bg-[#1b1834] sm:p-5"
            >
              <div className="mb-3.5 flex items-center justify-between gap-2 sm:mb-4">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-md shadow-indigo-500/15 transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10`}
                >
                  <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                </div>

                <span className="rounded-full border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[10px] font-bold tracking-widest text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                  STEP {item.step}
                </span>
              </div>

              <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                {item.title}
              </h3>

              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {item.description}
              </p>

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
                <span className="inline-flex rounded-md border border-violet-100 bg-violet-50/90 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
                  {item.tag}
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Capabilities */}
      <div className="mt-9 sm:mt-12">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
              Built for Smarter QA
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Essential capabilities in one testing platform.
            </p>
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-200/80 bg-violet-50 text-violet-600 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
            <Sparkles className="h-4 w-4" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/75 p-3 shadow-xs backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-white hover:shadow-sm dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-violet-400/35 dark:hover:bg-white/[0.06]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-400/10 dark:text-violet-300 dark:group-hover:bg-violet-500 dark:group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-slate-800 dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Resources */}
      <div className="mt-9 rounded-2xl border border-violet-200/70 bg-gradient-to-br from-violet-50/90 via-indigo-50/75 to-amber-50/60 p-4 shadow-sm backdrop-blur-md dark:border-white/10 dark:from-[#1b1735] dark:via-[#17152b] dark:to-[#1e1938] sm:mt-12 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
              Explore TestPilot AI
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 sm:text-xs">
              Explore the platform, portfolio and development resources.
            </p>
          </div>

          {onGetStarted && (
            <button
              type="button"
              onClick={onGetStarted}
              className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition-all hover:from-violet-500 hover:to-indigo-500 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-400/60 sm:w-fit sm:py-2"
            >
              Start Testing
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {RESOURCES.map((res) => {
            const Icon = res.icon;

            return (
              <a
                key={res.title}
                href={res.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-violet-400/35 dark:hover:bg-white/[0.08] sm:p-3.5"
              >
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100/90 text-violet-700 transition-colors group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-400/10 dark:text-violet-300 dark:group-hover:bg-violet-500 dark:group-hover:text-white sm:h-9 sm:w-9">
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {res.title}
                    </p>
                    <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                      {res.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="rounded-md border border-violet-100 bg-violet-50 px-1.5 py-0.5 text-[9px] font-semibold text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
                    {res.badge}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-violet-500" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
});

export default HowItWorksSection;
