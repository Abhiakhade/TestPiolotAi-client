import { memo, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const AuthAvatarPreview = memo(function AuthAvatarPreview({
  name,
  email,
  avatarUrl,
  avatarLoadError,
  onAvatarError,
}) {
  const previewInitials = useMemo(() => {
    const clean = (name || email || "TP").trim();
    const parts = clean.split(/[\s@._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }, [name, email]);

  const showCustomAvatar =
    Boolean(avatarUrl.trim()) &&
    /^https?:\/\//i.test(avatarUrl.trim()) &&
    !avatarLoadError;

  return (
    <div className="relative shrink-0">
      {showCustomAvatar ? (
        <img
          src={avatarUrl.trim()}
          alt="Profile avatar preview"
          onError={onAvatarError}
          className="h-12 w-12 rounded-2xl object-cover ring-2 ring-amber-300/80 dark:ring-amber-300/50 shadow-md shadow-violet-950/15"
        />
      ) : (
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 text-sm sm:text-base font-bold text-white ring-2 ring-white/80 dark:ring-white/20 shadow-md shadow-violet-500/20">
          {previewInitials}
        </div>
      )}
      <span
        title="Live avatar preview"
        className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-amber-300/80 bg-[#FEF9C3] dark:bg-[#1E1938] dark:border-amber-300/40 text-violet-900 dark:text-[#FEF08A] shadow-sm"
      >
        <Sparkles className="h-2.5 w-2.5" />
      </span>
    </div>
  );
});

export default function AuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
  } = useAuth();

  const [mode, setMode] = useState("login");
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-indigo-950/35 dark:bg-[#070512]/70 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl border border-white/80 dark:border-white/15 bg-gradient-to-b from-[#F9F7FF]/95 via-[#F2EEFF]/92 to-[#FEFCE8]/92 dark:from-[#171233]/95 dark:via-[#120E28]/95 dark:to-[#1B1636]/95 backdrop-blur-2xl p-5 sm:p-6 text-indigo-950 dark:text-slate-100 shadow-[0_24px_70px_rgba(76,29,149,0.22)] dark:shadow-black/60"
          >
            <div className="pointer-events-none absolute -top-20 -left-16 h-44 w-56 rounded-full bg-purple-300/35 dark:bg-violet-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-12 h-40 w-56 rounded-full bg-amber-200/55 dark:bg-amber-400/10 blur-3xl" />

            {/* Header */}
            <div className="relative flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <AuthAvatarPreview
                  name={name}
                  email={email}
                  avatarUrl={avatarUrl}
                  avatarLoadError={avatarLoadError}
                  onAvatarError={() => setAvatarLoadError(true)}
                />

                <div className="min-w-0">
                  <h2
                    id="auth-modal-title"
                    className="text-base sm:text-lg font-bold tracking-tight text-indigo-950 dark:text-white truncate"
                  >
                    {mode === "login"
                      ? "Sign in to AI Testing Platform"
                      : "Create your account"}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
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
                className="shrink-0 rounded-xl border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/5 p-2 text-slate-700 dark:text-slate-300 hover:bg-[#FEF08A]/70 dark:hover:bg-white/15 hover:text-indigo-950 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="relative grid grid-cols-2 rounded-2xl border border-violet-950/10 dark:border-white/10 bg-[#ECE6FF]/80 dark:bg-black/40 p-1 mb-4 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-xl py-2 font-semibold transition cursor-pointer ${
                  mode === "login"
                    ? "bg-[#FEF08A] text-indigo-950 shadow-xs border border-amber-400/50"
                    : "text-slate-600 dark:text-slate-400 hover:text-indigo-950 dark:hover:text-white"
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
                className={`rounded-xl py-2 font-semibold transition cursor-pointer ${
                  mode === "register"
                    ? "bg-[#FEF08A] text-indigo-950 shadow-xs border border-amber-400/50"
                    : "text-slate-600 dark:text-slate-400 hover:text-indigo-950 dark:hover:text-white"
                }`}
              >
                Register
              </button>
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2.5 rounded-2xl border border-violet-950/15 dark:border-white/15 bg-white/80 dark:bg-white/10 hover:bg-[#FEF9C3]/85 dark:hover:bg-white/15 hover:border-amber-400/60 disabled:opacity-60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-indigo-950 dark:text-white shadow-xs transition cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin text-violet-700 dark:text-[#FEF08A]" />
              ) : (
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.1C3.23 21.3 7.28 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.26A11.97 11.97 0 0 0 0 12c0 1.93.46 3.76 1.26 5.38l4.02-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.28 0 3.23 2.7 1.26 6.62l4.02 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            {/* Divider */}
            <div className="my-3.5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <div className="h-px flex-1 bg-violet-950/12 dark:bg-white/10" />
              <span>or email</span>
              <div className="h-px flex-1 bg-violet-950/12 dark:bg-white/10" />
            </div>

            {/* Email / Password Form */}
            <form onSubmit={handleSubmit} className="relative space-y-3">
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-indigo-950 dark:text-slate-200 mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="h-3.5 w-3.5 text-violet-700/70 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Abhijit Akhade"
                        className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-indigo-950 dark:text-slate-200 mb-1">
                      Avatar URL{" "}
                      <span className="text-slate-500 font-normal">
                        (optional)
                      </span>
                    </label>
                    <div className="relative">
                      <ImageIcon className="h-3.5 w-3.5 text-violet-700/70 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={avatarUrl}
                        onChange={(e) => {
                          setAvatarUrl(e.target.value);
                          setAvatarLoadError(false);
                        }}
                        placeholder="https://example.com/avatar.png"
                        className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 pl-9 pr-3.5 py-2 text-xs text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-indigo-950 dark:text-slate-200 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-3.5 w-3.5 text-violet-700/70 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-indigo-950 dark:text-slate-200 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-3.5 w-3.5 text-violet-700/70 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:text-rose-200"
                >
                  {error}
                </div>
              )}

              {success && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-400/70 bg-[#FEF9C3]/95 dark:bg-amber-400/15 px-3.5 py-2.5 text-xs font-medium text-indigo-950 dark:text-[#FEF08A]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-700 dark:text-[#FEF08A]" />
                  <span>{success}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-60 px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white ring-1 ring-amber-200/50 shadow-md shadow-violet-600/25 transition cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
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
            <div className="relative mt-4 pt-3 border-t border-violet-950/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode((m) => (m === "login" ? "register" : "login"));
                  setError("");
                }}
                className="text-violet-700 dark:text-[#FEF08A] hover:text-indigo-950 dark:hover:text-white font-semibold transition cursor-pointer"
              >
                {mode === "login"
                  ? "New user? Register here"
                  : "Already have an account? Sign in"}
              </button>
              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-xl border border-violet-950/10 dark:border-white/10 bg-[#FEF9C3]/80 dark:bg-white/10 px-3 py-1.5 text-indigo-950/85 dark:text-slate-200 hover:bg-[#FEF08A] dark:hover:bg-white/20 hover:text-indigo-950 dark:hover:text-white font-medium transition cursor-pointer"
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
