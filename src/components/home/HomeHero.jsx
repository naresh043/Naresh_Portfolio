import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, Download } from "lucide-react";
import { toast } from "sonner";
import ScrambleText from "../motion/ScrambleText";
import fallbackPortrait from "../../assets/optimized/naresh-portrait.webp";
import { getSafeHref } from "../../utils/safeUrl";
import { trackSessionHit } from "../../utils/analytics";

export default function HomeHero({
  profile,
  publishedCount,
  isWebGLActive,
  sceneReady,
  onScrollNext,
}) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.12]);

  return (
    <section
      id="stop-hero"
      ref={heroRef}
      className="relative flex min-h-[calc(100dvh-var(--header-h,var(--nav-height)))] flex-col justify-between px-6 py-8 sm:px-8 lg:py-10"
    >
      {/* Mobile keeps upper showcase window clear for 3D portrait monument; desktop keeps left crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/25 via-[#0a0a0a]/55 to-[#0a0a0a]/92 lg:bg-gradient-to-r lg:from-[#0a0a0a]/90 lg:via-[#0a0a0a]/50 lg:to-transparent"
      />

      {/* Architectural Corner Reticles */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-t border-l border-[#E8470A]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 h-4 w-4 border-t border-r border-[#E8470A]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b border-l border-[#E8470A]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r border-b border-[#E8470A]/75"
      />

      {/* Top Telemetry Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between font-mono-code text-[10px] tracking-[0.22em] text-[#EAE4D5]/80 uppercase">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {profile.availability}
        </span>

        <div className="flex items-center gap-4">
          {isWebGLActive && !sceneReady && (
            <span className="inline-flex items-center gap-2 text-[#E8470A]">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#E8470A]" />
              Initializing Stage
            </span>
          )}
          <span className="hidden sm:inline">
            {profile.location || "Bengaluru, India"}
          </span>
        </div>
      </div>

      {/* Main Hero Grid */}
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 mx-auto mt-auto mb-6 grid w-full max-w-7xl grid-cols-1 items-center gap-6 pt-44 sm:pt-52 lg:my-auto lg:grid-cols-12 lg:gap-10 lg:pt-6"
      >
        <div className="flex flex-col items-start text-left lg:col-span-7">
          <p className="font-mono-code text-[11px] tracking-[0.28em] text-[#E8470A] uppercase">
            00 // DIGITAL ARCHITECTURE • MERN ENGINEER
          </p>

          <h1 className="font-display mt-3 text-[3.85rem] font-black tracking-tight sm:text-[6.2rem] xl:text-[7.5rem]">
            <span className="block text-[#EAE4D5] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
              <ScrambleText text="NARESH" duration={600} />
            </span>
            <span className="block text-[#E8470A] drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)]">
              <ScrambleText text="SANJEEV" duration={700} delay={110} />
            </span>
          </h1>

          <div className="mt-4 flex max-w-xl items-center gap-3">
            <span className="h-px w-8 shrink-0 bg-[#E8470A]" />
            <p className="font-mono-code text-[11px] tracking-[0.16em] text-[#EAE4D5]/85 italic uppercase sm:text-xs">
              SOFTWARE ARCHITECTURE MADE TANGIBLE
            </p>
          </div>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
            {profile.tagline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              to="/projects"
              className="font-mono-code inline-flex min-h-[44px] items-center gap-2 bg-[#c83a06] px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#a83004] sm:px-5 sm:py-3"
            >
              Explore Projects ({publishedCount})
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href={getSafeHref(profile.resumeUrl, "/nareshresume.pdf")}
              download="Naresh_Sanjeev_Resume.pdf"
              onClick={() => {
                trackSessionHit("resume", "pdf");
                toast.success("Downloading Resume PDF...");
              }}
              className="font-mono-code inline-flex min-h-[44px] items-center gap-2 border border-white/25 bg-[#0a0a0a]/75 px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#EAE4D5] uppercase transition hover:border-[#E8470A] hover:text-white sm:px-5 sm:py-3"
            >
              <Download className="h-4 w-4 text-[#E8470A]" />
              Resume PDF
            </a>

            <Link
              to="/contact"
              className="font-mono-code inline-flex min-h-[44px] items-center gap-2 border border-white/15 bg-[#0a0a0a]/60 px-4 py-2.5 text-xs tracking-[0.16em] text-[#EAE4D5]/85 uppercase transition hover:border-white/40 hover:text-white sm:py-3"
            >
              Let’s Talk
            </Link>
          </div>
        </div>

        {/* Fallback Portrait Card ONLY when WebGL stage is inactive (reduced-motion / no-WebGL) */}
        {!isWebGLActive && (
          <div className="mx-auto flex items-center justify-center lg:col-span-5">
            <div className="relative h-56 w-52 overflow-hidden border border-[#E8470A]/65 bg-[#101010] shadow-[0_0_55px_rgba(232,71,10,0.22)] sm:h-72 sm:w-64">
              <img
                src={
                  getSafeHref(profile.avatarUrl, fallbackPortrait) ||
                  fallbackPortrait
                }
                alt={profile.fullName}
                width={540}
                height={540}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Open viewport breathing zone so desktop 3D IdentityCore monument commands right side */}
        {isWebGLActive && (
          <div className="hidden h-[360px] lg:col-span-5 lg:block" aria-hidden="true" />
        )}
      </motion.div>

      {/* Bottom HUD */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-end justify-between font-mono-code text-[10px] tracking-[0.22em] text-[#EAE4D5]/75 uppercase">
        <div>
          <span className="text-[#E8470A]">STOP 00 {"//"}</span>{" "}
          {isWebGLActive ? "INTERACTIVE 3D STAGE" : "STATIC ARCHIVE MODE"}
        </div>

        <button
          type="button"
          onClick={onScrollNext}
          className="group flex min-h-[44px] items-center gap-2 text-[#EAE4D5]/80 transition hover:text-[#E8470A]"
        >
          <span>SCROLL TO ENTER</span>
          <span className="inline-block h-6 w-px bg-[#E8470A] transition-all group-hover:h-9" />
        </button>
      </div>
    </section>
  );
}
