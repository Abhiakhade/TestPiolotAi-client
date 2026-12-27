
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, LayoutDashboard, Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";
import LandingFeaturesGrid from "../components/landing/LandingFeaturesGrid";
import { useAuth } from "../context/AuthContext";
import HowItWorksSection from "../components/Home/HowItWorksSection";

import HomeAiAgentBar from "../components/Home/HomeAiAgentBar";
import DevelopmentProcess from "../components/Home/DevelopmentProcess";
import FeedbackSection from "../components/Home/FeedbackSection";


const HERO_IMAGE = "/images/hero-bg.jpg"; // make sure filename matches in client/public/images/

const highlights = [
  "Live scan progress",
  "Automatic screenshots",
  "AI-suggested fixes",
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function LandingPage() {
  const { runOrRequireAuth } = useAuth();
  const navigate = useNavigate();

  function handleStartTesting() {
    runOrRequireAuth(() => {
      navigate("/dashboard");
    });
  }

  return (
    <div className="min-h-screen text-indigo-950 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative isolate overflow-hidden rounded-3xl border border-white/20 shadow-[0_30px_80px_rgba(76,29,149,0.22)] dark:shadow-black/60"
        >
          {/* Background illustration — anchored right so main visuals stay visible */}
          <img
            src={HERO_IMAGE}
            alt=""
            aria-hidden="true"
            loading="eager"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-right"
          />

          {/* Directional overlay: strong on left for crisp text, clearer on right for the artwork */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-indigo-950/92 via-violet-950/75 to-indigo-950/25" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(254,240,138,0.2),transparent_60%)]" />

          {/* Decorative glow */}
          <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-purple-500/25 blur-3xl" />

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="relative px-6 py-12 sm:px-12 sm:py-20 lg:py-24"
          >
            <motion.span
              variants={item}
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/15 px-3.5 py-1 text-xs font-semibold text-[#FEF08A] backdrop-blur-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Testing Platform · Browser + Real-Time + AI Diagnostics
            </motion.span>

            <motion.h1
              variants={item}
              className="mt-5 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              Automated website QA with{" "}
              <span className="bg-gradient-to-r from-[#FEF08A] to-amber-200 bg-clip-text text-transparent">
                live progress
              </span>
              , screenshots, and AI fixes.
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-5 max-w-2xl text-base leading-relaxed text-indigo-100/90 sm:text-lg"
            >
              Explore the platform freely first. Sign in only when you want to
              create projects, run Playwright test suites, compare scan history,
              or export reports.
            </motion.p>

            <motion.ul variants={item} className="mt-6 flex flex-wrap gap-2">
              {highlights.map((text) => (
                <li
                  key={text}
                  className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-50 backdrop-blur-sm"
                >
                  {text}
                </li>
              ))}
            </motion.ul>

            <motion.div
              variants={item}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={handleStartTesting}
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-[#FEF08A] px-5 py-3 text-sm font-semibold text-indigo-950 shadow-lg shadow-amber-500/25 transition hover:-translate-y-0.5 hover:shadow-amber-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-950 cursor-pointer"
              >
                <span>Launch Test Workspace</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>

              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <LayoutDashboard className="h-4 w-4" />
                Preview Dashboard
              </Link>
            </motion.div>
          </motion.div>
        </motion.section>
        <div className="mt-12 sm:mt-16">
          <LandingFeaturesGrid />
        </div>
        <HowItWorksSection onGetStarted={() => navigate("/dashboard")} />
        <HomeAiAgentBar onNavigate={(path) => navigate(path)} />
        <DevelopmentProcess />
        <FeedbackSection />
      </main>
    </div>
  );
}
