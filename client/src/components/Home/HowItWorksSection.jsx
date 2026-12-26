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
  Gauge,
  Bug,
  Camera,
  FileCheck2,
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

const HowItWorksSection = memo(function HowItWorksSection({ onGetStarted }) {
  return (
    <section
      id="how-it-works"
      className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      {/* Header */}
      <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[10px] font-bold text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300">
          <Sparkles className="h-3 w-3" />
          HOW IT WORKS
        </span>

        <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl lg:text-4xl">
          Quality Testing,{" "}
          <span className="bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">
            Made Simple.
          </span>
        </h2>

        <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
          From website discovery to actionable QA reports. Automate your testing
          workflow with TestPilot AI.
        </p>
      </div>

      {/* Workflow */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {STEPS.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.article
              key={item.step}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.3,
                delay: index * 0.05,
              }}
              className="group relative flex flex-col rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-500/5 dark:border-white/10 dark:bg-[#17152b]/80 dark:hover:border-violet-400/40"
            >
              <div className="mb-3 flex items-center justify-between">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-md`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-500">
                  STEP {item.step}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>

              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {item.description}
              </p>

              <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-white/10">
                <span className="inline-flex rounded-md bg-violet-50 px-2 py-1 text-[9px] font-semibold text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                  {item.tag}
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Capabilities */}
      <div className="mt-8 sm:mt-10">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
              Built for Smarter QA
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Essential capabilities in one testing platform.
            </p>
          </div>

          <Sparkles className="h-4 w-4 text-violet-500" />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/70 p-3 transition hover:border-violet-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-violet-400/30"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300">
                  <Icon className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-slate-800 dark:text-slate-200">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[9px] text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Resources */}
      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-violet-50/80 to-indigo-50/80 p-4 dark:border-white/10 dark:from-[#1b1735] dark:to-[#17152b] sm:mt-10 sm:p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Explore TestPilot AI
            </h3>
            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
              Explore the platform, portfolio and development resources.
            </p>
          </div>

          {onGetStarted && (
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500"
            >
              Start Testing
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {RESOURCES.map((res) => {
            const Icon = res.icon;

            return (
              <a
                key={res.title}
                href={res.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/70 p-3 transition hover:border-violet-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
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

                <div className="flex shrink-0 items-center gap-1">
                  <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[9px] font-semibold text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                    {res.badge}
                  </span>
                  <ExternalLink className="h-3 w-3 text-slate-400 transition group-hover:text-violet-500" />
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
