import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AuthModal from "./components/AuthModal";
import Loader from "./components/Loader";
import { ConfirmProvider } from "./context/ConfirmContext";
import { Analytics } from "@vercel/analytics/next";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ScanReportPage = lazy(() => import("./pages/ScanReportPage"));

function RouteFallback() {
  return (
    <Loader fullScreen label="Loading workspace..." subtitle="TestPilot AI" />
  );
}

export default function App() {
  return (
    <Analytics>
      <ThemeProvider>
        <AuthProvider>
          <ConfirmProvider>
            <BrowserRouter>
              <div className="relative min-h-screen overflow-x-clip bg-gradient-to-br from-[#FAF8FF] via-[#F0EAFF] to-[#FEFCE8] text-indigo-950 transition-colors duration-300 dark:from-[#090716] dark:via-[#120D28] dark:to-[#181432] dark:text-slate-100">
                {/* Subtle Dot Grid Pattern for Modern QA Studio Depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed inset-0 bg-[radial-gradient(#7c3aed_0.75px,transparent_0.75px)] [background-size:28px_28px] opacity-[0.06] dark:bg-[radial-gradient(#fde047_0.75px,transparent_0.75px)] dark:opacity-[0.05]"
                />

                {/* Soft Lavender & Lemon Ambient Orbs (Responsive Sizes + GPU-Accelerated) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed -top-36 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-violet-300/35 blur-[100px] will-change-transform dark:bg-violet-600/20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed top-[22%] -right-28 h-64 w-64 sm:h-88 sm:w-88 rounded-full bg-amber-200/50 blur-[110px] will-change-transform dark:bg-amber-400/12"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed -bottom-36 left-1/4 h-72 w-80 sm:h-96 sm:w-[30rem] rounded-full bg-purple-200/40 blur-[120px] will-change-transform dark:bg-indigo-600/20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed bottom-12 right-[15%] h-48 w-48 sm:h-64 sm:w-64 rounded-full bg-yellow-100/60 blur-[90px] will-change-transform dark:bg-yellow-300/8"
                />

                <AuthModal />

                <div className="relative z-10">
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      <Route path="/" element={<LandingPage />} />
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route
                        path="/scans/:scanId"
                        element={<ScanReportPage />}
                      />
                      <Route path="*" element={<LandingPage />} />
                    </Routes>
                  </Suspense>
                </div>
              </div>
            </BrowserRouter>
          </ConfirmProvider>
        </AuthProvider>
      </ThemeProvider>
    </Analytics>
  );
}
