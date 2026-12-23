import { useCallback, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { toast } from "sonner";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Github,
  ExternalLink,
  Copy,
  MessageSquare,
} from "lucide-react";
import { SiGmail, SiInstagram, SiX } from "react-icons/si";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import CurvedLoop from "../components/helpers/CurvedLoop";
import ScrambleText from "../components/motion/ScrambleText";
import {
  ScrollParallaxImage,
  ScrollReveal,
} from "../components/motion/ScrollEffects";
import ProjectPlaceholder from "../components/ui/ProjectPlaceholder";
import PageMeta from "../components/layout/PageMeta";
import { useLenis } from "../context/LenisContext";
import profileImg from "../assets/naresh-portrait.jpg";
import { useProfile, useProjects } from "../hooks/usePortfolioData";
import { getSafeHref } from "../utils/safeUrl";
import { trackSessionHit } from "../utils/analytics";
import { copyToClipboard } from "../utils/clipboard";

const STACK_STAGES = [
  {
    index: "01",
    discipline: "Frontend",
    subtitle: "Interface Engineering",
    accent: "#E8470A",
    glow: "rgba(232, 71, 10, 0.28)",
    description:
      "Component-driven React interfaces with predictable Redux Toolkit state, RTK Query caching, and fluid Framer Motion choreography.",
    items: [
      "React.js (Hooks)",
      "Redux & RTK Query",
      "JavaScript (ES6+)",
      "Tailwind & PrimeReact",
      "Framer Motion & Lenis",
      "Responsive HTML/CSS",
    ],
  },
  {
    index: "02",
    discipline: "Backend",
    subtitle: "Systems & Security",
    accent: "#6366F1",
    glow: "rgba(99, 102, 241, 0.28)",
    description:
      "Layered Node.js and Express REST APIs backed by MongoDB schemas, bcrypt hashing, JWT verification, and strict Role-Based Access Control.",
    items: [
      "Node.js",
      "Express.js",
      "MongoDB",
      "RESTful APIs",
      "JWT Auth",
      "4-Role RBAC",
    ],
  },
  {
    index: "03",
    discipline: "Tools & DX",
    subtitle: "Workflow & Delivery",
    accent: "#10B981",
    glow: "rgba(16, 185, 129, 0.26)",
    description:
      "Disciplined Git branching, API contract verification in Postman, Vite bundling, and clean production deployments.",
    items: [
      "Git & GitHub",
      "Postman Testing",
      "Vite Tooling",
      "ESLint & Prettier",
      "Netlify & Vercel",
      "Agile Workflows",
    ],
  },
];

const PHILOSOPHY_WORDS =
  "I CARE ABOUT HOW INTERFACES FEEL AS MUCH AS HOW BACKENDS SCALE.".split(" ");

function ScrubWord({ word, index, total, progress }) {
  const start = index / total;
  const end = Math.min(start + 1.4 / total, 1);
  const opacity = useTransform(progress, [start, end], [0.22, 1]);
  const y = useTransform(progress, [start, end], [10, 0]);
  const isAccent = word === "FEEL" || word === "SCALE.";

  return (
    <motion.span
      style={{ opacity, y }}
      className={`mr-[0.26em] inline-block ${
        isAccent ? "text-[#E8470A]" : "text-[#EAE4D5]"
      }`}
    >
      {word}
    </motion.span>
  );
}

