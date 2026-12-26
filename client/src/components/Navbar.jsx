import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  Settings,
  ShieldCheck,
  Trash2,
  LayoutDashboard,
  X,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user, openAuthModal, logout, updateUserProfile, deleteUserAccount } =
    useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [avatarInput, setAvatarInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setNameInput(user.name || "");
      setAvatarInput(user.avatarUrl || "");
      setAvatarFailed(false);
    }
  }, [user]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        if (!saving) setSettingsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [saving]);

  const initials = (user?.name || user?.email || "U").slice(0, 2).toUpperCase();

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    try {
      await updateUserProfile({
        name: nameInput.trim(),
        avatarUrl: avatarInput.trim(),
      });
      setStatusMsg("Profile updated successfully.");
    } catch (err) {
      setStatusMsg(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete your account and scans?",
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      await deleteUserAccount();
      setSettingsOpen(false);
      setMenuOpen(false);
      navigate("/");
    } catch (err) {
      setStatusMsg(err.response?.data?.message || "Unable to delete account.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    navigate("/");
  }

  const avatar = (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 text-xs font-bold text-white ring-2 ring-white/80 dark:ring-white/20">
      {user?.avatarUrl && !avatarFailed ? (
        <img
          src={user.avatarUrl}
          alt={user.name || "User avatar"}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setAvatarFailed(true)}
        />
      ) : (
        initials
      )}
    </span>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-violet-950/10 dark:border-white/10 bg-[#F6F3FF]/80 dark:bg-[#0F0C24]/80 shadow-xs backdrop-blur-2xl transition-colors">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-violet-300/15 via-transparent to-amber-200/20 dark:from-violet-600/10 dark:to-amber-400/5" />

        <div className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 dark:border-white/15 bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 shadow-md shadow-violet-500/20 transition duration-300 group-hover:scale-105">
              <ShieldCheck className="h-5 w-5 text-white" />
            </span>

            <span>
              <span className="block text-sm font-bold tracking-tight text-indigo-950 dark:text-white sm:text-base">
                TestPilot{" "}
                <span className="text-violet-700 dark:text-[#FEF08A]">AI</span>
              </span>
              <span className="hidden text-[10px] font-medium tracking-[0.18em] text-slate-600 dark:text-slate-400 sm:block">
                INTELLIGENT TESTING
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            <Link
              to="/"
              className="rounded-xl px-4 py-2 text-xs font-medium text-indigo-950/80 dark:text-slate-300 transition hover:bg-white/80 dark:hover:bg-white/10 hover:text-indigo-950 dark:hover:text-white"
            >
              Overview
            </Link>

            <Link
              to="/dashboard"
              className="rounded-xl px-4 py-2 text-xs font-medium text-indigo-950/80 dark:text-slate-300 transition hover:bg-white/80 dark:hover:bg-white/10 hover:text-indigo-950 dark:hover:text-white"
            >
              Workspace
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <Link
              to="/dashboard"
              className="md:hidden rounded-xl border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/10 px-2.5 py-2 text-xs font-medium text-indigo-950 dark:text-slate-200 transition hover:bg-[#FEF9C3] dark:hover:bg-white/15"
            >
              Workspace
            </Link>

            {!user ? (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="group flex items-center gap-2 rounded-xl border border-amber-400/70 bg-[#FEF08A] px-4 py-2.5 text-xs font-semibold text-indigo-950 shadow-xs transition duration-300 hover:-translate-y-0.5 hover:bg-[#FDE047] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-800" />
                Login
              </button>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-label="Open user profile menu"
                  className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 transition duration-300 cursor-pointer ${
                    menuOpen
                      ? "border-amber-400/70 bg-[#FEF9C3]/90 dark:bg-white/15"
                      : "border-violet-950/15 dark:border-white/15 bg-white/80 dark:bg-white/10 hover:border-amber-400/60 hover:bg-[#FEF9C3]/75 dark:hover:bg-white/15"
                  }`}
                >
                  {avatar}

                  <span className="hidden max-w-[110px] truncate text-xs font-medium text-indigo-950 dark:text-slate-200 sm:block">
                    {user.name || "My Account"}
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 text-violet-900/70 dark:text-slate-400 transition-transform duration-300 ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-3 w-72 origin-top-right rounded-2xl border border-white/80 dark:border-white/15 bg-gradient-to-b from-[#FAF8FF]/95 to-[#FEFCE8]/95 dark:from-[#181336]/95 dark:to-[#120E28]/95 p-2 text-indigo-950 dark:text-slate-100 shadow-[0_20px_50px_rgba(76,29,149,0.18)] dark:shadow-black/60 backdrop-blur-2xl">
                    <div className="flex items-center gap-3 rounded-xl border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/5 p-3">
                      {avatar}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-indigo-950 dark:text-white">
                          {user.name || "User"}
                        </p>
                        <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="my-2 h-px bg-violet-950/10 dark:bg-white/10" />

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/dashboard");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-indigo-950 dark:text-slate-200 transition hover:bg-[#ECE6FF]/90 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <LayoutDashboard className="h-4 w-4 text-violet-700 dark:text-[#FEF08A]" />
                      Profile & Workspace
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setStatusMsg("");
                        setSettingsOpen(true);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-indigo-950 dark:text-slate-200 transition hover:bg-[#FEF9C3] dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Settings className="h-4 w-4 text-amber-600 dark:text-[#FEF08A]" />
                      Account Settings
                    </button>

                    <div className="my-2 h-px bg-violet-950/10 dark:bg-white/10" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-rose-700 dark:text-rose-300 transition hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {settingsOpen && user && (
        <div
          onClick={() => !saving && setSettingsOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-y-auto bg-indigo-950/35 dark:bg-black/70 p-2.5 sm:p-5 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/80 dark:border-white/15 bg-gradient-to-b from-[#F9F7FF]/95 via-[#F2EEFF]/92 to-[#FEFCE8]/92 dark:from-[#171233]/95 dark:via-[#120E28]/95 dark:to-[#1B1636]/95 p-5 text-indigo-950 dark:text-slate-100 shadow-[0_24px_70px_rgba(76,29,149,0.22)] dark:shadow-black/60 backdrop-blur-2xl sm:p-7"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-purple-300/35 dark:bg-violet-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-amber-200/55 dark:bg-amber-400/10 blur-3xl" />

            <div className="relative">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/60 bg-[#FEF9C3] dark:bg-white/10 dark:border-white/15">
                    <Settings className="h-5 w-5 text-violet-800 dark:text-[#FEF08A]" />
                  </div>

                  <h3 className="text-lg font-semibold text-indigo-950 dark:text-white">
                    Account Settings
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Manage your profile information.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close settings"
                  className="rounded-xl border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/5 p-2 text-slate-700 dark:text-slate-300 transition hover:bg-[#FEF08A]/70 dark:hover:bg-white/15 hover:text-indigo-950 dark:hover:text-white disabled:opacity-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-6 flex items-center gap-4 rounded-2xl border border-white/80 dark:border-white/10 bg-white/75 dark:bg-white/5 p-4">
                <span className="h-12 w-12">{avatar}</span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-indigo-950 dark:text-white">
                    {user.name || "User"}
                  </p>
                  <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                    {user.email}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-2 block text-xs font-medium text-indigo-950 dark:text-slate-200"
                  >
                    Display Name
                  </label>

                  <input
                    id="profile-name"
                    type="text"
                    required
                    maxLength={60}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-4 py-3 text-sm text-indigo-950 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:ring-2 focus:ring-amber-300/60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-avatar"
                    className="mb-2 block text-xs font-medium text-indigo-950 dark:text-slate-200"
                  >
                    Profile Image URL
                  </label>

                  <input
                    id="profile-avatar"
                    type="url"
                    value={avatarInput}
                    onChange={(e) => setAvatarInput(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-4 py-3 text-sm text-indigo-950 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white dark:focus:bg-black/50 focus:ring-2 focus:ring-amber-300/60"
                  />

                  <p className="mt-2 text-[10px] text-slate-500 dark:text-slate-400">
                    Use a publicly accessible image URL.
                  </p>
                </div>

                {statusMsg && (
                  <div
                    role="status"
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
                      statusMsg.includes("successfully")
                        ? "border-amber-400/70 bg-[#FEF9C3]/95 dark:bg-amber-400/15 text-indigo-950 dark:text-[#FEF08A]"
                        : "border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200"
                    }`}
                  >
                    {statusMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving || !nameInput.trim()}
                  className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 py-3 text-xs font-semibold text-white ring-1 ring-amber-200/50 shadow-md shadow-violet-600/20 transition hover:from-violet-500 hover:to-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </form>

              <div className="mt-7 border-t border-violet-950/10 dark:border-white/10 pt-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-300">
                  Danger Zone
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300/70 dark:border-rose-500/25 bg-rose-50/80 dark:bg-rose-950/35 p-3">
                  <div>
                    <p className="text-xs font-semibold text-rose-900 dark:text-rose-200">
                      Delete Account
                    </p>
                    <p className="mt-1 text-[10px] text-rose-700/80 dark:text-rose-300/80">
                      Permanently delete account and scans.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDeleteAccount}
                    className="flex shrink-0 items-center gap-2 rounded-lg border border-rose-300 dark:border-rose-500/35 bg-white dark:bg-rose-500/15 px-3 py-2 text-[11px] font-medium text-rose-700 dark:text-rose-200 transition hover:bg-rose-100 dark:hover:bg-rose-500/25 disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
