import { useState } from "react";

const steps = [
  {
    eyebrow: "01 / DISCOVER",
    title: "Idea Generation",
    description:
      "We start by understanding your goals, audience, and the problem worth solving. Then we turn early ideas into a clear direction.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85",
    alt: "Team collaborating around a table",
  },
  {
    eyebrow: "02 / PLAN",
    title: "Design Blueprint",
    description:
      "We map the experience, define the technical approach, and create a practical blueprint before development begins.",
    image:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1400&q=85",
    alt: "Website wireframes and interface design on a screen",
  },
  {
    eyebrow: "03 / BUILD",
    title: "Development Cycle",
    description:
      "The blueprint becomes a working product through focused development, regular reviews, and thoughtful iteration.",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85",
    alt: "Developer working at a desk with code on a laptop",
  },
  {
    eyebrow: "04 / VALIDATE",
    title: "QA & Deployment",
    description:
      "We test key flows, fix issues, and prepare the product for a smooth, reliable launch.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85",
    alt: "Team reviewing a product before launch",
  },
  {
    eyebrow: "05 / GROW",
    title: "Ongoing Support",
    description:
      "After launch, we help monitor performance, improve the experience, and keep your product moving forward.",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=85",
    alt: "Team discussing next steps in a meeting",
  },
];

export default function DevelopmentProcess() {
  const [activeStep, setActiveStep] = useState(0);
  const active = steps[activeStep];

  return (
    <section className="relative overflow-hidden bg-[#141414] px-5 py-12 text-white sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-end justify-between border-b border-white/10 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-400">
              How we work
            </p>
            <p className="mt-1.5 text-sm text-white/50">
              A clear process. Thoughtful execution. Better outcomes.
            </p>
          </div>
          <span className="text-xs font-medium tabular-nums tracking-widest text-white/45">
            {String(activeStep + 1).padStart(2, "0")} / 0{steps.length}
          </span>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div className="order-2 lg:order-1">
            <div className="divide-y divide-white/10">
              {steps.map((step, index) => {
                const isActive = activeStep === index;

                return (
                  <div
                    key={step.title}
                    tabIndex={0}
                    onMouseEnter={() => setActiveStep(index)}
                    onFocus={() => setActiveStep(index)}
                    aria-current={isActive ? "step" : undefined}
                    className={`group flex w-full cursor-default items-center justify-between py-3.5 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-inset sm:py-4 ${
                      isActive
                        ? "text-white"
                        : "text-white/25 hover:text-white/60"
                    }`}
                  >
                    <span className="flex items-center gap-4 sm:gap-6">
                      <span
                        className={`w-6 text-xs font-semibold tabular-nums transition-colors duration-300 ${
                          isActive ? "text-amber-400" : "text-white/20"
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <span
                        className={`text-[clamp(1.65rem,4vw,3.4rem)] font-bold leading-none tracking-[-0.04em] transition-transform duration-300 ${
                          isActive
                            ? "translate-x-2"
                            : "group-hover:translate-x-1"
                        }`}
                      >
                        {step.title}
                      </span>
                    </span>

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-amber-400 transition-all duration-300 ${
                        isActive
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-3 opacity-0"
                      }`}
                    >
                      <path
                        d="M4.5 12h14m-6-6 6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>

            <div
              className="mt-5 min-h-[4.5rem] border-t border-white/10 pt-4"
              aria-live="polite"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400">
                {active.eyebrow}
              </p>
              <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-white/65">
                {active.description}
              </p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-[#1f1f1f] shadow-2xl shadow-black/50">
              {steps.map((step, index) => (
                <img
                  key={step.title}
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-out ${
                    activeStep === index
                      ? "scale-100 opacity-100"
                      : "pointer-events-none scale-105 opacity-0"
                  }`}
                />
              ))}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-400">
                    {active.eyebrow}
                  </p>
                  <p className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
                    {active.title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
