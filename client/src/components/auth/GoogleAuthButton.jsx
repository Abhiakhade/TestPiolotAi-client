import { memo } from "react";
import { Loader2 } from "lucide-react";

const GoogleAuthButton = memo(function GoogleAuthButton({ disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-2.5 rounded-2xl border border-violet-950/15 bg-white/80 hover:bg-[#FEF9C3]/85 hover:border-amber-400/60 disabled:opacity-60 px-4 py-2.5 text-xs sm:text-sm font-medium text-indigo-950 shadow-xs transition cursor-pointer"
    >
      {disabled ? (
        <Loader2 className="h-4 w-4 animate-spin text-violet-700" />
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
  );
});

export default GoogleAuthButton;
