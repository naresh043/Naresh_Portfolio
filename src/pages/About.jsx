import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { FaUniversity, FaSchool, FaGraduationCap } from "react-icons/fa";
import { Briefcase, Calendar, CheckCircle2, Layers } from "lucide-react";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import {
  ScrollParallaxCard,
  ScrollReveal,
  ScrollScaleStage,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import { CORE_PILLARS } from "../data/experience";
import { useAboutData } from "../hooks/usePortfolioData";

const EDU_ICONS = {
  university: FaUniversity,
  graduation: FaGraduationCap,
  school: FaSchool,
};

export default function About() {
  const timelineRef = useRef(null);
  const { profile, experience, education } = useAboutData();
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 0.78", "end 0.6"],
  });
  const railScale = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <>
      <PageMeta
        title="About & Experience — AlterSquare Intern & B.Tech"
        description="Background, AlterSquare Full-Stack Developer internship, PVKK Institute of Technology (7.95 CGPA), and engineering journey of Naresh Sanjeev."
        path="/about"
        keywords="About Naresh Sanjeev, AlterSquare Internship, PVKK Institute of Technology, Sanjeevappa Gari Naresh Experience"
        schema={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About Naresh Sanjeev",
          url: `${SITE_URL}/about`,
          mainEntity: {
            "@type": "Person",
            name: "Naresh Sanjeev",
            alternateName: "Sanjeevappa Gari Naresh",
            alumniOf: "PVKK Institute of Technology",
            jobTitle: "MERN Stack Developer",
          },
        }}
      />

      <div className="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-12 sm:px-8">
        <EditorialPageHeader
          eyebrow="BACKGROUND // EXPERIENCE // EDUCATION"
          title="MY"
          accentWord="JOURNEY"
          subtitle="From engineering fundamentals in Anantapur to shipping production React & MERN workflows during my AlterSquare internship."
          watermark="03"
        />

        {/* Intro Narrative + Core Pillars */}
        <ScrollScaleStage yRange={26} minScale={0.95}>
          <ScrollReveal>
            <SpotlightCard className="studio-panel p-6 sm:p-10">
              <div className="space-y-4 border-l-2 border-[#E8470A] pl-5 text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
                <p>
                  Hi, I’m{" "}
                  <strong className="text-white">{profile.fullName}</strong> — a{" "}
                  <strong className="text-[#E8470A]">
                    Frontend / MERN Stack Developer
                  </strong>{" "}
                  focused on building clean, maintainable, role-based web
                  applications.
                </p>
                <p>
                  Beyond writing UI components, I enjoy thinking through the
                  complete user journey—how data flows through Redux Toolkit & RTK
                  Query, how JWT & RBAC protect sensitive operations, and how motion
                  can make interfaces feel effortless.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
                {CORE_PILLARS.map((pillar, idx) => (
                  <ScrollReveal
                    key={pillar.title}
                    delay={idx * 0.08}
                    className="h-full"
                  >
                    <SpotlightCard className="h-full border border-white/10 bg-white/[0.02] p-5 transition hover:border-[#E8470A]/45">
                      <Layers className="mb-2.5 h-5 w-5 text-[#E8470A]" />
                      <h2 className="font-display text-xl font-bold text-[#EAE4D5]">
                        {pillar.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#EAE4D5]/65">
                        {pillar.description}
                      </p>
                    </SpotlightCard>
                  </ScrollReveal>
                ))}
              </div>
            </SpotlightCard>
          </ScrollReveal>
        </ScrollScaleStage>

        {/* Scroll-Scrubbed Career & Academic Timeline */}
        <section ref={timelineRef} className="relative pl-6 sm:pl-10">
          <div className="absolute top-2 bottom-2 left-1.5 w-[2px] bg-white/10 sm:left-3">
            <motion.div
              style={{ scaleY: railScale, transformOrigin: "50% 0%" }}
              className="h-full w-full bg-[#E8470A]"
            />
          </div>

          <div className="space-y-10">
            {/* Experience Block */}
            {experience.map((exp) => (
              <div key={exp.id} className="relative">
                <motion.span
                  initial={{ scale: 0.7 }}
                  whileInView={{
                    scale: 1,
                    boxShadow: "0 0 18px rgba(232,71,10,0.8)",
                  }}
                  viewport={{ amount: 0.5 }}
                  className="pointer-events-none absolute top-8 -left-6 z-20 h-3.5 w-3.5 rounded-full border-2 border-[#0a0a0a] bg-[#E8470A] sm:-left-[34px]"
                />

                <ScrollScaleStage yRange={28} minScale={0.94}>
                  <ScrollParallaxCard range={10}>
                    <ScrollReveal direction="right" className="w-full">
                      <SpotlightCard className="studio-panel relative p-6 sm:p-8">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="h-5 w-5 text-[#E8470A]" />
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#EAE4D5] sm:text-3xl">
                        {exp.role}
                      </h2>
                      <p className="font-mono-code text-xs text-[#E8470A] uppercase">
                        {exp.company} • {exp.type}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-code inline-flex w-fit items-center gap-1.5 border border-white/15 bg-black/50 px-3 py-1 text-xs text-[#EAE4D5]/80">
                    <Calendar className="h-3.5 w-3.5 text-[#E8470A]" />
                    {exp.period}
                  </span>
                </div>

                {Array.isArray(exp.stack) && exp.stack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {exp.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-code border border-white/10 bg-white/[0.02] px-2.5 py-0.5 text-[10px] tracking-wider text-[#EAE4D5]/75 uppercase"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <ul className="mt-5 space-y-2">
                  {exp.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 text-sm text-[#EAE4D5]/80"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8470A]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                    </SpotlightCard>
                  </ScrollReveal>
                </ScrollParallaxCard>
              </ScrollScaleStage>
              </div>
            ))}

            {/* Education Timeline Cards */}
            {education.map((edu, idx) => {
              const Icon = EDU_ICONS[edu.iconType] || FaGraduationCap;
              return (
                <div key={edu.id} className="relative">
                  <motion.span
                    initial={{ scale: 0.7 }}
                    whileInView={{
                      scale: 1,
                      boxShadow: "0 0 14px rgba(234,228,213,0.65)",
                    }}
                    viewport={{ amount: 0.5 }}
                    className="pointer-events-none absolute top-8 -left-6 z-20 h-3.5 w-3.5 rounded-full border-2 border-[#0a0a0a] bg-[#EAE4D5] sm:-left-[34px]"
                  />

                  <ScrollScaleStage yRange={24} minScale={0.94}>
                    <ScrollParallaxCard range={10}>
                      <ScrollReveal
                        delay={idx * 0.04}
                        direction="right"
                        className="w-full"
                      >
                        <SpotlightCard className="studio-panel relative p-6 transition hover:border-[#E8470A]/45 sm:p-7">
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#E8470A]/30 bg-[#E8470A]/10 text-[#E8470A]">
                              <Icon size={22} />
                            </div>

                            <div className="flex-1">
                              <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                                <h3 className="font-display text-2xl font-bold text-[#EAE4D5]">
                                  {edu.degree}
                                </h3>
                                <span className="font-mono-code w-fit border border-[#E8470A]/40 bg-[#E8470A]/10 px-3 py-0.5 text-xs font-semibold text-[#E8470A]">
                                  {edu.scoreValue}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-[#EAE4D5]/80">
                                <strong className="text-white">{edu.institution}</strong>{" "}
                                — {edu.location}
                              </p>
                              <p className="font-mono-code mt-0.5 text-xs text-[#EAE4D5]/50">
                                {edu.board} • Completed {edu.year}
                              </p>
                            </div>
                          </div>
                        </SpotlightCard>
                      </ScrollReveal>
                    </ScrollParallaxCard>
                  </ScrollScaleStage>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
