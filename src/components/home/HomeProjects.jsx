import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Github } from "lucide-react";
import { ScrollReveal } from "../motion/ScrollEffects";
import ProjectPlaceholder from "../ui/ProjectPlaceholder";
import { setFocusedProjectIndex } from "../scene/ScrollStore";
import { getSafeHref } from "../../utils/safeUrl";

export default function HomeProjects({
  featuredProjects = [],
  publishedCount = 0,
  isFallbackFeatured = false,
  isWebGLActive = false,
}) {
  const [brokenImages, setBrokenImages] = useState({});
  const markBroken = useCallback((id) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  return (
    <section
      id="stop-projects"
      className="relative px-4 py-20 sm:px-8 lg:py-28"
    >
      {/* Directional contrast veil keeping 3D plinth arc visible on right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/60 via-[#0a0a0a]/35 to-[#0a0a0a]/60 lg:bg-gradient-to-r lg:from-[#0a0a0a]/88 lg:via-[#0a0a0a]/42 lg:to-[#0a0a0a]/10"
      />

      <div className="relative z-10 mx-auto max-w-7xl xl:pr-12">
        <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-code text-[11px] tracking-[0.26em] text-[#E8470A] uppercase">
              01 / PROJECT EXHIBITION •{" "}
              {isFallbackFeatured ? "LATEST" : "FEATURED"} (
              {featuredProjects.length} OF {publishedCount})
            </p>
            <h2 className="font-display mt-2 text-4xl font-black text-[#EAE4D5] sm:text-5xl lg:text-6xl">
              THINGS I SHIPPED, NOT JUST BUILT.
            </h2>
          </div>

          <Link
            to="/projects"
            className="font-mono-code inline-flex min-h-[44px] w-fit items-center gap-2 border border-white/25 bg-[#0a0a0a]/92 px-4 py-2 text-xs tracking-[0.16em] text-[#EAE4D5] uppercase shadow-lg transition hover:border-[#E8470A] hover:text-[#E8470A]"
          >
            All {publishedCount} Projects
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Exhibition List */}
          <div className="space-y-4 lg:col-span-6">
            {featuredProjects.map((project, idx) => (
              <ScrollReveal key={project.id} delay={idx * 0.04}>
                <article
                  onMouseEnter={() => setFocusedProjectIndex(idx)}
                  onMouseLeave={() => setFocusedProjectIndex(-1)}
                  onFocusCapture={() => setFocusedProjectIndex(idx)}
                  className="group border border-white/12 bg-[#0b0b0d]/82 p-5 transition hover:border-[#E8470A]/75 sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2.5 font-mono-code text-[10px] tracking-[0.2em] text-[#EAE4D5]/65 uppercase">
                    <span className="text-[#E8470A]">{project.order}</span>
                    <span>{"//"}</span>
                    <span>{project.badge}</span>
                    <span>•</span>
                    <span>{project.period}</span>
                  </div>

                  <h3 className="font-display mt-2 text-2xl font-black text-[#EAE4D5] transition group-hover:text-white sm:text-4xl">
                    {project.title}
                  </h3>

                  {/* Show crisp WebP preview inline on mobile or static mode */}
                  <Link
                    to={`/projects/${project.slug}`}
                    className={`mt-4 block aspect-[16/9] overflow-hidden border border-white/10 bg-[#111] ${
                      isWebGLActive ? "lg:hidden" : ""
                    }`}
                  >
                    {project.image &&
                    getSafeHref(project.image) &&
                    !brokenImages[project.id] ? (
                      <img
                        src={getSafeHref(project.image)}
                        alt={project.title}
                        loading="lazy"
                        decoding="async"
                        onError={() => markBroken(project.id)}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <ProjectPlaceholder
                        title={project.shortTitle}
                        order={project.order}
                        badge={project.badge}
                      />
                    )}
                  </Link>

                  <p className="mt-3 text-sm leading-relaxed text-[#EAE4D5]/75">
                    {project.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(project.tech || []).slice(0, 6).map((t) => (
                      <span
                        key={t}
                        className="font-mono-code border border-white/12 bg-black/50 px-2 py-0.5 text-[10px] tracking-wider text-[#EAE4D5]/80 uppercase"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/projects/${project.slug}`}
                      className="font-mono-code inline-flex min-h-[40px] items-center gap-2 bg-[#EAE4D5] px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-[#0a0a0a] uppercase transition hover:bg-[#c83a06] hover:text-white"
                    >
                      View Case Study
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    {getSafeHref(project.liveUrl) && (
                      <a
                        href={getSafeHref(project.liveUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-code inline-flex min-h-[40px] items-center gap-1.5 border border-white/20 px-3 py-2 text-[11px] tracking-[0.14em] text-[#EAE4D5]/85 uppercase transition hover:border-[#E8470A] hover:text-white"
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
                        className="font-mono-code inline-flex min-h-[40px] items-center gap-1.5 border border-white/20 px-3 py-2 text-[11px] tracking-[0.14em] text-[#EAE4D5]/85 uppercase transition hover:border-white/45 hover:text-white"
                      >
                        <Github className="h-3.5 w-3.5" />
                        Code
                      </a>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          {/* Open Spatial Exhibition Window on Desktop WebGL */}
          <div className="hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-end">
            {isWebGLActive && (
              <div className="ml-auto max-w-xs border border-white/10 bg-[#0a0a0a]/65 px-4 py-3 text-right font-mono-code text-[10px] tracking-[0.18em] text-[#EAE4D5]/70 uppercase">
                HOVER OR FOCUS A PROJECT TO INSPECT ITS PLINTH
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