export default function Home() {
  const { scrollTo } = useLenis();
  const shouldReduceMotion = useReducedMotion();
  const profile = useProfile();
  const projects = useProjects();

  // Hero scroll-linked exit (works on both mobile and desktop)
  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(heroScroll, [0, 0.9], [1, 0.25]);
  const heroContentY = useTransform(heroScroll, [0, 1], [0, -32]);

  // Pinned Stack Breakdown scroll tracking (responsive on mobile & desktop)
  const stackSectionRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);
  const { scrollYProgress: rawStackProgress } = useScroll({
    target: stackSectionRef,
    offset: ["start start", "end end"],
  });

  const smoothStackProgress = useSpring(rawStackProgress, {
    stiffness: 130,
    damping: 22,
    restDelta: 0.001,
  });

  const emblemRotate = useTransform(smoothStackProgress, [0, 1], [0, 360]);
  const outerRingRotate = useTransform(smoothStackProgress, [0, 1], [0, -180]);
  const glowY = useTransform(smoothStackProgress, [0, 1], [-30, 70]);
  const progressScale = useTransform(smoothStackProgress, [0, 1], [0.06, 1]);

  useMotionValueEvent(rawStackProgress, "change", (latest) => {
    if (latest < 0.34) setActiveStage(0);
    else if (latest < 0.67) setActiveStage(1);
    else setActiveStage(2);
  });

  // Scroll-scrubbed statement tracking
  const statementRef = useRef(null);
  const { scrollYProgress: statementProgress } = useScroll({
    target: statementRef,
    offset: ["start 0.88", "center 0.45"],
  });

  const watermarkDrift = useTransform(statementProgress, [0, 1], [50, -35]);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.published !== false),
    [projects]
  );
  const markedFeatured = useMemo(
    () => publishedProjects.filter((p) => p.featured),
    [publishedProjects]
  );
  const featuredProjects = useMemo(
    () =>
      markedFeatured.length > 0
        ? markedFeatured
        : publishedProjects.slice(0, 3),
    [markedFeatured, publishedProjects]
  );
  const isFallbackFeatured = markedFeatured.length === 0;
  const currentStage = STACK_STAGES[activeStage];
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});
  const markBroken = useCallback((id) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    profile.email
  )}`;
  const githubSocial = (profile.socialLinks || []).find(
    (s) => s.id === "github"
  );
  const linkedinSocial = (profile.socialLinks || []).find(
    (s) => s.id === "linkedin"
  );
  const instagramSocial = (profile.socialLinks || []).find(
    (s) => s.id === "instagram"
  );
  const xSocial = (profile.socialLinks || []).find((s) => s.id === "x");

  const handleCopyEmail = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyToClipboard(profile.email, "Email");
    if (ok) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const jumpToStage = (stageIndex) => {
    const el = stackSectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    const ratio = stageIndex === 0 ? 0.06 : stageIndex === 1 ? 0.5 : 0.92;
    scrollTo(top + scrollable * ratio);
  };

  return (
    <>
      <PageMeta
        path="/"
        description="I'm Naresh Sanjeev (Sanjeevappa Gari Naresh), a MERN Stack Developer specializing in React.js, Redux Toolkit, Node.js, Express.js, MongoDB, and AWS EC2. Explore my projects, technical skills, certifications, and professional experience."
      />

      {/* ================= ACT 00 + ACT 01: SCROLL-SCRUBBED HERO + CURTAIN OVERLAP ================= */}
      <div className="relative">
        <section
          id="hero"
          ref={heroRef}
          className="dot-grid-bg relative z-0 flex min-h-[calc(100dvh-var(--header-h,var(--nav-height)))] flex-col justify-between overflow-hidden bg-[#0a0a0a] px-4 py-6 sm:px-8 lg:sticky lg:top-[var(--header-h,var(--nav-height))] lg:py-10"
        >
          {/* Corner Reticles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-t border-l border-[#E8470A]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 h-4 w-4 border-t border-r border-[#E8470A]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b border-l border-[#E8470A]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r border-b border-[#E8470A]/70"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/[0.04]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/[0.04]"
          />

          <div
            aria-hidden="true"
            className="font-mono-code pointer-events-none absolute top-1/2 left-5 hidden -translate-y-1/2 -rotate-90 text-[10px] tracking-[0.28em] text-[#EAE4D5]/35 uppercase xl:block"
          >
            00 / HERO
          </div>

          <div
            aria-hidden="true"
            className="font-display text-outline-watermark pointer-events-none absolute right-6 bottom-2 hidden text-[9rem] font-black select-none lg:block"
          >
            {new Date().getFullYear()}
          </div>

          {/* Top telemetry bar */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between font-mono-code text-[10px] tracking-[0.22em] text-[#EAE4D5]/70 uppercase">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {profile.availability}
            </span>
            <span className="hidden sm:inline">
              {profile.location || "Bengaluru, India"}
            </span>
          </div>

          {/* Center Grid (scroll-linked on mobile & desktop) */}
          <motion.div
            style={{ scale: heroScale, opacity: heroOpacity, y: heroContentY }}
            className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 py-4 lg:grid-cols-12 lg:gap-10 lg:py-6"
          >
            <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
              <p className="font-mono-code text-[11px] tracking-[0.28em] text-[#E8470A] uppercase">
                FULL-STACK / MERN ENGINEER
              </p>

              <h1 className="font-display mt-3 text-[3.7rem] font-black tracking-tight sm:text-[6.2rem] xl:text-[7.4rem]">
                <span className="block text-[#EAE4D5]">
                  <ScrambleText text="NARESH" duration={650} />
                </span>
                <span className="block text-[#E8470A]">
                  <ScrambleText text="SANJEEV" duration={750} delay={120} />
                </span>
              </h1>

              <div className="mt-4 flex max-w-xl items-center gap-3">
                <span className="hidden h-px w-8 bg-gradient-to-r from-transparent to-[#E8470A] sm:block" />
                <p className="font-mono-code text-[11px] tracking-[0.18em] text-[#EAE4D5]/75 italic uppercase sm:text-xs">
                  CRAFTING INTERFACES THAT FEEL INEVITABLE & SCALE CLEANLY
                </p>
                <span className="hidden h-px w-8 bg-gradient-to-l from-transparent to-[#E8470A] sm:block" />
              </div>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#EAE4D5]/70 sm:text-base">
                {profile.tagline}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 lg:justify-start">
                <Link
                  to="/projects"
                  className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#a83004] sm:px-5 sm:py-3"
                >
                  Explore Projects ({publishedProjects.length})
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={getSafeHref(profile.resumeUrl, "/nareshresume.pdf")}
                  download="Naresh_Sanjeev_Resume.pdf"
                  onClick={() => {
                    trackSessionHit("resume", "pdf");
                    toast.success("Downloading Resume PDF...");
                  }}
                  className="font-mono-code inline-flex items-center gap-2 border border-white/20 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#EAE4D5] uppercase transition hover:border-[#E8470A] hover:text-white sm:px-5 sm:py-3"
                >
                  <Download className="h-4 w-4 text-[#E8470A]" />
                  Resume PDF
                </a>

                <Link
                  to="/contact"
                  className="font-mono-code inline-flex items-center gap-2 border border-white/10 px-4 py-2.5 text-xs tracking-[0.16em] text-[#EAE4D5]/70 uppercase transition hover:border-white/30 hover:text-white sm:py-3"
                >
                  Let’s Talk
                </Link>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="relative mx-auto flex h-[298px] w-[298px] items-center justify-center sm:h-[388px] sm:w-[388px] lg:col-span-5"
            >
              <CurvedLoop />

              <motion.div
                animate={shouldReduceMotion ? {} : { y: [0, -7, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative z-10 h-40 w-40 overflow-hidden rounded-2xl border border-[#E8470A]/60 bg-[#0a0a0a] shadow-[0_0_55px_rgba(232,71,10,0.22)] sm:h-52 sm:w-52"
              >
                <img
                  src={getSafeHref(profile.avatarUrl, profileImg) || profileImg}
                  alt={profile.fullName}
                  width={500}
                  height={500}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Bottom HUD */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl items-end justify-between font-mono-code text-[10px] tracking-[0.22em] text-[#EAE4D5]/70 uppercase">
            <div>
              <span className="text-[#E8470A]">ROLE {"//"}</span> FULL-STACK
              MERN DEVELOPER
            </div>

            <button
              type="button"
              onClick={() => scrollTo("#selected-work")}
              className="group flex items-center gap-2 text-[#EAE4D5]/70 transition hover:text-[#E8470A]"
            >
              <span>SCROLL</span>
              <span className="inline-block h-6 w-px bg-[#E8470A] transition-all group-hover:h-8" />
            </button>
          </div>
        </section>

        {/* 01 / SELECTED WORK */}
        <section
          id="selected-work"
          className="relative z-10 border-t border-white/10 bg-[#0a0a0a] px-4 py-16 shadow-[0_-30px_80px_rgba(0,0,0,0.9)] sm:px-8 lg:py-28"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end">
              <div>
                <p className="font-mono-code text-[11px] tracking-[0.26em] text-[#E8470A] uppercase">
                  01 / STUDIO ARCHIVE •{" "}
                  {isFallbackFeatured ? "LATEST" : "FEATURED"} (
                  {featuredProjects.length} OF {publishedProjects.length})
                </p>
                <h2 className="font-display mt-2 text-4xl font-black text-[#EAE4D5] sm:text-6xl">
                  THINGS I SHIPPED, NOT JUST BUILT.
                </h2>
              </div>

              <Link
                to="/projects"
                className="font-mono-code inline-flex w-fit items-center gap-2 border border-white/15 px-4 py-2 text-xs tracking-[0.16em] text-[#EAE4D5] uppercase transition hover:border-[#E8470A] hover:text-[#E8470A]"
              >
                All {publishedProjects.length} Projects
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-12 space-y-16">
              {featuredProjects.map((project, idx) => (
                <ScrollReveal key={project.id} delay={idx * 0.04}>
                  <article className="grid grid-cols-1 items-center gap-8 border-b border-white/[0.07] pb-14 last:border-b-0 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                      <div className="flex items-center gap-3 font-mono-code text-xs tracking-[0.2em] text-[#EAE4D5]/55 uppercase">
                        <span className="text-[#E8470A]">{project.order}</span>
                        <span>{"//"}</span>
                        <span>{project.badge}</span>
                        <span>•</span>
                        <span>{project.period}</span>
                      </div>

                      <h3 className="font-display mt-3 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
                        {project.title}
                      </h3>

                      <p className="mt-4 text-sm leading-relaxed text-[#EAE4D5]/65 sm:text-base">
                        {project.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {project.tech.map((t) => (
                          <span
                            key={t}
                            className="font-mono-code border border-white/10 bg-white/[0.02] px-2.5 py-1 text-[10px] tracking-wider text-[#EAE4D5]/75 uppercase"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="font-mono-code inline-flex items-center gap-2 bg-[#EAE4D5] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#0a0a0a] uppercase transition hover:bg-[#E8470A] hover:text-white"
                        >
                          View Case Study
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>

                        {getSafeHref(project.liveUrl) && (
                          <a
                            href={getSafeHref(project.liveUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono-code inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2.5 text-xs tracking-[0.14em] text-[#EAE4D5]/80 uppercase transition hover:border-[#E8470A] hover:text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-[#E8470A]" />
                            Live
                          </a>
                        )}

                        {getSafeHref(project.repoUrl) && (
                          <a
                            href={getSafeHref(project.repoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono-code inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2.5 text-xs tracking-[0.14em] text-[#EAE4D5]/80 uppercase transition hover:border-white/40 hover:text-white"
                          >
                            <Github className="h-3.5 w-3.5" />
                            Code
                          </a>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/projects/${project.slug}`}
                      className="group relative block aspect-[16/10] overflow-hidden border border-white/10 bg-[#111] lg:col-span-6"
                    >
                      {project.image &&
                      getSafeHref(project.image) &&
                      !brokenImages[project.id] ? (
                        <ScrollParallaxImage
                          src={getSafeHref(project.image)}
                          alt={project.title}
                          onError={() => markBroken(project.id)}
                        />
                      ) : (
                        <ProjectPlaceholder
                          title={project.shortTitle}
                          order={project.order}
                          badge={project.badge}
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 border border-transparent transition group-hover:border-[#E8470A]/60" />
                      <span className="font-mono-code absolute right-3 bottom-3 bg-black/85 px-2.5 py-1 text-[10px] tracking-[0.16em] text-[#EAE4D5] uppercase backdrop-blur-sm">
                        {project.shortTitle} {"//"} Case Study ↗
                      </span>
                    </Link>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ================= ACT 02: UNIFIED RESPONSIVE PINNED STACK BREAKDOWN (MOBILE + DESKTOP) ================= */}
      <section
        ref={stackSectionRef}
        className="relative z-10 h-[210vh] border-t border-white/10 bg-[#0a0a0a] md:h-[260vh]"
      >
        <div className="sticky top-[var(--header-h,var(--nav-height))] mx-auto flex h-[calc(100dvh-var(--header-h,var(--nav-height)))] max-w-7xl flex-col justify-between overflow-hidden px-4 py-5 sm:px-8 md:py-10">
          {/* Header + Interactive Pills + Mobile Horizontal Progress Bar */}
          <div>
            <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono-code text-[10px] tracking-[0.24em] text-[#EAE4D5]/55 uppercase sm:text-[11px]">
                    02 / STACK BREAKDOWN • SCROLL TO STEP
                  </p>
                  <h2 className="font-display mt-1 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
                    {currentStage.index} — 03{" "}
                    <span style={{ color: currentStage.accent }}>
                      {currentStage.discipline}
                    </span>
                  </h2>
                </div>

                {/* Compact Rotating Reticle for Mobile */}
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center md:hidden">
                  <motion.div
                    style={{
                      rotate: outerRingRotate,
                      borderColor: `${currentStage.accent}55`,
                    }}
                    className="absolute inset-0 rounded-full border border-dashed"
                  />
                  <motion.div
                    style={{
                      rotate: emblemRotate,
                      borderColor: currentStage.accent,
                      boxShadow: `0 0 24px ${currentStage.glow}`,
                    }}
                    className="h-10 w-10 rounded-lg border"
                  />
                  <span
                    className="font-display absolute text-lg font-black"
                    style={{ color: currentStage.accent }}
                  >
                    {currentStage.index}
                  </span>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Stack breakdown stages"
                className="flex flex-wrap items-center gap-1.5 sm:gap-2"
              >
                {STACK_STAGES.map((st, idx) => (
                  <button
                    key={st.index}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === idx}
                    onClick={() => jumpToStage(idx)}
                    className={`font-mono-code border px-2.5 py-1 text-[10px] tracking-widest uppercase transition sm:px-3 ${
                      activeStage === idx
                        ? "text-white"
                        : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/70 hover:border-white/35"
                    }`}
                    style={
                      activeStage === idx
                        ? {
                            borderColor: st.accent,
                            backgroundColor: `${st.accent}22`,
                          }
                        : undefined
                    }
                  >
                    {st.index} {st.discipline}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Continuous Horizontal Progress Bar */}
            <div className="mt-3 h-[2px] w-full overflow-hidden bg-white/10 md:hidden">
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

          {/* Center Responsive Stage (Works identically on Mobile & Desktop!) */}
          <div className="relative my-auto flex items-center justify-between gap-8 py-4">
            <motion.div
              aria-hidden="true"
              style={{ y: glowY, background: currentStage.glow }}
              className="pointer-events-none absolute -top-10 -left-16 h-56 w-56 rounded-full blur-[95px] transition-colors duration-500 sm:h-72 sm:w-72"
            />

            <div className="relative w-full max-w-2xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStage.index}
                  initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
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

                  <p className="mt-3 text-sm leading-relaxed text-[#EAE4D5]/85 sm:mt-4 sm:text-lg">
                    {currentStage.description}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:grid-cols-3 sm:gap-3">
                    {currentStage.items.map((tech, i) => (
                      <motion.div
                        key={tech}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: i * 0.035 }}
                        className="border border-white/10 bg-white/[0.02] px-3 py-2.5 font-mono-code text-[11px] text-[#EAE4D5] sm:px-4 sm:py-3 sm:text-xs"
                        style={{
                          borderLeftColor: currentStage.accent,
                          borderLeftWidth: "2px",
                        }}
                      >
                        {tech}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Desktop Rotating Reticle + Continuous Vertical Scroll Meter */}
            <div className="hidden items-center gap-8 md:flex">
              <div className="relative hidden h-48 w-48 items-center justify-center lg:flex">
                <motion.div
                  style={{
                    rotate: outerRingRotate,
                    borderColor: `${currentStage.accent}44`,
                  }}
                  className="absolute inset-0 rounded-full border border-dashed"
                />
                <motion.div
                  style={{
                    rotate: emblemRotate,
                    borderColor: `${currentStage.accent}88`,
                    boxShadow: `0 0 60px ${currentStage.glow}`,
                  }}
                  className="flex h-36 w-36 items-center justify-center rounded-2xl border transition-colors duration-500"
                />
                <span
                  className="font-display absolute text-6xl font-black transition-colors duration-300"
                  style={{ color: currentStage.accent }}
                >
                  {currentStage.index}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative h-36 w-1 overflow-hidden bg-white/10">
                  <motion.div
                    style={{
                      scaleY: progressScale,
                      transformOrigin: "50% 0%",
                      backgroundColor: currentStage.accent,
                    }}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex h-36 flex-col justify-between font-mono-code text-[10px] text-[#EAE4D5]/55">
                  {STACK_STAGES.map((st, idx) => (
                    <button
                      key={st.index}
                      type="button"
                      onClick={() => jumpToStage(idx)}
                      className="text-left transition hover:text-white"
                      style={{
                        color: activeStage === idx ? st.accent : undefined,
                      }}
                    >
                      {st.index}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.07] pt-3 font-mono-code text-[10px] tracking-[0.18em] text-[#EAE4D5]/65 uppercase">
            <span className="hidden sm:inline">
              END-TO-END MERN ARCHITECTURE
            </span>
            <Link to="/skills" className="text-[#E8470A] hover:underline">
              EXPLORE SYSTEM ARCHITECTURE →
            </Link>
          </div>
        </div>
      </section>

      {/* ================= ACT 03: ENGINEERING PHILOSOPHY ================= */}
      <section
        ref={statementRef}
        className="relative z-10 overflow-hidden border-t border-white/10 bg-[#0a0a0a] px-4 py-20 sm:px-8 lg:py-32"
      >
        <motion.div
          aria-hidden="true"
          style={{ x: watermarkDrift }}
          className="font-display text-outline-watermark pointer-events-none absolute top-6 right-6 text-[8rem] font-black select-none sm:text-[14rem]"
        >
          03
        </motion.div>

        <div className="relative mx-auto max-w-7xl">
          <p className="font-mono-code text-[11px] tracking-[0.28em] text-[#E8470A] uppercase">
            03 / PHILOSOPHY • CRAFT • RELIABILITY
          </p>

          <h2 className="font-display mt-5 max-w-5xl text-4xl font-black sm:text-6xl lg:text-7xl">
            {PHILOSOPHY_WORDS.map((word, idx) => (
              <ScrubWord
                key={`${word}-${idx}`}
                word={word}
                index={idx}
                total={PHILOSOPHY_WORDS.length}
                progress={statementProgress}
              />
            ))}
          </h2>

          <ScrollReveal delay={0.08}>
            <div className="mt-10 flex flex-col justify-between gap-8 border-l-2 border-[#E8470A] pl-5 md:mt-12 md:flex-row md:items-end md:pl-6">
              <p className="max-w-2xl text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-lg">
                Great software respects both the person using the interface and
                the system enforcing security behind it. Explore my full
                internship journey in{" "}
                <Link to="/about" className="text-[#E8470A] underline">
                  About
                </Link>
                , trace how layers connect in{" "}
                <Link to="/skills" className="text-[#E8470A] underline">
                  Architecture
                </Link>
                , or read practical build notes in{" "}
                <Link to="/blog" className="text-[#E8470A] underline">
                  Dev Log
                </Link>
                .
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="font-mono-code inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 text-xs tracking-[0.14em] text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
                >
                  My Journey
                  <ArrowRight className="h-3.5 w-3.5 text-[#E8470A]" />
                </Link>
                <Link
                  to="/certificates"
                  className="font-mono-code inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 text-xs tracking-[0.14em] text-[#EAE4D5]/75 uppercase transition hover:border-white/40 hover:text-white"
                >
                  Credentials
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ================= ACT 04: INTERACTIVE CONTACT ROWS ================= */}
      <section className="relative z-10 border-t border-white/10 bg-[#0a0a0a] px-4 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <ScrollReveal>
            <p className="font-mono-code text-[11px] tracking-[0.28em] text-[#E8470A] uppercase">
              04 / CONTACT
            </p>

            <h2 className="font-display mt-3 text-4xl font-black text-[#EAE4D5] sm:text-6xl lg:text-7xl">
              LET’S BUILD <span className="text-[#E8470A]">SOMETHING</span> THAT
              MATTERS.
            </h2>
            <p className="mt-3 text-sm italic text-[#EAE4D5]/55 sm:text-base">
              Open to Frontend & MERN Stack roles — or just say hello.
            </p>
          </ScrollReveal>

          <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            <div className="flex w-full items-center justify-between gap-3 py-5">
              <a
                href={gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open Gmail to compose email to ${profile.email}`}
                className="group flex min-w-0 flex-1 items-center gap-3 text-left transition sm:gap-5"
              >
                <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    01
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.03] transition group-hover:border-[#EA4335]/50 group-hover:bg-[#EA4335]/10 sm:h-10 sm:w-10">
                    <SiGmail
                      className="h-4 w-4 text-[#EA4335] sm:h-5 sm:w-5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/80 transition group-hover:translate-x-1.5 group-hover:text-white group-hover:drop-shadow-[0_0_24px_rgba(232,71,10,0.45)] sm:text-4xl">
                  Gmail — {profile.email}
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={`Copy ${profile.email}`}
                className="inline-flex shrink-0 items-center gap-2 border border-white/15 bg-white/[0.03] px-3 py-2 font-mono-code text-xs text-[#EAE4D5]/75 uppercase transition hover:border-[#E8470A] hover:text-[#E8470A]"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={getSafeHref(
                githubSocial?.url,
                "https://github.com/naresh043"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between gap-3 py-5 transition"
            >
              <div className="flex min-w-0 items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
                <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    02
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.03] transition group-hover:border-white/40 group-hover:bg-white/[0.08] sm:h-10 sm:w-10">
                    <FaGithub
                      className="h-4 w-4 text-[#EAE4D5] sm:h-5 sm:w-5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/80 transition group-hover:text-white group-hover:drop-shadow-[0_0_24px_rgba(232,71,10,0.45)] sm:text-4xl">
                  GitHub — {githubSocial?.handle || "@naresh043"}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#EAE4D5]/40 transition group-hover:text-[#E8470A]" />
            </a>

            <a
              href={getSafeHref(
                linkedinSocial?.url,
                "https://www.linkedin.com/in/nareshsanjeev"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between gap-3 py-5 transition"
            >
              <div className="flex min-w-0 items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
                <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    03
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.03] transition group-hover:border-[#0A66C2]/60 group-hover:bg-[#0A66C2]/15 sm:h-10 sm:w-10">
                    <FaLinkedinIn
                      className="h-4 w-4 text-[#0A66C2] sm:h-5 sm:w-5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/80 transition group-hover:text-white group-hover:drop-shadow-[0_0_24px_rgba(232,71,10,0.45)] sm:text-4xl">
                  LinkedIn — {linkedinSocial?.handle || "/in/nareshsanjeev"}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#EAE4D5]/40 transition group-hover:text-[#E8470A]" />
            </a>

            <a
              href={getSafeHref(
                instagramSocial?.url,
                "https://www.instagram.com/nareshsanjeev07"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between gap-3 py-5 transition"
            >
              <div className="flex min-w-0 items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
                <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    04
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.03] transition group-hover:border-[#E4405F]/60 group-hover:bg-[#E4405F]/15 sm:h-10 sm:w-10">
                    <SiInstagram
                      className="h-4 w-4 text-[#E4405F] sm:h-5 sm:w-5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/80 transition group-hover:text-white group-hover:drop-shadow-[0_0_24px_rgba(232,71,10,0.45)] sm:text-4xl">
                  Instagram — {instagramSocial?.handle || "@nareshsanjeev07"}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#EAE4D5]/40 transition group-hover:text-[#E8470A]" />
            </a>

            <a
              href={getSafeHref(xSocial?.url, "https://x.com/nareshsanjeev07")}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between gap-3 py-5 transition"
            >
              <div className="flex min-w-0 items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
                <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    05
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.03] transition group-hover:border-white/40 group-hover:bg-white/[0.08] sm:h-10 sm:w-10">
                    <SiX
                      className="h-4 w-4 text-[#EAE4D5] sm:h-5 sm:w-5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/80 transition group-hover:text-white group-hover:drop-shadow-[0_0_24px_rgba(232,71,10,0.45)] sm:text-4xl">
                  X — {xSocial?.handle || "@nareshsanjeev07"}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#EAE4D5]/40 transition group-hover:text-[#E8470A]" />
            </a>

            <Link
              to="/contact"
              className="group flex w-full items-center justify-between gap-3 py-5 transition"
            >
              <div className="flex min-w-0 items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
                <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    06
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.03] transition group-hover:border-[#E8470A]/50 group-hover:bg-[#E8470A]/15 sm:h-10 sm:w-10">
                    <MessageSquare
                      className="h-4 w-4 text-[#E8470A] sm:h-5 sm:w-5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/80 transition group-hover:text-white group-hover:drop-shadow-[0_0_24px_rgba(232,71,10,0.45)] sm:text-4xl">
                  Direct Message Form
                </span>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#EAE4D5]/40 transition group-hover:text-[#E8470A]" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
