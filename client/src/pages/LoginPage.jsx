// client/src/pages/LoginPage.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

export default function LoginPage() {
  const { loginWithEmail } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.message ||
          err?.response?.data?.message ||
          "Unable to sign in. Check your credentials.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#F8F6FF] via-[#EFEAFF] to-[#FEFCE8] dark:from-[#0B091A] dark:via-[#14102E] dark:to-[#1C1838] px-4 py-8 text-indigo-950 dark:text-slate-100">
      <div className="mx-auto flex max-w-7xl justify-end">
        <ThemeToggle />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-80 -translate-x-1/2 rounded-full bg-purple-300/35 dark:bg-violet-600/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-10 right-1/4 h-64 w-72 rounded-full bg-amber-200/50 dark:bg-amber-400/10 blur-3xl"
      />

      <div className="relative flex min-h-[80vh] items-center justify-center">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/80 dark:border-white/15 bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 shadow-md shadow-violet-500/20">
              <ShieldCheck className="h-5 w-5 text-white" strokeWidth={1.75} />
            </div>
            <span className="text-sm font-semibold tracking-tight text-indigo-950 dark:text-white">
              TestPilot AI
            </span>
          </div>

          <div className="rounded-3xl border border-white/80 dark:border-white/15 bg-gradient-to-b from-[#FAF8FF]/92 via-[#F2EEFF]/90 to-[#FEFCE8]/92 dark:from-[#171233]/90 dark:via-[#120E28]/90 dark:to-[#1B1636]/90 p-6 sm:p-8 shadow-[0_24px_70px_rgba(76,29,149,0.16)] dark:shadow-black/50 backdrop-blur-2xl">
            <h1 className="text-xl font-bold tracking-tight text-indigo-950 dark:text-white">
              Sign in to your workspace
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Build with any AI tool. Test automatically. Launch with
              confidence.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 px-3.5 py-3 text-xs font-medium text-rose-800 dark:text-rose-200"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-indigo-950 dark:text-slate-200"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3.5 py-2.5 text-sm text-indigo-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-indigo-950 dark:text-slate-200"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3.5 py-2.5 text-sm text-indigo-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white ring-1 ring-amber-200/50 shadow-md shadow-violet-600/20 transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing in..." : "Sign in"}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            New to TestPilot AI?{" "}
            <Link
              to="/register"
              className="font-semibold text-violet-700 dark:text-[#FEF08A] underline-offset-4 transition hover:text-indigo-950 dark:hover:text-white hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
