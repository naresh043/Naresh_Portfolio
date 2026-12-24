import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, GraduationCap } from "lucide-react";
import { ScrollReveal } from "../motion/ScrollEffects";

export default function HomeJourney({ experience = [], education = [] }) {
  return (
    <section
      id="stop-journey"
      className="relative px-4 py-16 sm:px-8 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/60 via-[#0a0a0a]/30 to-[#0a0a0a]/60 lg:bg-gradient-to-r lg:from-[#0a0a0a]/90 lg:via-[#0a0a0a]/45 lg:to-transparent"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="border-b border-white/15 pb-4">
            <p className="font-mono-code text-[11px] tracking-[0.26em] text-[#E8470A] uppercase">
              04 / PROFESSIONAL JOURNEY
            </p>
            <h2 className="font-display mt-1.5 text-4xl font-black text-[#EAE4D5] sm:text-5xl">
              EXPERIENCE &amp; <span className="text-[#E8470A]">EDUCATION</span>
            </h2>
          </div>

          <div className="space-y-3">
            {experience.map((exp, idx) => (
              <ScrollReveal key={exp._id || exp.id || idx}>
                <article className="border-l-2 border-[#E8470A] bg-[#0b0b0e]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-code inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-[#E8470A] uppercase">
                      <Briefcase className="h-3.5 w-3.5" />
                      {exp.company} • {exp.type}
                    </span>
                    <span className="font-mono-code text-[11px] text-[#EAE4D5]/70">
                      {exp.period}
                    </span>
                  </div>
                  <h3 className="font-display mt-1.5 text-2xl font-bold text-[#EAE4D5]">
                    {exp.role}
                  </h3>
                  {(exp.bullets || []).slice(0, 2).map((b) => (
                    <p key={b} className="mt-1.5 text-xs leading-relaxed text-[#EAE4D5]/75">
                      • {b}
                    </p>
                  ))}
                </article>
              </ScrollReveal>
            ))}

            {education.map((edu, idx) => (
              <ScrollReveal key={edu._id || edu.id || idx} delay={idx * 0.04}>
                <article className="border border-white/12 bg-[#0b0b0e]/82 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-code inline-flex items-center gap-1.5 text-[10px] tracking-[0.16em] text-[#EAE4D5]/70 uppercase">
                      <GraduationCap className="h-3.5 w-3.5 text-[#6366F1]" />
                      {edu.institution}
                    </span>
                    <span className="font-mono-code border border-[#E8470A]/40 bg-[#E8470A]/10 px-2 py-0.5 text-[10px] font-semibold text-[#E8470A]">
                      {edu.scoreValue}
                    </span>
                  </div>
                  <h3 className="font-display mt-1.5 text-xl font-bold text-[#EAE4D5]">
                    {edu.degree}
                  </h3>
                  <p className="font-mono-code mt-0.5 text-[11px] text-[#EAE4D5]/65">
                    {edu.board ? `${edu.board} • ` : ""}Completed {edu.year}
                  </p>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/about"
              className="font-mono-code inline-flex min-h-[42px] items-center gap-2 border border-white/20 bg-[#0a0a0a]/75 px-4 py-2 text-xs text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
            >
              Full Timeline
              <ArrowRight className="h-3.5 w-3.5 text-[#E8470A]" />
            </Link>
            <Link
              to="/certificates"
              className="font-mono-code inline-flex min-h-[42px] items-center gap-2 border border-white/15 bg-[#0a0a0a]/60 px-4 py-2 text-xs text-[#EAE4D5]/80 uppercase transition hover:border-white/40 hover:text-white"
            >
              Credentials
            </Link>
          </div>
        </div>

        <div className="hidden lg:col-span-6 lg:block" aria-hidden="true" />
      </div>
    </section>
  );
}
