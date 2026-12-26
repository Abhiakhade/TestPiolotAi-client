import { memo, useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";

const AccountSettingsModal = memo(function AccountSettingsModal({
  open,
  user,
  onClose,
  onSaveProfile,
  onDeleteAccount,
}) {
  const [nameInput, setNameInput] = useState("");
  const [avatarInput, setAvatarInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (open && user) {
      setNameInput(user.name || "");
      setAvatarInput(user.avatarUrl || "");
      setStatusMsg("");
    }
  }, [open, user]);

  if (!open || !user) return null;

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    try {
      await onSaveProfile({
        name: nameInput.trim(),
        avatarUrl: avatarInput.trim(),
      });
      setStatusMsg("Profile updated.");
    } catch (err) {
      setStatusMsg(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setSaving(true);
    try {
      await onDeleteAccount();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      onClick={() => !saving && onClose()}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-indigo-950/35 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl border border-white/80 bg-gradient-to-b from-[#F9F7FF]/95 via-[#F2EEFF]/92 to-[#FEFCE8]/92 backdrop-blur-2xl p-5 sm:p-6 text-indigo-950 shadow-[0_24px_70px_rgba(76,29,149,0.22)] space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-semibold text-indigo-950">
            Account Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close account settings"
            className="rounded-xl border border-violet-950/10 bg-white/75 p-1.5 text-slate-700 hover:bg-[#FEF08A]/70 hover:text-indigo-950 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-indigo-950 mb-1">
              Display Name
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-violet-950/15 bg-white/85 px-3 py-2 text-xs sm:text-sm text-indigo-950 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-indigo-950 mb-1">
              Avatar URL (optional)
            </label>
            <input
              type="url"
              value={avatarInput}
              onChange={(e) => setAvatarInput(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-violet-950/15 bg-white/85 px-3 py-2 text-xs sm:text-sm text-indigo-950 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
            />
          </div>
          {statusMsg && (
            <p className="rounded-xl border border-amber-400/60 bg-[#FEF9C3]/90 px-3 py-1.5 text-xs font-medium text-indigo-950">
              {statusMsg}
            </p>
          )}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-violet-950/15 bg-white/75 px-3 py-1.5 text-xs font-medium text-indigo-950 hover:bg-white transition cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-60 px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-amber-200/50 shadow-sm transition cursor-pointer"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>

        <div className="border-t border-violet-950/10 pt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-rose-700">
            Permanently delete account & scans
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={handleDelete}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-medium text-rose-800 transition cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export default AccountSettingsModal;
