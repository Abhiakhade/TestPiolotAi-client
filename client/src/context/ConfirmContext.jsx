import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const resolverRef = useRef(null);

  const closeWith = useCallback((result) => {
    setDialog(null);
    setSubmitting(false);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  const confirmAction = useCallback(
    ({
      title = "Are you sure?",
      description = "This action cannot be undone.",
      confirmLabel = "Confirm",
      cancelLabel = "Cancel",
      variant = "danger", // "danger" | "warning"
      onConfirm = null,
    } = {}) => {
      if (resolverRef.current) {
        resolverRef.current(false);
        resolverRef.current = null;
      }

      return new Promise((resolve) => {
        resolverRef.current = resolve;
        setSubmitting(false);
        setDialog({
          title,
          description,
          confirmLabel,
          cancelLabel,
          variant,
          onConfirm,
        });
      });
    },
    [],
  );

  const confirmDelete = useCallback(
    (options = {}) =>
      confirmAction({
        title: "Confirm Deletion",
        description: "This item and its related records will be removed.",
        confirmLabel: "Delete",
        variant: "danger",
        ...options,
      }),
    [confirmAction],
  );

  const handleConfirm = useCallback(async () => {
    if (!dialog || submitting) return;
    if (typeof dialog.onConfirm === "function") {
      setSubmitting(true);
      try {
        await dialog.onConfirm();
        closeWith(true);
      } catch {
        setSubmitting(false);
      }
      return;
    }
    closeWith(true);
  }, [dialog, submitting, closeWith]);

  useEffect(() => {
    if (!dialog) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) closeWith(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog, submitting, closeWith]);

  return (
    <ConfirmContext.Provider value={{ confirmAction, confirmDelete }}>
      {children}

      <AnimatePresence>
        {dialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !submitting && closeWith(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="global-confirm-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-indigo-950/45 dark:bg-[#070512]/75 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/80 dark:border-white/15 bg-gradient-to-b from-[#FAF8FF]/95 via-[#F2EEFF]/92 to-[#FEFCE8]/92 dark:from-[#1A1538]/95 dark:via-[#14102E]/95 dark:to-[#1E1938]/95 backdrop-blur-2xl p-5 sm:p-6 text-indigo-950 dark:text-slate-100 shadow-[0_24px_70px_rgba(76,29,149,0.28)] dark:shadow-black/65"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-14 h-40 w-48 rounded-full bg-rose-400/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-14 h-40 w-48 rounded-full bg-amber-300/25 dark:bg-amber-400/10 blur-3xl"
              />

              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                      dialog.variant === "warning"
                        ? "border-amber-400/80 bg-[#FEF9C3] text-indigo-950 dark:border-amber-300/35 dark:bg-amber-400/15 dark:text-[#FEF08A]"
                        : "border-rose-300/80 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-950/50 dark:text-rose-300"
                    }`}
                  >
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="global-confirm-title"
                      className="text-sm sm:text-base font-bold text-indigo-950 dark:text-white"
                    >
                      {dialog.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {dialog.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => closeWith(false)}
                  disabled={submitting}
                  aria-label="Close confirmation dialog"
                  className="shrink-0 rounded-xl border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/5 p-1.5 text-slate-700 dark:text-slate-300 hover:bg-[#FEF08A]/70 dark:hover:bg-white/15 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => closeWith(false)}
                  disabled={submitting}
                  className="rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/80 dark:bg-white/10 hover:bg-[#FEF9C3] dark:hover:bg-white/15 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-indigo-950 dark:text-slate-200 transition cursor-pointer"
                >
                  {dialog.cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={submitting}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white ring-1 ring-amber-200/40 disabled:opacity-60 transition cursor-pointer ${
                    dialog.variant === "warning"
                      ? "bg-gradient-to-r from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600"
                      : "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 shadow-md shadow-rose-600/25"
                  }`}
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>{submitting ? "Working..." : dialog.confirmLabel}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used inside ConfirmProvider");
  }
  return ctx;
}
