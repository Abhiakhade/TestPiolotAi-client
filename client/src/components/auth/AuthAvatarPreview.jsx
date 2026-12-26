import { memo, useMemo } from "react";
import { Sparkles } from "lucide-react";

const AuthAvatarPreview = memo(function AuthAvatarPreview({
  name,
  email,
  avatarUrl,
  avatarLoadError,
  onAvatarError,
}) {
  const initials = useMemo(() => {
    const clean = (name || email || "TP").trim();
    const parts = clean.split(/[\s@._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }, [name, email]);

  const showCustom =
    Boolean(avatarUrl?.trim()) &&
    /^https?:\/\//i.test(avatarUrl.trim()) &&
    !avatarLoadError;

  return (
    <div className="relative shrink-0">
      {showCustom ? (
        <img
          src={avatarUrl.trim()}
          alt="Profile avatar preview"
          onError={onAvatarError}
          className="h-12 w-12 sm:h-13 sm:w-13 rounded-2xl object-cover ring-2 ring-amber-300/80 shadow-md shadow-violet-950/15"
        />
      ) : (
        <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-purple-500 to-amber-300 text-sm sm:text-base font-semibold text-white ring-2 ring-white/80 shadow-md shadow-violet-500/20">
          {initials}
        </div>
      )}
      <span
        title="Live avatar preview"
        className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-amber-300/80 bg-[#FEF9C3] text-violet-900 shadow-sm"
      >
        <Sparkles className="h-2.5 w-2.5" />
      </span>
    </div>
  );
});

export default AuthAvatarPreview;
