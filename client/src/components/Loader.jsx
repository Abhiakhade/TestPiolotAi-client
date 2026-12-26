import { memo } from "react";
import { ShieldCheck } from "lucide-react";

const Loader = memo(function Loader({
  label = "Loading workspace...",
  subtitle = "Preparing your QA environment",
  fullScreen = false,
  size = "md", // 'sm' | 'md' | 'lg'
}) {
  const ringSizes = {
    sm: "h-7 w-7",
    md: "h-12 w-12",
    lg: "h-16 w-16",
  };

  const iconSizes = {
    sm: "h-3.5 w-3.5",
    md: "h-5 w-5",
    lg: "h-7 w-7",
  };

  const content = (
    <div
      role="status"
      aria-live="polite"
      className="relative flex flex-col items-center justify-center gap-3.5 rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/92 via-[#F2EEFF]/88 to-[#FEFCE8]/90 dark:from-[#1A1538]/85 dark:via-[#14102E]/85 dark:to-[#1E1938]/85 px-7 py-6 backdrop-blur-2xl shadow-[0_16px_50px_rgba(76,29,149,0.12)] dark:shadow-black/50"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_top,rgba(254,240,138,0.28),transparent_65%)] dark:bg-[radial-gradient(circle_at_top,rgba(254,240,138,0.12),transparent_65%)]"
      />

      {/* Dual-Ring Glass Spinner */}
      <div
        className={`relative flex items-center justify-center ${ringSizes[size]}`}
      >
        {/* Outer static track */}
        <span className="absolute inset-0 rounded-full border-2 border-violet-950/10 dark:border-white/10" />

        {/* Rotating Lavender & Lemon arc */}
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-violet-600 border-r-amber-300 dark:border-t-[#FEF08A] dark:border-r-violet-400" />

        {/* Center Shield Icon */}
        <span className="relative flex h-[70%] w-[70%] items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 text-white shadow-sm shadow-violet-500/25">
          <ShieldCheck className={iconSizes[size]} />
        </span>
      </div>

      {/* Text */}
      {(label || subtitle) && (
        <div className="relative text-center space-y-0.5">
          {label && (
            <p className="text-xs sm:text-sm font-semibold tracking-tight text-indigo-950 dark:text-white">
              {label}
            </p>
          )}
          {subtitle && (
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#FAF8FF]/85 via-[#F0EAFF]/85 to-[#FEFCE8]/85 dark:from-[#090716]/90 dark:via-[#120D28]/90 dark:to-[#181432]/90 backdrop-blur-md px-4">
        {content}
      </div>
    );
  }

  return <div className="flex items-center justify-center p-4">{content}</div>;
});

export default Loader;
