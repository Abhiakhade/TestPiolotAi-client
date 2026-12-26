import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";

const UserProfileMenu = memo(function UserProfileMenu({
  user,
  onOpenSettings,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const initials = (user?.name || user?.email || "U").slice(0, 2).toUpperCase();

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        aria-expanded={menuOpen}
        aria-label="Open user profile menu"
        className="flex items-center gap-2 rounded-full border border-violet-950/15 bg-white/80 hover:bg-[#FEF9C3]/90 hover:border-amber-400/60 py-1 pl-1.5 pr-3 text-xs font-medium text-indigo-950 shadow-xs transition cursor-pointer"
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name || "User avatar"}
            className="h-7 w-7 rounded-full object-cover ring-1 ring-amber-400/70"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 text-[11px] font-semibold text-white ring-1 ring-white/80">
            {initials}
          </span>
        )}
        <span className="hidden sm:inline max-w-[120px] truncate">
          {user.name}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-violet-900/70" />
      </button>

      {menuOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-white/80 bg-gradient-to-b from-[#FAF8FF]/95 to-[#FEFCE8]/95 backdrop-blur-2xl p-2 text-indigo-950 shadow-[0_20px_50px_rgba(76,29,149,0.18)]">
          <div className="border-b border-violet-950/10 px-3 py-2">
            <p className="text-xs font-semibold text-indigo-950 truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-600 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate("/dashboard");
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-indigo-950 hover:bg-[#ECE6FF]/90 transition cursor-pointer"
          >
            <User className="h-3.5 w-3.5 text-violet-700" />
            <span>Profile & Workspace</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenSettings();
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-indigo-950 hover:bg-[#FEF9C3] transition cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5 text-amber-600" />
            <span>Account Settings</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              setMenuOpen(false);
              await onLogout();
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-violet-950/10 pt-2 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
});

export default UserProfileMenu;
