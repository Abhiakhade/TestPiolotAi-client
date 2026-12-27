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
  Menu,
  Home,
  UserRound,
  Loader2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user, openAuthModal, logout, updateUserProfile, deleteUserAccount } =
    useAuth();

  // Navigation states
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Profile states
  const [nameInput, setNameInput] = useState("");
  const [avatarInput, setAvatarInput] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Loading and status states
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const navigate = useNavigate();

  const headerRef = useRef(null);
  const settingsRef = useRef(null);

  // ----------------------------------------
  // Sync user profile
  // ----------------------------------------

  useEffect(() => {
    if (user) {
      setNameInput(user.name || "");
      setAvatarInput(user.avatarUrl || "");
      setAvatarFailed(false);
    } else {
      setNameInput("");
      setAvatarInput("");
      setAvatarFailed(false);
    }
  }, [user]);

  // ----------------------------------------
  // Close menus on outside click / Escape
  // ----------------------------------------

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMobileMenuOpen(false);

        if (!saving) {
          setSettingsOpen(false);
        }
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [saving]);

  // ----------------------------------------
  // Lock background scroll for settings
  // ----------------------------------------

  useEffect(() => {
    if (!settingsOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [settingsOpen]);

  // ----------------------------------------
  // Helpers
  // ----------------------------------------

  const initials = (user?.name || user?.email || "U")
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const closeMenus = () => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const openSettings = () => {
    closeMenus();
    setStatusMsg("");
    setSettingsOpen(true);
  };

  const navigateTo = (path) => {
    closeMenus();
    navigate(path);
  };

  // ----------------------------------------
  // Avatar
  // ----------------------------------------

  const avatar = (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 text-xs font-bold text-white ring-2 ring-white/80 dark:ring-white/20">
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

  // ----------------------------------------
  // Save profile
  // ----------------------------------------

  async function handleSaveProfile(event) {
    event.preventDefault();

    if (!nameInput.trim()) return;

    setSaving(true);
    setStatusMsg("");

    try {
      await updateUserProfile({
        name: nameInput.trim(),
        avatarUrl: avatarInput.trim(),
      });

      setStatusMsg("Profile updated successfully.");
    } catch (error) {
      setStatusMsg(
        error.response?.data?.message || "Failed to update profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------
  // Delete account
  // ----------------------------------------

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete your account and scans? This action cannot be undone.",
    );

    if (!confirmed) return;

    setSaving(true);
    setStatusMsg("");

    try {
      await deleteUserAccount();

      setSettingsOpen(false);
      closeMenus();
      navigate("/");
    } catch (error) {
      setStatusMsg(
        error.response?.data?.message || "Unable to delete account.",
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------
  // Logout
  // ----------------------------------------

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    closeMenus();

    try {
      await logout();
      setSettingsOpen(false);
      navigate("/");
    } finally {
      setLoggingOut(false);
    }
  }

  // ----------------------------------------
  // Navigation links
  // ----------------------------------------

  const navigationLinks = [
    {
      label: "Overview",
      path: "/",
      icon: Home,
    },
    {
      label: "Workspace",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
  ];

  return (
    <>
      {/* ====================================== */}
      {/* NAVBAR */}
      {/* ====================================== */}

      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-violet-950/10 bg-[#F6F3FF]/90 shadow-sm backdrop-blur-2xl transition-colors duration-300 dark:border-white/10 dark:bg-[#0F0C24]/90"
      >
        {/* Background gradient */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-violet-300/15 via-transparent to-amber-200/20 dark:from-violet-600/10 dark:to-amber-400/5" />

        <div className="relative mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">
          {/* ====================================== */}
          {/* LOGO */}
          {/* ====================================== */}

          <Link
            to="/"
            onClick={closeMenus}
            className="group flex shrink-0 items-center gap-2.5 sm:gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/80 bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 shadow-md shadow-violet-500/20 transition duration-300 group-hover:scale-105 sm:h-10 sm:w-10 dark:border-white/15">
              <ShieldCheck className="h-5 w-5 text-white" />
            </span>

            <span>
              <span className="block text-sm font-bold tracking-tight text-indigo-950 dark:text-white sm:text-base">
                TestPilot{" "}
                <span className="text-violet-700 dark:text-[#FEF08A]">AI</span>
              </span>

              <span className="hidden text-[9px] font-medium tracking-[0.18em] text-slate-600 dark:text-slate-400 sm:block">
                INTELLIGENT TESTING
              </span>
            </span>
          </Link>

          {/* ====================================== */}
          {/* DESKTOP NAVIGATION */}
          {/* ====================================== */}

          <nav className="hidden items-center gap-2 md:flex">
            {navigationLinks.map(({ label, path }) => (
              <Link
                key={path}
                to={path}
                className="rounded-xl px-4 py-2.5 text-xs font-medium text-indigo-950/80 transition hover:bg-white/80 hover:text-indigo-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* ====================================== */}
          {/* RIGHT ACTIONS */}
          {/* ====================================== */}

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />

            {/* Authentication */}
            {!user ? (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="group flex items-center gap-2 rounded-xl border border-amber-400/70 bg-[#FEF08A] px-3 py-2.5 text-xs font-semibold text-indigo-950 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#FDE047] sm:px-4 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-800" />
                Login
              </button>
            ) : (
              /* User Profile */
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((previous) => !previous);
                    setMobileMenuOpen(false);
                  }}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label="Open user profile menu"
                  className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-2.5 transition duration-300 sm:pr-3 cursor-pointer ${
                    menuOpen
                      ? "border-amber-400/70 bg-[#FEF9C3]/90 dark:bg-white/15"
                      : "border-violet-950/15 bg-white/80 hover:border-amber-400/60 hover:bg-[#FEF9C3]/75 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/15"
                  }`}
                >
                  {avatar}

                  <span className="hidden max-w-[110px] truncate text-xs font-medium text-indigo-950 dark:text-slate-200 sm:block">
                    {user.name || "My Account"}
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 text-violet-900/70 transition-transform duration-300 dark:text-slate-400 ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Profile Dropdown */}
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-3 w-[min(288px,calc(100vw-24px)] origin-top-right rounded-2xl border border-white/80 bg-gradient-to-b from-[#FAF8FF]/95 to-[#FEFCE8]/95 p-2 text-indigo-950 shadow-[0_20px_50px_rgba(76,29,149,0.18)] backdrop-blur-2xl dark:border-white/15 dark:from-[#181336]/95 dark:to-[#120E28]/95 dark:text-slate-100 dark:shadow-black/60"
                  >
                    {/* User Information */}
                    <div className="flex items-center gap-3 rounded-xl border border-violet-950/10 bg-white/75 p-3 dark:border-white/10 dark:bg-white/5">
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
                      role="menuitem"
                      onClick={() => navigateTo("/dashboard")}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-indigo-950 transition hover:bg-[#ECE6FF]/90 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <LayoutDashboard className="h-4 w-4 text-violet-700 dark:text-[#FEF08A]" />
                      Profile & Workspace
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={openSettings}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-indigo-950 transition hover:bg-[#FEF9C3] dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Settings className="h-4 w-4 text-amber-600 dark:text-[#FEF08A]" />
                      Account Settings
                    </button>

                    <div className="my-2 h-px bg-violet-950/10 dark:bg-white/10" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-300 dark:hover:bg-rose-500/10 cursor-pointer"
                    >
                      {loggingOut ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <LogOut className="h-4 w-4" />
                      )}

                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ====================================== */}
            {/* MOBILE MENU BUTTON */}
            {/* ====================================== */}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((previous) => !previous);
                setMenuOpen(false);
              }}
              aria-label={
                mobileMenuOpen ? "Close navigation" : "Open navigation"
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-950/10 bg-white/75 text-indigo-950 transition hover:bg-[#FEF9C3] md:hidden dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* ====================================== */}
        {/* MOBILE NAVIGATION */}
        {/* ====================================== */}

        <div
          id="mobile-navigation"
          className={`relative grid overflow-hidden border-t border-violet-950/10 transition-[grid-template-rows,opacity] duration-300 ease-in-out md:hidden dark:border-white/10 ${
            mobileMenuOpen
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0 pointer-events-none"
          }`}
          aria-hidden={!mobileMenuOpen}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="mx-auto max-w-7xl space-y-2 px-4 py-4 sm:px-6">
              {/* Mobile Links */}
              {navigationLinks.map(({ label, path, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-indigo-950 transition hover:border-violet-200 hover:bg-white/80 dark:text-slate-200 dark:hover:border-white/10 dark:hover:bg-white/10"
                >
                  <Icon className="h-4 w-4 text-violet-700 dark:text-[#FEF08A]" />
                  {label}
                </Link>
              ))}

              {/* Mobile Account Section */}
              {user && (
                <>
                  <div className="my-2 h-px bg-violet-950/10 dark:bg-white/10" />

                  <div className="flex items-center gap-3 rounded-xl border border-violet-950/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
                    {avatar}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-indigo-950 dark:text-white">
                        {user.name || "User"}
                      </p>

                      <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo("/dashboard")}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-indigo-950 transition hover:bg-white/80 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <UserRound className="h-4 w-4 text-violet-700 dark:text-[#FEF08A]" />
                    Profile & Workspace
                  </button>

                  <button
                    type="button"
                    onClick={openSettings}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-indigo-950 transition hover:bg-white/80 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Settings className="h-4 w-4 text-amber-600 dark:text-[#FEF08A]" />
                    Account Settings
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-300 dark:hover:bg-rose-500/10 cursor-pointer"
                  >
                    {loggingOut ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}

                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </>
              )}

              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    openAuthModal();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FEF08A] px-4 py-3 text-sm font-semibold text-indigo-950 transition hover:bg-[#FDE047] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-violet-800" />
                  Login to TestPilot AI
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ====================================== */}
      {/* ACCOUNT SETTINGS MODAL */}
      {/* ====================================== */}

      {settingsOpen && user && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-indigo-950/45 p-0 backdrop-blur-xl sm:items-center sm:p-5 dark:bg-black/75"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setSettingsOpen(false);
            }
          }}
        >
          <div
            ref={settingsRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            className="relative my-auto max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl border border-white/80 bg-gradient-to-b from-[#F9F7FF]/95 via-[#F2EEFF]/95 to-[#FEFCE8]/95 p-5 text-indigo-950 shadow-[0_24px_70px_rgba(76,29,149,0.22)] backdrop-blur-2xl sm:rounded-3xl sm:p-7 dark:border-white/15 dark:from-[#171233]/95 dark:via-[#120E28]/95 dark:to-[#1B1636]/95 dark:text-slate-100 dark:shadow-black/60"
          >
            {/* Background Effects */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-purple-300/35 blur-3xl dark:bg-violet-600/20" />

            <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-amber-200/55 blur-3xl dark:bg-amber-400/10" />

            <div className="relative">
              {/* Modal Header */}
              <div className="mb-6 flex items-start justify-between gap-3">
                <div>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/60 bg-[#FEF9C3] dark:border-white/15 dark:bg-white/10">
                    <Settings className="h-5 w-5 text-violet-800 dark:text-[#FEF08A]" />
                  </div>

                  <h3
                    id="settings-title"
                    className="text-lg font-semibold text-indigo-950 dark:text-white"
                  >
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
                  className="rounded-xl border border-violet-950/10 bg-white/75 p-2 text-slate-700 transition hover:bg-[#FEF08A]/70 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* User Preview */}
              <div className="mb-6 flex items-center gap-4 rounded-2xl border border-white/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5">
                {avatar}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-indigo-950 dark:text-white">
                    {user.name || "User"}
                  </p>

                  <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Profile Form */}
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
                    onChange={(event) => setNameInput(event.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-violet-950/15 bg-white/85 px-4 py-3 text-sm text-indigo-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-amber-300/60 dark:border-white/15 dark:bg-black/35 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-black/50"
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
                    onChange={(event) => {
                      setAvatarInput(event.target.value);
                      setAvatarFailed(false);
                    }}
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full rounded-xl border border-violet-950/15 bg-white/85 px-4 py-3 text-sm text-indigo-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-amber-300/60 dark:border-white/15 dark:bg-black/35 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-black/50"
                  />

                  <p className="mt-2 text-[10px] text-slate-500 dark:text-slate-400">
                    Use a publicly accessible image URL.
                  </p>
                </div>

                {/* Status */}
                {statusMsg && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
                      statusMsg.includes("successfully")
                        ? "border-amber-400/70 bg-[#FEF9C3]/95 text-indigo-950 dark:bg-amber-400/15 dark:text-[#FEF08A]"
                        : "border-rose-300 bg-rose-50/90 text-rose-800 dark:border-rose-500/35 dark:bg-rose-950/50 dark:text-rose-200"
                    }`}
                  >
                    {statusMsg}
                  </div>
                )}

                {/* Save */}
                <button
                  type="submit"
                  disabled={saving || !nameInput.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 py-3 text-xs font-semibold text-white shadow-md shadow-violet-600/20 ring-1 ring-amber-200/50 transition hover:from-violet-500 hover:to-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}

                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </form>

              {/* Danger Zone */}
              <div className="mt-7 border-t border-violet-950/10 pt-5 dark:border-white/10">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-300">
                  Danger Zone
                </p>

                <div className="flex flex-col gap-3 rounded-xl border border-rose-300/70 bg-rose-50/80 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-rose-500/25 dark:bg-rose-950/35">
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
                    className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-300 bg-white px-4 py-2.5 text-[11px] font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Account
                  </button>
                </div>
              </div>

              {/* Bottom spacing for mobile */}
              <div className="h-2 sm:hidden" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
