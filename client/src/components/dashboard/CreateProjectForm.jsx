// client/src/components/dashboard/CreateProjectForm.jsx
import { memo, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/65 dark:bg-white/5 backdrop-blur-md px-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:bg-white/90 dark:focus:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 transition";

const labelClass =
  "block text-xs font-semibold text-indigo-950 dark:text-slate-200 mb-1.5";

function clampPages(value) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return 10;
  return Math.min(50, Math.max(1, parsed));
}

const CreateProjectForm = memo(function CreateProjectForm({
  creating,
  onCreateProject,
}) {
  const [name, setName] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [authorizedToTest, setAuthorizedToTest] = useState(false);
  const [maxPages, setMaxPages] = useState(10);
  const [formError, setFormError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const trimmedName = name.trim();
    const trimmedUrl = targetUrl.trim();

    if (trimmedName.length < 2) {
      setFormError("Enter a project name (at least 2 characters).");
      return;
    }

    try {
      const parsedUrl = new URL(trimmedUrl);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        setFormError("Target URL must start with http:// or https://.");
        return;
      }
    } catch {
      setFormError("Enter a valid target website URL.");
      return;
    }

    if (!authorizedToTest) {
      setFormError("Confirm authorization before creating a project.");
      return;
    }

    const clampedPages = clampPages(maxPages);
    setMaxPages(clampedPages);

    const ok = await onCreateProject({
      name: trimmedName,
      targetUrl: trimmedUrl,
      authorizedToTest: true,
      maxDepth: 2,
      maxPages: clampedPages,
    });

    if (ok) {
      setName("");
      setTargetUrl("");
      setAuthorizedToTest(false);
      setMaxPages(10);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={creating}
      className="relative overflow-hidden space-y-4 rounded-3xl border border-white/75 dark:border-white/10 bg-gradient-to-b from-[#FAF8FF]/80 via-[#F2EEFF]/70 to-[#FEFCE8]/75 dark:from-[#1A1538]/75 dark:via-[#14102E]/75 dark:to-[#1E1938]/75 backdrop-blur-2xl p-5 sm:p-6 text-indigo-950 dark:text-slate-100 shadow-[0_12px_36px_rgba(76,29,149,0.12)] dark:shadow-black/40"
    >
      {/* Glass highlight & ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full bg-amber-200/35 dark:bg-amber-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-purple-300/25 dark:bg-violet-600/15 blur-3xl"
      />

      <div className="relative flex items-center justify-between gap-2">
        <h2 className="text-sm sm:text-base font-bold text-indigo-950 dark:text-white">
          Create New Project
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3]/85 dark:bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-950 dark:text-[#FEF08A]">
          <ShieldCheck className="h-3 w-3" />
          SSRF-Safe
        </span>
      </div>

      <div className="relative">
        <label htmlFor="project-name" className={labelClass}>
          Project Name
        </label>
        <input
          id="project-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Staging Website"
          className={inputClass}
        />
      </div>

      <div className="relative">
        <label htmlFor="project-target-url" className={labelClass}>
          Target Website URL
        </label>
        <input
          id="project-target-url"
          type="url"
          required
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          placeholder="https://example.com"
          className={inputClass}
        />
      </div>

      <div className="relative">
        <label htmlFor="project-max-pages" className={labelClass}>
          Max Pages to Crawl (1–50)
        </label>
        <input
          id="project-max-pages"
          type="number"
          min={1}
          max={50}
          value={maxPages}
          onChange={(e) => setMaxPages(e.target.value)}
          onBlur={() => setMaxPages(clampPages(maxPages))}
          className={inputClass}
        />
      </div>

      <label
        htmlFor="project-auth-check"
        className="relative flex items-start gap-2.5 rounded-2xl border border-violet-950/10 dark:border-white/10 bg-white/45 dark:bg-white/[0.03] p-3 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
      >
        <input
          id="project-auth-check"
          type="checkbox"
          checked={authorizedToTest}
          onChange={(e) => setAuthorizedToTest(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-violet-950/25 dark:border-white/20 bg-white/70 dark:bg-black/30 text-violet-600 focus-visible:ring-2 focus-visible:ring-amber-300"
        />
        <span>
          I confirm that I own or have explicit authorization to scan and test
          this target website.
        </span>
      </label>

      {formError && (
        <p
          role="alert"
          className="relative rounded-xl border border-rose-300 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/50 px-3 py-2 text-xs font-medium text-rose-800 dark:text-rose-200"
        >
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={creating}
        className="relative w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white ring-1 ring-amber-200/50 shadow-md shadow-violet-600/20 transition cursor-pointer"
      >
        {creating && (
          <Loader2 className="h-4 w-4 animate-spin text-[#FEF08A]" />
        )}
        <span>{creating ? "Validating & Saving..." : "Create Project"}</span>
      </button>
    </form>
  );
});

export default CreateProjectForm;
