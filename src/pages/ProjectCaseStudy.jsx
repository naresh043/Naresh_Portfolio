import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Github,
  Images,
  X,
} from "lucide-react";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import {
  ScrollReveal,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import ProjectPlaceholder from "../components/ui/ProjectPlaceholder";
import {
  useAnalyticsCounts,
  useProjectBySlug,
} from "../hooks/usePortfolioData";
import { useModalLock } from "../hooks/useModalLock";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { getSafeHref } from "../utils/safeUrl";
import { trackSessionHit } from "../utils/analytics";

export default function ProjectCaseStudy() {
  const { slug } = useParams();
  const articleRef = useRef(null);
  const previewRef = useRef(null);
  const lightboxRef = useRef(null);
  const { project, nextProject } = useProjectBySlug(slug);
  const analyticsCounts = useAnalyticsCounts();
  const [galleryIndex, setGalleryIndex] = useState(null);
  const [coverBroken, setCoverBroken] = useState(false);
  const [brokenGalleryUrls, setBrokenGalleryUrls] = useState({});

  const gallery = useMemo(
    () => (Array.isArray(project?.gallery) ? project.gallery : []),
    [project]
  );

  const closeGallery = useCallback(() => setGalleryIndex(null), []);
  useModalLock(galleryIndex !== null);
  useDialogFocus(galleryIndex !== null, lightboxRef, closeGallery);

  useEffect(() => {
    if (project?.slug) {
      trackSessionHit("project", project.slug);
    }
  }, [project?.slug]);

  useEffect(() => {
    if (galleryIndex === null || gallery.length === 0) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        setGalleryIndex((i) => (i + 1) % gallery.length);
      }
      if (e.key === "ArrowLeft") {
        setGalleryIndex((i) => (i - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galleryIndex, gallery.length]);

  const { scrollYProgress: previewScroll } = useScroll({
    target: previewRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(previewScroll, [0, 1], [-28, 28]);

  const { scrollYProgress: articleScroll } = useScroll({
    target: articleRef,
    offset: ["start start", "end end"],
  });
  const articleBar = useSpring(articleScroll, { stiffness: 160, damping: 24 });

  const projectSchema = useMemo(() => {
    if (!project) return null;
    const canonical = `${SITE_URL}/projects/${project.slug}`;
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "SoftwareApplication",
          name: project.title,
          description: project.summary,
          url: canonical,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Web",
          keywords: (project.tech || []).join(", "),
          author: {
            "@type": "Person",
            name: "Naresh Sanjeev",
            alternateName: "Sanjeevappa Gari Naresh",
            url: SITE_URL,
          },
          ...(getSafeHref(project.liveUrl)
            ? { sameAs: getSafeHref(project.liveUrl) }
            : {}),
        },
        ...(getSafeHref(project.repoUrl)
          ? [
              {
                "@type": "SoftwareSourceCode",
                name: project.title,
                description: project.summary,
                codeRepository: getSafeHref(project.repoUrl),
                programmingLanguage: project.tech || [],
                author: {
                  "@type": "Person",
                  name: "Naresh Sanjeev",
                  url: SITE_URL,
                },
              },
            ]
          : []),
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Projects",
              item: `${SITE_URL}/projects`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: project.title,
              item: canonical,
            },
          ],
        },
      ],
    };
  }, [project]);

  if (!project) {
    return (
      <>
        <PageMeta
          title="Project Not Found"
          path={`/projects/${slug || ""}`}
          noindex
        />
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
      </>
    );
  }

  return (
    <>
      <PageMeta
        title={`${project.title} — ${project.badge} Case Study`}
        description={`${project.summary} Built by Naresh Sanjeev using ${project.tech.join(", ")} (${project.specs.architecture}).`}
        path={`/projects/${project.slug}`}
        image={project.image}
        type="article"
        keywords={`${project.title}, ${project.tech.join(", ")}, Naresh Sanjeev, MERN Stack Project`}
        schema={projectSchema}
      />

      <article
        ref={articleRef}
        className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-14"
      >
        <div className="sticky top-[var(--header-h,var(--nav-height))] z-20 -mx-4 mb-2 border-b border-white/10 bg-[#0a0a0a]/92 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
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
          <div className="mt-2.5 h-[2px] w-full overflow-hidden bg-white/10">
            <motion.div
              style={{ scaleX: articleBar, transformOrigin: "0% 50%" }}
              className="h-full w-full bg-[#E8470A]"
            />
          </div>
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
            {(analyticsCounts[`project:${project.slug}`] || 0) > 0 && (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-[#EAE4D5]/65">
                  <Eye className="h-3.5 w-3.5 text-[#E8470A]" />
                  {analyticsCounts[`project:${project.slug}`]} views
                </span>
              </>
            )}
          </div>

          <h1 className="font-display mt-3 text-4xl font-black text-[#EAE4D5] sm:text-6xl lg:text-7xl">
            {project.title}
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#EAE4D5]/75 sm:text-lg">
            {project.summary}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {getSafeHref(project.liveUrl) ? (
              <a
                href={getSafeHref(project.liveUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#a83004]"
              >
                <ExternalLink className="h-4 w-4" />
                Live Site
              </a>
            ) : (
              <span className="font-mono-code border border-white/15 bg-white/[0.02] px-4 py-3 text-xs tracking-[0.14em] text-[#EAE4D5]/55 uppercase">
                Live Deployment Link Coming Soon
              </span>
            )}

            {getSafeHref(project.repoUrl) && (
              <a
                href={getSafeHref(project.repoUrl)}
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
          {project.image && getSafeHref(project.image) && !coverBroken ? (
            <motion.img
              style={{ y: imageY, scale: 1.08 }}
              src={getSafeHref(project.image)}
              alt={`${project.title} — ${project.badge} built with ${project.tech.slice(0, 4).join(", ")} by Naresh Sanjeev`}
              onError={() => setCoverBroken(true)}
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
        <ScrollReveal>
          <section className="mt-12 grid grid-cols-1 divide-y divide-white/10 border-y border-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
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
          </section>
        </ScrollReveal>

        {/* Challenge & Engineering Approach */}
        {(project.problem || project.solution) && (
          <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {project.problem && (
              <ScrollReveal>
                <SpotlightCard className="h-full border border-white/10 bg-white/[0.02] p-6 sm:p-8">
                  <p className="font-mono-code text-[11px] tracking-[0.22em] text-[#E8470A] uppercase">
                    01 {"//"} THE CHALLENGE
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
                    {project.problem}
                  </p>
                </SpotlightCard>
              </ScrollReveal>
            )}

            {project.solution && (
              <ScrollReveal delay={0.05}>
                <SpotlightCard
                  accent="#10B981"
                  className="h-full border border-white/10 bg-white/[0.02] p-6 sm:p-8"
                >
                  <p className="font-mono-code text-[11px] tracking-[0.22em] text-emerald-400 uppercase">
                    02 {"//"} SYSTEM DESIGN & SOLUTION
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
                    {project.solution}
                  </p>
                </SpotlightCard>
              </ScrollReveal>
            )}
          </section>
        )}

        {/* Features Breakdown */}
        {Array.isArray(project.features) && project.features.length > 0 && (
          <section className="mt-16">
            <p className="font-mono-code text-[11px] tracking-[0.24em] text-[#E8470A] uppercase">
              FEATURES &amp; IMPLEMENTATION
            </p>
            <h2 className="font-display mt-2 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
              WHAT WAS ENGINEERED
            </h2>

            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
              {project.features.map((feat, idx) => (
                <ScrollReveal
                  key={feat.num}
                  delay={(idx % 2) * 0.05}
                  className="h-full"
                >
                  <SpotlightCard className="h-full border border-white/10 bg-white/[0.02] p-6 transition hover:border-[#E8470A]/45">
                    <span className="font-mono-code text-xs text-[#E8470A]">
                      {feat.num}
                    </span>
                    <h3 className="font-display mt-2 text-2xl font-bold text-[#EAE4D5]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]/70">
                      {feat.detail}
                    </p>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Multi-Image Project Gallery */}
        {gallery.length > 0 && (
          <section className="mt-16">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono-code text-[11px] tracking-[0.24em] text-[#E8470A] uppercase">
                  SCREENSHOT GALLERY // {gallery.length} VIEWS
                </p>
                <h2 className="font-display mt-2 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
                  INTERFACE WALKTHROUGH
                </h2>
              </div>
              <Images className="hidden h-7 w-7 text-[#E8470A]/70 sm:block" />
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item, idx) => (
                <ScrollReveal
                  key={`${item.url}-${idx}`}
                  delay={(idx % 3) * 0.05}
                >
                  <button
                    type="button"
                    onClick={() => setGalleryIndex(idx)}
                    className="group block w-full overflow-hidden border border-white/10 bg-[#111] text-left transition hover:border-[#E8470A]/60"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-black">
                      {brokenGalleryUrls[item.url] ? (
                        <ProjectPlaceholder
                          title={item.caption || project.shortTitle}
                          order={String(idx + 1).padStart(2, "0")}
                          badge="Image Unavailable"
                        />
                      ) : (
                        <img
                          src={getSafeHref(item.url)}
                          alt={
                            item.caption ||
                            `${project.title} screenshot ${idx + 1}`
                          }
                          loading="lazy"
                          onError={() =>
                            setBrokenGalleryUrls((prev) => ({
                              ...prev,
                              [item.url]: true,
                            }))
                          }
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                    {item.caption && (
                      <p className="font-mono-code border-t border-white/10 px-3 py-2 text-[11px] text-[#EAE4D5]/75">
                        {item.caption}
                      </p>
                    )}
                  </button>
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Key Learnings */}
        {Array.isArray(project.learnings) && project.learnings.length > 0 && (
          <section className="mt-16">
            <p className="font-mono-code text-[11px] tracking-[0.24em] text-[#E8470A] uppercase">
              RETROSPECTIVE
            </p>
            <h2 className="font-display mt-2 text-3xl font-black text-[#EAE4D5] sm:text-5xl">
              KEY ENGINEERING LEARNINGS
            </h2>

            <div className="mt-7 divide-y divide-white/10 border-y border-white/10">
              {project.learnings.map((item, idx) => (
                <ScrollReveal
                  key={item.num}
                  delay={idx * 0.04}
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
                </ScrollReveal>
              ))}
            </div>
          </section>
        )}

        {/* Next Project Transition */}
        {nextProject && (
          <section className="mt-20 border-t border-white/10 pt-10">
            <SpotlightCard className="border border-white/10 bg-white/[0.02] transition hover:border-[#E8470A]">
              <Link
                to={`/projects/${nextProject.slug}`}
                className="group flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8"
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
            </SpotlightCard>
          </section>
        )}
      </article>

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {galleryIndex !== null && gallery[galleryIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGalleryIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <motion.div
              ref={lightboxRef}
              role="dialog"
              aria-modal="true"
              aria-label="Project screenshot gallery"
              tabIndex={-1}
              data-lenis-prevent
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-y-auto border border-white/15 bg-[#101010] p-4 outline-none sm:p-6"
            >
              <div className="flex items-center justify-between gap-4 pb-3">
                <p className="font-mono-code text-xs text-[#E8470A] uppercase">
                  {project.shortTitle} {"//"} Screenshot {galleryIndex + 1} of{" "}
                  {gallery.length}
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryIndex(null)}
                  aria-label="Close gallery"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] hover:border-[#E8470A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 items-center justify-center bg-black p-2">
                {brokenGalleryUrls[gallery[galleryIndex].url] ||
                !getSafeHref(gallery[galleryIndex].url) ? (
                  <div className="flex h-64 w-full items-center justify-center border border-white/10 bg-white/[0.02] px-4 text-center font-mono-code text-xs text-[#EAE4D5]/65">
                    Screenshot preview unavailable
                  </div>
                ) : (
                  <img
                    src={getSafeHref(gallery[galleryIndex].url)}
                    alt={
                      gallery[galleryIndex].caption ||
                      `${project.title} screenshot`
                    }
                    onError={() =>
                      setBrokenGalleryUrls((prev) => ({
                        ...prev,
                        [gallery[galleryIndex].url]: true,
                      }))
                    }
                    className="max-h-[70vh] w-auto object-contain"
                  />
                )}
              </div>

              {gallery[galleryIndex].caption && (
                <p className="mt-3 text-center text-sm text-[#EAE4D5]/80">
                  {gallery[galleryIndex].caption}
                </p>
              )}

              {gallery.length > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryIndex(
                        (i) => (i - 1 + gallery.length) % gallery.length
                      )
                    }
                    className="font-mono-code inline-flex min-h-[44px] items-center gap-1 border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs text-[#EAE4D5] uppercase hover:border-[#E8470A]"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryIndex((i) => (i + 1) % gallery.length)
                    }
                    className="font-mono-code inline-flex min-h-[44px] items-center gap-1 border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs text-[#EAE4D5] uppercase hover:border-[#E8470A]"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
