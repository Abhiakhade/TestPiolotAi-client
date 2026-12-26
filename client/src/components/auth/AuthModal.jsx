import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Image as ImageIcon,
  Lock,
  Mail,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthAvatarPreview from "./auth/AuthAvatarPreview";
import GoogleAuthButton from "./auth/GoogleAuthButton";

export default function AuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
  } = useAuth();

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!authModalOpen) {
      setError("");
      setSuccess("");
      setSubmitting(false);
      setAvatarLoadError(false);
      return;
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) closeAuthModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authModalOpen, submitting, closeAuthModal]);

  const handleAvatarError = useCallback(() => {
    setAvatarLoadError(true);
  }, []);

  async function handleGoogle() {
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await loginWithGoogle();
      setSuccess("Signed in with Google. Continuing...");
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Google sign-in failed",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (mode === "register") {
      if (name.trim().length < 2) {
        setError("Please enter your name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        await registerWithEmail(
          name.trim(),
          email.trim(),
          password,
          avatarUrl.trim() || undefined,
        );
        setSuccess("Account created! Continuing your action...");
      } else {
        await loginWithEmail(email.trim(), password);
        setSuccess("Signed in! Continuing your action...");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Authentication failed",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !submitting && closeAuthModal()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-indigo-950/35 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl border border-white/80 bg-gradient-to-b from-[#F9F7FF]/95 via-[#F2EEFF]/92 to-[#FEFCE8]/92 backdrop-blur-2xl p-5 sm:p-7 text-indigo-950 shadow-[0_24px_70px_rgba(76,29,149,0.22)]"
          >
            {/* Soft Lavender & Lemon Ambient Glows */}
            <div className="pointer-events-none absolute -top-20 -left-16 h-44 w-56 rounded-full bg-purple-300/35 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-12 h-40 w-56 rounded-full bg-amber-200/55 blur-3xl" />

            {/* Header with Live Avatar */}
            <div className="relative flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <AuthAvatarPreview
                  name={name}
                  email={email}
                  avatarUrl={avatarUrl}
                  avatarLoadError={avatarLoadError}
                  onAvatarError={handleAvatarError}
                />

                <div className="min-w-0">
                  <h2
                    id="auth-modal-title"
                    className="text-base sm:text-lg font-semibold tracking-tight text-indigo-950 truncate"
                  >
                    {mode === "login"
                      ? "Sign in to Ai Testing Platform"
                      : "Create your account"}
                  </h2>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {name.trim() || email.trim()
                      ? `Previewing profile for ${name.trim() || email.trim()}`
                      : "Continue exploring—your current page stays intact."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuthModal}
                disabled={submitting}
                aria-label="Close authentication modal"
                className="shrink-0 rounded-xl border border-indigo-950/10 bg-white/75 p-2 text-slate-700 hover:bg-[#FEF08A]/70 hover:text-indigo-950 focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher with Lemon Active Pill */}
            <div className="relative grid grid-cols-2 rounded-2xl border border-violet-950/10 bg-[#ECE6FF]/80 p-1 mb-4 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-xl py-2 font-medium transition cursor-pointer ${
                  mode === "login"
                    ? "bg-[#FEF08A] text-indigo-950 shadow-xs border border-amber-400/50"
                    : "text-slate-600 hover:text-indigo-950"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-xl py-2 font-medium transition cursor-pointer ${
                  mode === "register"
                    ? "bg-[#FEF08A] text-indigo-950 shadow-xs border border-amber-400/50"
                    : "text-slate-600 hover:text-indigo-950"
                }`}
              >
                Register
              </button>
            </div>

            {/* Google Auth */}
            <GoogleAuthButton disabled={submitting} onClick={handleGoogle} />

            {/* Divider */}
            <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-slate-500">
              <div className="h-px flex-1 bg-violet-950/12" />
              <span>or email</span>
              <div className="h-px flex-1 bg-violet-950/12" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="relative space-y-3.5">
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-indigo-950 mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="h-3.5 w-3.5 text-violet-700/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Abhijit Akhade"
                        className="w-full rounded-xl border border-violet-950/15 bg-white/85 pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 placeholder-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-indigo-950 mb-1.5">
                      Avatar URL{" "}
                      <span className="text-slate-500 font-normal">
                        (optional)
                      </span>
                    </label>
                    <div className="relative">
                      <ImageIcon className="h-3.5 w-3.5 text-violet-700/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={avatarUrl}
                        onChange={(e) => {
                          setAvatarUrl(e.target.value);
                          setAvatarLoadError(false);
                        }}
                        placeholder="https://example.com/avatar.png"
                        className="w-full rounded-xl border border-violet-950/15 bg-white/85 pl-9 pr-3.5 py-2 text-xs text-indigo-950 placeholder-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-indigo-950 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-3.5 w-3.5 text-violet-700/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-violet-950/15 bg-white/85 pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 placeholder-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-indigo-950 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-3.5 w-3.5 text-violet-700/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-violet-950/15 bg-white/85 pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 placeholder-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-300 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  {error}
                </div>
              )}

              {success && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-400/70 bg-[#FEF9C3]/95 px-3.5 py-2.5 text-xs font-medium text-indigo-950">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-700" />
                  <span>{success}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-60 px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-white ring-1 ring-amber-200/50 shadow-md shadow-violet-600/25 transition cursor-pointer"
              >
                <span>
                  {submitting
                    ? "Please wait..."
                    : mode === "login"
                      ? "Continue with Email & Password"
                      : "Create Account"}
                </span>
              </button>
            </form>

            {/* Footer */}
            <div className="relative mt-4 pt-3 border-t border-violet-950/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode((m) => (m === "login" ? "register" : "login"));
                  setError("");
                }}
                className="text-violet-700 hover:text-indigo-950 font-semibold transition cursor-pointer"
              >
                {mode === "login"
                  ? "New user? Register here"
                  : "Already have an account? Sign in"}
              </button>
              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-lg bg-[#FEF9C3]/80 px-2.5 py-1 text-indigo-950/80 hover:bg-[#FEF08A] hover:text-indigo-950 font-medium transition cursor-pointer"
              >
                Stay as guest
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
