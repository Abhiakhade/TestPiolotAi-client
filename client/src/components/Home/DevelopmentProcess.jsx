import { useState } from "react";

const steps = [
  {
    eyebrow: "01 / DISCOVER",
    title: "Idea Generation",
    description:
      "We understand your goals, audience, and business challenges. Then we transform your ideas into a clear product vision and actionable direction.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85",
    alt: "Team collaborating and discussing ideas",
  },
  {
    eyebrow: "02 / PLAN",
    title: "Design Blueprint",
    description:
      "We map user journeys, design intuitive interfaces, and define the right technical architecture before development begins.",
    image:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1400&q=85",
    alt: "Digital interface and website design planning",
  },
  {
    eyebrow: "03 / BUILD",
    title: "Development Cycle",
    description:
      "We turn designs into functional products using modern technologies, clean code, and continuous improvements.",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85",
    alt: "Developer building a digital product",
  },
  {
    eyebrow: "04 / VALIDATE",
    title: "QA & Deployment",
    description:
      "We test functionality, identify bugs, optimize performance, and prepare your product for a reliable launch.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85",
    alt: "Team reviewing and testing a product",
  },
  {
    eyebrow: "05 / GROW",
    title: "Ongoing Support",
    description:
      "We monitor performance, implement improvements, and help your product evolve as your business grows.",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=85",
    alt: "Team discussing future product improvements",
  },
];

export default function DevelopmentProcess() {
  const [activeStep, setActiveStep] = useState(0);

  const active = steps[activeStep];
  const progress = ((activeStep + 1) / steps.length) * 100;

  const handleNext = () => {
    setActiveStep((current) => (current + 1) % steps.length);
  };

  return (
    <section className="relative overflow-hidden bg-[#f8f8f7] px-4 py-16 text-neutral-950 transition-colors duration-300 dark:bg-[#2a143a] dark:text-white sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      {/* Background Accent */}
      <div className="pointer-events-none absolute -right-40 top-0 h-80 w-80 rounded-full bg-amber-500/5 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-neutral-900/10 pb-7 dark:border-white/10 sm:mb-14 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400">
                How we work
              </span>
            </div>

            <h2 className="max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              From idea to{" "}
              <span className="text-neutral-400 dark:text-white/40">
                reality.
              </span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-neutral-600 dark:text-white/50 sm:text-base">
              A structured approach to building meaningful digital experiences,
              from the first idea to long-term growth.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold tabular-nums tracking-widest text-neutral-500 dark:text-white/50">
              {String(activeStep + 1).padStart(2, "0")}
              <span className="mx-2 text-neutral-300 dark:text-white/20">
                /
              </span>
              {String(steps.length).padStart(2, "0")}
            </span>

            <div className="h-1 w-24 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10 sm:w-32">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid items-center gap-9 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* Interactive Steps */}
          <div className="order-2 lg:order-1">
            <div className="divide-y divide-neutral-900/10 dark:divide-white/10">
              {steps.map((step, index) => {
                const isActive = activeStep === index;

                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => setActiveStep(index)}
                    aria-pressed={isActive}
                    className={`group flex w-full items-center justify-between gap-3 py-5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isActive ? "opacity-100" : "opacity-50 hover:opacity-100"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4 sm:gap-6">
                      <span
                        className={`shrink-0 text-xs font-bold tabular-nums transition-colors ${
                          isActive
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-neutral-400 dark:text-white/30"
                        }`}
                      >
                        0{index + 1}
                      </span>

                      <span
                        className={`text-[clamp(1.5rem,4vw,2.8rem)] font-semibold leading-tight tracking-[-0.045em] transition-transform duration-300 ${
                          isActive
                            ? "translate-x-1"
                            : "group-hover:translate-x-1"
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>

                    <svg
                      className={`h-5 w-5 shrink-0 transition-all duration-300 ${
                        isActive
                          ? "translate-x-0 text-amber-500 opacity-100"
                          : "-translate-x-2 text-neutral-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4.5 12h14m-6-6 6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                );
              })}
            </div>

            {/* Active Step Description */}
            <div
              className="mt-7 border-t border-neutral-900/10 pt-6 dark:border-white/10"
              aria-live="polite"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-600 dark:text-amber-400">
                {active.eyebrow}
              </p>

              <p className="mt-3 max-w-lg text-sm leading-7 text-neutral-600 dark:text-white/60 sm:text-base">
                {active.description}
              </p>

              <button
                type="button"
                onClick={handleNext}
                className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-900 transition-colors hover:text-amber-600 dark:text-white dark:hover:text-amber-400"
              >
                Next step
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Image Preview */}
          <div className="order-1 lg:order-2">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-900/10 bg-neutral-200 shadow-2xl shadow-neutral-900/10 dark:border-white/10 dark:bg-[#1b1c1e] dark:shadow-black/30">
              {steps.map((step, index) => (
                <img
                  key={step.title}
                  src={step.image}
                  alt={step.alt}
                  loading={index === 0 ? "eager" : "lazy"}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                    activeStep === index
                      ? "scale-100 opacity-100"
                      : "pointer-events-none scale-105 opacity-0"
                  }`}
                />
              ))}

              {/* Image Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/10" />

              {/* Top Label */}
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                Our process
              </div>

              {/* Bottom Content */}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400">
                    {active.eyebrow}
                  </p>

                  <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {active.title}
                  </h3>

                  <p className="mt-2 text-xs text-white/65 sm:text-sm">
                    Step {activeStep + 1} of {steps.length}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="View next development stage"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-all hover:rotate-[-45deg] hover:bg-amber-500 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 17 17 7M7 7h10v10"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Image Progress Indicators */}
            <div className="mt-4 flex gap-2">
              {steps.map((step, index) => (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  aria-label={`View ${step.title}`}
                  aria-pressed={activeStep === index}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    activeStep === index
                      ? "w-12 bg-amber-500"
                      : "w-5 bg-neutral-300 hover:bg-neutral-500 dark:bg-white/20 dark:hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
