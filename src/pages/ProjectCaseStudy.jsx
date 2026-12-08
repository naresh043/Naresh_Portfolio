import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react";
import PageMeta from "../components/layout/PageMeta";
import ProjectPlaceholder from "../components/ui/ProjectPlaceholder";
import { PROJECTS } from "../data/projects";

export default function ProjectCaseStudy() {
  const { slug } = useParams();
  const previewRef = useRef(null);
  const currentIndex = PROJECTS.findIndex((p) => p.slug === slug);
  const project = currentIndex >= 0 ? PROJECTS[currentIndex] : null;

  const { scrollYProgress: previewScroll } = useScroll({
    target: previewRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(previewScroll, [0, 1], [-24, 24]);

  if (!project) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <p className="font-mono-code text-xs tracking-[0.25em] text-[#E8470A] uppercase">
          404 {"//"} CASE STUDY NOT FOUND
        </p>
        <h1 className="font-display mt-3 text-5xl font-black text-[#EAE4D5]">
          Project Not Found
        </h1>
        <Link
          to="/projects"
          className="font-mono-code mt-6 inline-flex items-center gap-2 bg-[#E8470A] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

  return (
    <>
      <PageMeta title={project.title} description={project.summary} />

      <article className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <Link
            to="/projects"
            className="font-mono-code inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#EAE4D5]/70 uppercase transition hover:text-[#E8470A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Archive
          </Link>

          <span className="font-mono-code text-[11px] tracking-[0.22em] text-[#EAE4D5]/55 uppercase">
            {project.shortTitle} / CASE STUDY
          </span>
        </div>

        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mt-10"
        >
          <div className="flex flex-wrap items-center gap-3 font-mono-code text-xs tracking-[0.22em] text-[#E8470A] uppercase">
            <span>{project.order}</span>
            <span>{"//"}</span>
            <span>{project.badge}</span>
            <span>•</span>
            <span>{project.period}</span>
          </div>

          <h1 className="font-display mt-3 text-4xl font-black text-[#EAE4D5] sm:text-6xl lg:text-7xl">
            {project.title}
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#EAE4D5]/75 sm:text-lg">
            {project.summary}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex items-center gap-2 bg-[#E8470A] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#ff5719]"
              >
                <ExternalLink className="h-4 w-4" />
                Live Site
              </a>
            ) : (
              <span className="font-mono-code border border-white/15 bg-white/[0.02] px-4 py-3 text-xs tracking-[0.14em] text-[#EAE4D5]/55 uppercase">
                Live Deployment Link Coming Soon
              </span>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex items-center gap-2 border border-white/20 bg-white/[0.03] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-[#EAE4D5] uppercase transition hover:border-white/50"
              >
                <Github className="h-4 w-4" />
                GitHub Repo
              </a>
            )}
          </div>
        </motion.header>

        {/* Scroll-Parallax Preview Frame */}
        <div
          ref={previewRef}
          className="mt-10 aspect-[16/9] overflow-hidden border border-white/10 bg-[#111]"
        >
          {project.image ? (
            <motion.img
              style={{ y: imageY, scale: 1.06 }}
              src={project.image}
              alt={project.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <ProjectPlaceholder
              title={project.title}
              order={project.order}
              badge={project.badge}
            />
          )}
        </div>

        {/* Spec Table */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mt-12 grid grid-cols-1 divide-y divide-white/10 border-y border-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
        >
          {[
            { label: "Role", value: project.specs.role },
            { label: "Stack", value: project.specs.stack },
            { label: "Architecture", value: project.specs.architecture },
            { label: "Year", value: project.specs.year },
          ].map((row) => (
            <div key={row.label} className="p-5">
              <p className="font-mono-code text-[10px] tracking-[0.22em] text-[#E8470A] uppercase">
                {row.label}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]">
                {row.value}
              </p>
            </div>
          ))}
        </motion.section>

        {/* Challenge & Engineering Approach */}
        <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="border border-white/10 bg-white/[0.02] p-6 sm:p-8"
          >
            <p className="font-mono-code text-[11px] tracking-[0.22em] text-[#E8470A] uppercase">
              01 {"//"} THE CHALLENGE
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
              {project.problem}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="border border-white/10 bg-white/[0.02] p-6 sm:p-8"
          >
            <p className="font-mono-code text-[11px] tracking-[0.22em] text-emerald-400 uppercase">
              02 {"//"} SYSTEM DESIGN & SOLUTION
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
              {project.solution}
            </p>
          </motion.div>
        </section>

        {/* Features Breakdown */}
        <section className="mt-16">
          <p className="font-mono-code text-[11px] tracking-[0.24em] text-[#E8470A] uppercase">
            FEATURES & IMPLEMENTATION
          </p>
          <h2 className="font-display mt-2 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
            WHAT WAS ENGINEERED
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
            {project.features.map((feat, idx) => (
              <motion.div
                key={feat.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="border border-white/10 bg-white/[0.02] p-6 transition hover:border-[#E8470A]/45"
              >
                <span className="font-mono-code text-xs text-[#E8470A]">
                  {feat.num}
                </span>
                <h3 className="font-display mt-2 text-2xl font-bold text-[#EAE4D5]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]/70">
                  {feat.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Key Learnings */}
        <section className="mt-16">
          <p className="font-mono-code text-[11px] tracking-[0.24em] text-[#E8470A] uppercase">
            RETROSPECTIVE
          </p>
          <h2 className="font-display mt-2 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
            KEY ENGINEERING LEARNINGS
          </h2>

          <div className="mt-7 divide-y divide-white/10 border-y border-white/10">
            {project.learnings.map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-12 sm:items-baseline"
              >
                <span className="font-mono-code text-xs text-[#E8470A] sm:col-span-1">
                  {item.num}
                </span>
                <h3 className="font-display text-xl font-bold text-[#EAE4D5] sm:col-span-4">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#EAE4D5]/70 sm:col-span-7">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Next Project Transition */}
        {PROJECTS.length > 1 && (
          <section className="mt-20 border-t border-white/10 pt-10">
            <Link
              to={`/projects/${nextProject.slug}`}
              className="group flex flex-col justify-between gap-4 border border-white/10 bg-white/[0.02] p-6 transition hover:border-[#E8470A] sm:flex-row sm:items-center sm:p-8"
            >
              <div>
                <p className="font-mono-code text-[11px] tracking-[0.22em] text-[#E8470A] uppercase">
                  NEXT PROJECT {"//"} {nextProject.order}
                </p>
                <h3 className="font-display mt-1 text-3xl font-black text-[#EAE4D5] transition group-hover:text-white sm:text-4xl">
                  {nextProject.title}
                </h3>
              </div>

              <span className="font-mono-code inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#EAE4D5] uppercase transition group-hover:translate-x-1 group-hover:text-[#E8470A]">
                View Case Study
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </section>
        )}
      </article>
    </>
  );
}
