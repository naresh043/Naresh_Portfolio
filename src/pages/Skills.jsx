import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import { Cpu, ArrowUpRight, KeyRound, ShieldCheck } from "lucide-react";
import {
  FaReact,
  FaGitAlt,
  FaGithub,
  FaNodeJs,
  FaHtml5,
  FaCss3Alt,
} from "react-icons/fa";
import {
  SiMongodb,
  SiExpress,
  SiRedux,
  SiJavascript,
  SiPostman,
  SiBootstrap,
  SiTailwindcss,
} from "react-icons/si";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import {
  ScrollParallaxCard,
  ScrollReveal,
  ScrollScaleStage,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import { useProjects, useSkillsData } from "../hooks/usePortfolioData";

const SKILL_ICONS = {
  javascript: SiJavascript,
  html5: FaHtml5,
  css3: FaCss3Alt,
  tailwind: SiTailwindcss,
  bootstrap: SiBootstrap,
  react: FaReact,
  redux: SiRedux,
  nodejs: FaNodeJs,
  express: SiExpress,
  mongodb: SiMongodb,
  jwt: KeyRound,
  bcrypt: ShieldCheck,
  git: FaGitAlt,
  github: FaGithub,
  postman: SiPostman,
};

export default function Skills() {
  const stageRef = useRef(null);
  const flowRef = useRef(null);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const { skills, architectureFlow } = useSkillsData();
  const projects = useProjects();

  const { scrollYProgress: flowProgress } = useScroll({
    target: flowRef,
    offset: ["start 0.75", "end 0.55"],
  });
  const lineScale = useSpring(flowProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const layoutOrbs = () => {
      const isSmall = window.innerWidth < 768;
      if (isSmall) return;

      const circles = Array.from(stage.querySelectorAll(".skill-orb"));
      const rect = stage.getBoundingClientRect();
      const placed = [];

      const isOverlapping = (x, y, size) =>
        placed.some((p) => {
          const dx = p.x - x;
          const dy = p.y - y;
          return Math.sqrt(dx * dx + dy * dy) < p.size / 2 + size / 2 + 24;
        });

      circles.forEach((circle) => {
        const size = circle.offsetWidth || 88;
        let x = 0;
        let y = 0;
        let tries = 0;

        do {
          x = Math.random() * Math.max(rect.width - size - 24, 10) + 12;
          y = Math.random() * Math.max(rect.height - size - 24, 10) + 12;
          tries++;
        } while (isOverlapping(x, y, size) && tries < 160);

        placed.push({ x, y, size });
        circle.style.left = `${x}px`;
        circle.style.top = `${y}px`;
      });
    };

    layoutOrbs();
    window.addEventListener("resize", layoutOrbs);
    return () => window.removeEventListener("resize", layoutOrbs);
  }, [skills.length]);

  const linkedProjects = selectedSkill
    ? projects.filter(
        (p) =>
          selectedSkill.usedIn.includes(p.slug) ||
          selectedSkill.usedIn.includes(p.id)
      )
    : [];

  return (
    <>
      <PageMeta
        title="System Architecture & MERN Tech Stack"
        description="How Naresh Sanjeev architects full-stack MERN applications from React.js and Redux Toolkit UI down to JWT-protected Express APIs, MongoDB, and AWS EC2."
        path="/skills"
        keywords="Naresh Sanjeev Skills, MERN Stack Architecture, React.js, Redux Toolkit, RTK Query, Node.js, Express.js, MongoDB, JWT RBAC, AWS EC2"
        schema={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Architecture & Skills", item: `${SITE_URL}/skills` },
          ],
        }}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <EditorialPageHeader
          eyebrow={`SYSTEM BLUEPRINT // ${skills.length} TECHNOLOGIES`}
          title="SYSTEM"
          accentWord="ARCHITECTURE"
          subtitle="How I structure full-stack MERN applications from UI interactions down to JWT-protected Express APIs and MongoDB schemas."
          watermark="ARCH"
        />

        {/* Scroll-Scrubbed 4-Stage Architecture Blueprint */}
        <section ref={flowRef} className="relative mt-14">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-display text-3xl font-black text-[#EAE4D5] sm:text-4xl">
              REQUEST TO PERSISTENCE FLOW
            </h2>
            <span className="font-mono-code hidden text-[11px] tracking-[0.2em] text-[#EAE4D5]/50 uppercase sm:inline">
              SCROLL TO TRACE LAYERS
            </span>
          </div>

          <div className="relative pl-6 sm:pl-10">
            {/* Scroll-driven vertical progress rail */}
            <div className="absolute top-2 bottom-2 left-1.5 w-[2px] bg-white/10 sm:left-3">
              <motion.div
                style={{ scaleY: lineScale, transformOrigin: "50% 0%" }}
                className="h-full w-full bg-gradient-to-b from-[#E8470A] via-[#6366F1] to-[#10B981]"
              />
            </div>

            <div className="space-y-6">
              {architectureFlow.map((node, idx) => (
                <div key={node.step} className="relative">
                  {/* Pulsing Rail dot anchored directly to timeline rail */}
                  <motion.span
                    initial={{ scale: 0.7 }}
                    whileInView={{
                      scale: 1,
                      boxShadow: `0 0 18px ${node.accent}`,
                    }}
                    viewport={{ amount: 0.5 }}
                    className="pointer-events-none absolute top-8 -left-6 z-20 h-3.5 w-3.5 rounded-full border-2 border-[#0a0a0a] sm:-left-[34px]"
                    style={{ backgroundColor: node.accent }}
                  />

                  <ScrollScaleStage yRange={28} minScale={0.94}>
                    <ScrollParallaxCard range={12}>
                      <ScrollReveal
                        delay={idx * 0.04}
                        direction="right"
                        className="w-full"
                      >
                        <SpotlightCard
                          accent={node.accent}
                          className="studio-panel relative p-6 sm:p-8"
                        >
                          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <span
                      className="font-mono-code text-[11px] font-semibold tracking-[0.22em] uppercase"
                      style={{ color: node.accent }}
                    >
                      {node.step} {"//"} {node.layer}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {node.patterns.map((pat) => (
                        <span
                          key={pat}
                          className="font-mono-code border border-white/10 bg-black/40 px-2.5 py-0.5 text-[10px] text-[#EAE4D5]/75 uppercase"
                        >
                          {pat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h3 className="font-display mt-2 text-2xl font-bold text-[#EAE4D5] sm:text-3xl">
                    {node.title}
                  </h3>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#EAE4D5]/70 sm:text-base">
                    {node.description}
                  </p>
                      </SpotlightCard>
                    </ScrollReveal>
                  </ScrollParallaxCard>
                </ScrollScaleStage>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Tech Traceability Orbs */}
        <section className="mt-20">
          <div className="mb-6">
            <p className="font-mono-code text-[11px] tracking-[0.24em] text-[#E8470A] uppercase">
              INTERACTIVE TRACEABILITY
            </p>
            <h2 className="font-display mt-1 text-3xl font-black text-[#EAE4D5] sm:text-4xl">
              CLICK A TECHNOLOGY TO TRACE PROJECTS
            </h2>
          </div>

          <ScrollScaleStage yRange={24} minScale={0.95}>
            <div
              ref={stageRef}
              className="dot-grid-bg relative grid grid-cols-3 gap-3 border border-white/10 bg-[#0d0d0d] p-4 sm:grid-cols-5 md:block md:h-[440px] md:overflow-hidden md:p-0"
            >
              {skills.map((skill, idx) => {
                const isSelected = selectedSkill?.name === skill.name;
                const Icon = SKILL_ICONS[skill.iconKey] || Cpu;
                return (
                  <motion.button
                    key={skill.name}
                    type="button"
                    onClick={() => setSelectedSkill(isSelected ? null : skill)}
                    animate={{
                      y: [0, idx % 2 === 0 ? -8 : 8, 0],
                    }}
                    transition={{
                      duration: 4 + (idx % 3),
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.94 }}
                    className={`skill-orb flex flex-col items-center justify-center border p-3 transition md:absolute md:h-24 md:w-24 md:rounded-full ${
                      isSelected
                        ? "border-[#E8470A] bg-[#E8470A]/15 shadow-[0_0_28px_rgba(232,71,10,0.45)]"
                        : "border-white/15 bg-[#111]/90 hover:border-[#E8470A]/70"
                    }`}
                  >
                    <Icon
                      className="h-7 w-7 md:h-8 md:w-8"
                      style={{ color: skill.color }}
                      aria-hidden="true"
                    />
                    <span className="font-mono-code mt-1.5 text-center text-[10px] font-medium text-[#EAE4D5]">
                      {skill.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </ScrollScaleStage>

          {selectedSkill && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 flex flex-col justify-between gap-4 border border-[#E8470A]/50 bg-[#E8470A]/10 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono-code text-[11px] font-semibold tracking-[0.2em] text-[#E8470A] uppercase">
                  {selectedSkill.category} {"//"} APPLIED IN{" "}
                  {linkedProjects.length} PROJECT(S)
                </p>
                <h3 className="font-display mt-0.5 text-2xl font-bold text-[#EAE4D5]">
                  {selectedSkill.name}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {linkedProjects.map((p) => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.slug}`}
                    className="font-mono-code inline-flex items-center gap-1.5 border border-[#E8470A]/50 bg-[#0a0a0a] px-3.5 py-2 text-xs font-semibold text-[#EAE4D5] uppercase transition hover:bg-[#E8470A] hover:text-white"
                  >
                    {p.shortTitle}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </section>
      </div>
    </>
  );
}
