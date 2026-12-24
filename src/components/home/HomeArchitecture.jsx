import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLenis } from "../../context/LenisContext";
import { setFocusedStackStage } from "../scene/ScrollStore";

/**
 * 4-tier architecture breakdown matching the 4 physical 3D chassis plates 1-to-1
 * and aligned with src/data/skills.js ARCHITECTURE_FLOW.
 */
const STACK_STAGES = [
  {
    index: "01",
    discipline: "Client",
    subtitle: "Client Presentation",
    accent: "#E8470A",
    description:
      "Modular React components styled with Tailwind CSS, accessible dialogs, and responsive layouts decoupled from data services.",
    items: [
      "React.js",
      "JavaScript",
      "HTML5 & CSS3",
      "Tailwind CSS",
      "Protected Routes",
      "Responsive UI",
    ],
  },
  {
    index: "02",
    discipline: "State",
    subtitle: "State & Network Cache",
    accent: "#38BDF8",
    description:
      "Predictable Redux Toolkit slices, RTK Query cache-tag invalidation, and TanStack Query snapshots keeping UI tables synchronized.",
    items: [
      "Redux Toolkit",
      "RTK Query",
      "TanStack Query",
      "Cache Tags",
      "Pagination",
      "Optimistic UI",
    ],
  },
  {
    index: "03",
    discipline: "Security",
    subtitle: "Auth & RBAC Boundary",
    accent: "#6366F1",
    description:
      "Layered Node.js & Express middleware verifying signed JWT tokens, bcrypt password hashes, Zod payloads, and 4-role RBAC.",
    items: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT Auth",
      "4-Role RBAC",
      "bcrypt",
    ],
  },
  {
    index: "04",
    discipline: "Persistence",
    subtitle: "Database & Tooling",
    accent: "#10B981",
    description:
      "Indexed MongoDB schemas via Mongoose, Cloudinary uploads, Postman contract checks, Git workflows, and Vite production builds.",
    items: [
      "MongoDB",
      "Mongoose",
      "Cloudinary",
      "Git & GitHub",
      "Postman",
      "Vite",
    ],
  },
];

export default function HomeArchitecture() {
  const sectionRef = useRef(null);
  const { scrollTo } = useLenis();
  const [activeStage, setActiveStage] = useState(0);

  const { scrollYProgress: rawProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(rawProgress, {
    stiffness: 130,
    damping: 22,
    restDelta: 0.001,
  });
  const progressScale = useTransform(smoothProgress, [0, 1], [0.06, 1]);

  useMotionValueEvent(rawProgress, "change", (latest) => {
    const next =
      latest < 0.25 ? 0 : latest < 0.5 ? 1 : latest < 0.75 ? 2 : 3;
    setFocusedStackStage(next);
    setActiveStage((prev) => (prev === next ? prev : next));
  });

  const jumpToStage = (idx) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    const ratio = idx / (STACK_STAGES.length - 1);
    setFocusedStackStage(idx);
    setActiveStage(idx);
    scrollTo(top + scrollable * Math.min(0.95, Math.max(0.03, ratio)));
  };

  const currentStage = STACK_STAGES[activeStage];

  return (
    <section
      id="stop-architecture"
      ref={sectionRef}
      className="relative h-[250vh] md:h-[300vh]"
    >
      <div className="sticky top-[var(--header-h,var(--nav-height))] mx-auto flex h-[calc(100dvh-var(--header-h,var(--nav-height)))] max-w-7xl flex-col justify-between overflow-hidden px-4 py-6 sm:px-8 md:py-10 xl:pr-16">
        {/* Directional contrast scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/55 via-[#0a0a0a]/25 to-[#0a0a0a]/65 lg:bg-gradient-to-r lg:from-[#0a0a0a]/92 lg:via-[#0a0a0a]/45 lg:to-transparent"
        />

        {/* Header + 4 Matching Stage Pills */}
        <div className="relative z-10 flex flex-col justify-between gap-3 border-b border-white/15 pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-[10px] tracking-[0.26em] text-[#EAE4D5]/75 uppercase sm:text-[11px]">
              02 / ENGINEERING CORE • 4-LAYER ARCHITECTURE
            </p>
            <h2 className="font-display mt-1 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
              {currentStage.index} — 04{" "}
              <span style={{ color: currentStage.accent }}>
                {currentStage.discipline}
              </span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Architecture stack tiers"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STACK_STAGES.map((st, idx) => (
              <button
                key={st.index}
                type="button"
                role="tab"
                aria-selected={activeStage === idx}
                onClick={() => jumpToStage(idx)}
                className="font-mono-code min-h-[38px] border px-2.5 py-1 text-[10px] tracking-widest uppercase transition sm:px-3"
                style={
                  activeStage === idx
                    ? {
                        borderColor: st.accent,
                        backgroundColor: `${st.accent}24`,
                        color: "#ffffff",
                      }
                    : {
                        borderColor: "rgba(255,255,255,0.16)",
                        backgroundColor: "rgba(10,10,10,0.75)",
                        color: "rgba(234,228,213,0.78)",
                      }
                }
              >
                {st.index} {st.discipline}
              </button>
            ))}
          </div>
        </div>

        {/* GPU-only transition panel */}
        <div className="relative z-10 my-auto grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="max-w-xl border border-white/12 bg-[#0b0b0e]/85 p-5 sm:p-7 lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStage.index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className="font-mono-code inline-block border px-2.5 py-0.5 text-[10px] tracking-[0.22em] uppercase"
                  style={{
                    borderColor: `${currentStage.accent}66`,
                    color: currentStage.accent,
                  }}
                >
                  {currentStage.subtitle}
                </span>

                <p className="mt-3 text-sm leading-relaxed text-[#EAE4D5]/85 sm:text-base">
                  {currentStage.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {currentStage.items.map((tech) => (
                    <div
                      key={tech}
                      className="border border-white/10 bg-black/55 px-3 py-2 font-mono-code text-[11px] text-[#EAE4D5]"
                      style={{
                        borderLeftColor: currentStage.accent,
                        borderLeftWidth: "2px",
                      }}
                    >
                      {tech}
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hidden lg:col-span-6 lg:block" aria-hidden="true" />
        </div>

        {/* Footer Rail — padded right to clear fixed scroll-to-top button */}
        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/12 pt-3 pr-24 font-mono-code text-[10px] tracking-[0.18em] text-[#EAE4D5]/75 uppercase">
          <div className="flex flex-1 items-center gap-3">
            <span className="hidden sm:inline">SCROLL LAYER</span>
            <div className="h-[2px] max-w-[200px] flex-1 overflow-hidden bg-white/15">
              <motion.div
                style={{
                  scaleX: progressScale,
                  transformOrigin: "0% 50%",
                  backgroundColor: currentStage.accent,
                }}
                className="h-full w-full"
              />
            </div>
          </div>

          <Link
            to="/skills"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#E8470A] hover:underline"
          >
            Full Interactive Architecture
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
