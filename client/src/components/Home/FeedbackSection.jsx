// client/src/components/home/FeedbackSection.jsx
import { memo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MessageSquareHeart,
  Send,
  Star,
} from "lucide-react";
import apiClient from "../../api/client";

const CATEGORIES = [
  "General Feedback",
  "Bug Report",
  "Feature Request",
  "UI / UX",
];

const INITIAL_FORM = {
  name: "",
  email: "",
  category: "General Feedback",
  rating: 5,
  message: "",
};

const FeedbackSection = memo(function FeedbackSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (status.text) setStatus({ type: "", text: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedMessage = form.message.trim();

    if (trimmedName.length < 2) {
      setStatus({
        type: "error",
        text: "Please enter your name (at least 2 characters).",
      });
      return;
    }
    if (trimmedMessage.length < 10) {
      setStatus({
        type: "error",
        text: "Please share a bit more detail (at least 10 characters).",
      });
      return;
    }

    setSubmitting(true);
    setStatus({ type: "", text: "" });

    try {
      await apiClient.post("/feedback", {
        name: trimmedName,
        email: form.email.trim(),
        category: form.category,
        rating: form.rating,
        message: trimmedMessage,
      });

      setForm(INITIAL_FORM);
      setStatus({
        type: "success",
        text: "Thank you for your feedback! Our team has received your message privately.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        text:
          err?.response?.data?.message ||
          "Could not send feedback right now. Please try again shortly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const activeRating = hoveredRating || form.rating;

  return (
    <section
      id="feedback"
      className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto"
    >
      <div className="rounded-3xl border border-violet-950/15 dark:border-white/15 bg-gradient-to-br from-[#FAF8FF]/95 via-[#F2EEFF]/90 to-[#FEFCE8]/92 dark:from-[#1A1538]/90 dark:via-[#14102E]/90 dark:to-[#1E1938]/90 backdrop-blur-2xl p-6 sm:p-10 shadow-lg shadow-violet-950/5 dark:shadow-black/40">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3]/85 dark:bg-amber-400/15 px-3 py-1 text-[11px] font-semibold text-indigo-950 dark:text-[#FEF08A] mb-3">
            <MessageSquareHeart className="h-3.5 w-3.5" />
            Private Feedback
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-indigo-950 dark:text-white">
            Help Us Improve
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Found a bug, want a new feature, or have suggestions? Send a message
            directly to our team—your email is never shown publicly.
          </p>
        </div>

        {/* Status Banner */}
        {status.text && (
          <div
            role="status"
            className={`mb-6 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-medium ${
              status.type === "success"
                ? "border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50/90 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-200"
                : "border-rose-300/80 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/45 text-rose-800 dark:text-rose-200"
            }`}
          >
            {status.type === "success" && (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name + Optional Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="feedback-name"
                className="block text-xs font-semibold text-indigo-950 dark:text-slate-200"
              >
                Your Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="feedback-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3.5 py-2.5 text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="feedback-email"
                className="block text-xs font-semibold text-indigo-950 dark:text-slate-200"
              >
                Your Email{" "}
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  (optional, for reply)
                </span>
              </label>
              <input
                id="feedback-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3.5 py-2.5 text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
              />
            </div>
          </div>

          {/* Category + Rating */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-indigo-950 dark:text-slate-200">
                Topic
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const selected = form.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => updateField("category", cat)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition cursor-pointer ${
                        selected
                          ? "border-violet-700 bg-violet-700 text-white shadow-xs"
                          : "border-violet-950/15 dark:border-white/15 bg-white/80 dark:bg-white/5 text-indigo-950 dark:text-slate-200 hover:bg-[#FEF9C3] dark:hover:bg-white/15"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-indigo-950 dark:text-slate-200">
                Experience Rating
              </label>
              <div
                className="inline-flex items-center gap-1 rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/80 dark:bg-black/30 px-3 py-2"
                onMouseLeave={() => setHoveredRating(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5`}
                    onMouseEnter={() => setHoveredRating(star)}
                    onClick={() => updateField("rating", star)}
                    className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= activeRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300 dark:text-slate-600"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {activeRating}/5
                </span>
              </div>
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1.5">
            <label
              htmlFor="feedback-message"
              className="block text-xs font-semibold text-indigo-950 dark:text-slate-200"
            >
              Feedback Message <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="feedback-message"
              rows={4}
              required
              value={form.message}
              onChange={(e) => updateField("message", e.target.value)}
              placeholder="Tell us what worked well, what broke, or what you'd like to see next..."
              className="w-full resize-y rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3.5 py-2.5 text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-amber-300/60 transition"
            />
          </div>

          {/* Submit */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Sent securely via our server. No public email exposure.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white ring-1 ring-amber-200/50 shadow-sm transition cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#FEF08A]" />
              ) : (
                <Send className="h-4 w-4 text-[#FEF08A]" />
              )}
              <span>{submitting ? "Sending..." : "Send Feedback"}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  )
})

export default FeedbackSection;
