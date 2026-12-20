import { useCallback, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Github,
  ExternalLink,
  Search,
  LayoutGrid,
  Layers,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import {
  ScrollParallaxImage,
  ScrollReveal,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import ProjectPlaceholder from "../components/ui/ProjectPlaceholder";
import { PROJECT_CATEGORIES } from "../data/projects";
import { useProjects } from "../hooks/usePortfolioData";
import { useModalLock } from "../hooks/useModalLock";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { getSafeHref } from "../utils/safeUrl";

export default function Projects() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState({});
  const quickViewRef = useRef(null);
  const projects = useProjects();

  const category = searchParams.get("category") || "All";
  const query = searchParams.get("q") || "";
  const viewMode =
    searchParams.get("view") === "spotlight" ? "spotlight" : "grid";

  const updateFilterParam = useCallback(
    (key, value, defaultValue = "") => {
      const next = new URLSearchParams(searchParams);
      if (!value || value === defaultValue) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const markBroken = useCallback((id) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const activeProjectId = searchParams.get("project");
  const activeProject = useMemo(
    () =>
      projects.find(
        (p) => p.slug === activeProjectId || p.id === activeProjectId
      ) || null,
    [activeProjectId, projects]
  );

  useModalLock(Boolean(activeProject));

  const categories = useMemo(() => {
    const set = new Set(PROJECT_CATEGORIES);
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
      (p.tags || []).forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [projects]);

  const openQuickModal = (project) => {
    const next = new URLSearchParams(searchParams);
    next.set("project", project.slug || project.id);
    setSearchParams(next);
  };

  const closeQuickModal = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete("project");
    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  useDialogFocus(Boolean(activeProject), quickViewRef, closeQuickModal);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const tags = p.tags || [];
      const tech = p.tech || [];
      const matchesCat =
        category === "All" ||
        p.category === category ||
        tags.includes(category);
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        tech.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [category, query, projects]);

  const currentSpotlight =
    filtered[spotlightIndex % Math.max(filtered.length, 1)];

  return (
    <>
      <PageMeta
        title="MERN Stack & React Projects"
        description="Full-stack MERN, React.js, Redux Toolkit, and JWT RBAC projects built by Naresh Sanjeev including Inventory & Order Management System and E-Tech E-Learning Platform."
        path="/projects"
        keywords="Naresh Sanjeev Projects, Inventory & Order Management System, E-Tech E-Learning Platform, MERN Stack Projects, React Portfolio Projects"
        schema={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Featured Projects by Naresh Sanjeev",
          url: `${SITE_URL}/projects`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map((p, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: p.title,
              url: `${SITE_URL}/projects/${p.slug}`,
            })),
          },
        }}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <EditorialPageHeader
          eyebrow={`STUDIO ARCHIVE // ${projects.length} SHIPPED`}
          title="FEATURED"
          accentWord="PROJECTS"
          subtitle="Complete engineering archive — explore live deployments, architectures, and case studies."
          watermark={String(projects.length).padStart(2, "0")}
          rightSlot={
            <div className="inline-flex w-fit border border-white/15 bg-white/[0.02] p-1">
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                onClick={() => updateFilterParam("view", "grid", "grid")}
                className={`font-mono-code inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition ${
                  viewMode === "grid"
                    ? "bg-[#c83a06] text-white"
                    : "text-[#EAE4D5]/70 hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "spotlight"}
                onClick={() => updateFilterParam("view", "spotlight", "grid")}
                className={`font-mono-code inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition ${
                  viewMode === "spotlight"
                    ? "bg-[#c83a06] text-white"
                    : "text-[#EAE4D5]/70 hover:text-white"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Spotlight
              </button>
            </div>
          }
        />

        {/* Filters & Search */}
        <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => {
                  updateFilterParam("category", cat, "All");
                  setSpotlightIndex(0);
                }}
                className={`font-mono-code border px-3.5 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition ${
                  category === cat
                    ? "border-[#E8470A] bg-[#E8470A]/15 text-[#EAE4D5]"
                    : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/70 hover:border-white/30 hover:text-[#EAE4D5]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#E8470A]" />
            <input
              type="search"
              aria-label="Filter projects by tech or name"
              value={query}
              onChange={(e) => {
                updateFilterParam("q", e.target.value, "");
                setSpotlightIndex(0);
              }}
              placeholder="Filter by tech or project name..."
              className="w-full border border-white/15 bg-white/[0.02] py-2 pr-3 pl-9 text-sm text-[#EAE4D5] placeholder-[#EAE4D5]/40 outline-none transition focus:border-[#E8470A]"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="studio-panel mt-10 p-10 text-center">
            <p className="text-base font-medium text-[#EAE4D5]/80">
              {query.trim()
                ? `No projects matched “${query.trim()}”.`
                : `No projects found in “${category}”.`}
            </p>
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete("category");
                next.delete("q");
                setSearchParams(next, { replace: true });
                setSpotlightIndex(0);
              }}
              className="font-mono-code mt-4 bg-[#c83a06] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#a83004]"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filtered.map((project, idx) => (
              <ScrollReveal
                key={project.id}
                delay={(idx % 2) * 0.06}
                className="flex w-full"
              >
                <SpotlightCard className="studio-panel group flex w-full flex-col transition hover:border-[#E8470A]/50">
                  <article className="flex h-full w-full flex-col">
                    <Link
                      to={`/projects/${project.slug}`}
                      className="relative block aspect-[16/10] overflow-hidden bg-[#111]"
                    >
                      {project.image &&
                      getSafeHref(project.image) &&
                      !brokenImages[project.id] ? (
                        <ScrollParallaxImage
                          src={getSafeHref(project.image)}
                          alt={`${project.title} — ${project.badge} (${project.tech.slice(0, 3).join(", ")}) by Naresh Sanjeev`}
                          onError={() => markBroken(project.id)}
                        />
                      ) : (
                        <ProjectPlaceholder
                          title={project.shortTitle}
                          order={project.order}
                          badge={project.badge}
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between font-mono-code text-[11px] uppercase">
                        <span className="border border-[#E8470A]/40 bg-black/80 px-2.5 py-1 text-[#E8470A]">
                          {project.order} {"//"} {project.badge}
                        </span>
                        <span className="text-[#EAE4D5]/75">
                          {project.period}
                        </span>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-6">
                      <h2 className="font-display text-3xl font-bold text-[#EAE4D5]">
                        {project.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]/65">
                        {project.summary}
                      </p>

                      <ul className="mt-4 space-y-1.5">
                        {(project.highlights || []).slice(0, 2).map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-xs text-[#EAE4D5]/80"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E8470A]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(project.tech || []).map((t) => (
                          <span
                            key={t}
                            className="font-mono-code border border-white/10 bg-white/[0.02] px-2 py-0.5 text-[10px] text-[#EAE4D5]/75 uppercase"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/projects/${project.slug}`}
                            className="font-mono-code inline-flex items-center gap-1.5 bg-[#EAE4D5] px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#0a0a0a] uppercase transition hover:bg-[#c83a06] hover:text-white"
                          >
                            Case Study
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openQuickModal(project)}
                            className="font-mono-code border border-white/15 px-3 py-1.5 text-[11px] tracking-wider text-[#EAE4D5]/75 uppercase transition hover:border-[#E8470A] hover:text-white"
                          >
                            Quick View
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          {getSafeHref(project.repoUrl) && (
                            <a
                              href={getSafeHref(project.repoUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono-code inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[11px] text-[#EAE4D5]/80 uppercase transition hover:border-white/40"
                            >
                              <Github className="h-3.5 w-3.5" />
                              Code
                            </a>
                          )}
                          {getSafeHref(project.liveUrl) ? (
                            <a
                              href={getSafeHref(project.liveUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono-code inline-flex items-center gap-1.5 bg-[#c83a06] px-3 py-1.5 text-[11px] font-semibold text-white uppercase transition hover:bg-[#a83004]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Live
                            </a>
                          ) : (
                            <span className="font-mono-code border border-white/15 px-2.5 py-1 text-[10px] text-[#EAE4D5]/65 uppercase">
                              URLs Pending
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </SpotlightCard>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          /* Spotlight View */
          <div className="mt-8">
            <AnimatePresence mode="wait">
              {currentSpotlight && (
                <motion.div
                  key={currentSpotlight.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.35 }}
                  className="studio-panel grid grid-cols-1 overflow-hidden lg:grid-cols-12"
                >
                  <div className="relative aspect-[16/10] bg-[#111] lg:col-span-6 lg:aspect-auto">
                    {currentSpotlight.image &&
                    getSafeHref(currentSpotlight.image) &&
                    !brokenImages[currentSpotlight.id] ? (
                      <img
                        src={getSafeHref(currentSpotlight.image)}
                        alt={currentSpotlight.title}
                        onError={() => markBroken(currentSpotlight.id)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProjectPlaceholder
                        title={currentSpotlight.shortTitle}
                        order={currentSpotlight.order}
                        badge={currentSpotlight.badge}
                      />
                    )}
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                    <div>
                      <span className="font-mono-code border border-[#E8470A]/40 bg-[#E8470A]/10 px-3 py-1 text-[11px] font-semibold text-[#E8470A] uppercase">
                        {currentSpotlight.order} {"//"} {currentSpotlight.badge}
                      </span>
                      <h2 className="font-display mt-3 text-3xl font-black text-[#EAE4D5] sm:text-4xl">
                        {currentSpotlight.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]/75">
                        {currentSpotlight.solution}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {currentSpotlight.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-xs text-[#EAE4D5]/80 sm:text-sm"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8470A]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex(
                              (i) => (i - 1 + filtered.length) % filtered.length
                            )
                          }
                          aria-label="Previous project"
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] transition hover:border-[#E8470A]"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="font-mono-code text-xs text-[#EAE4D5]/60">
                          {(spotlightIndex % filtered.length) + 1} /{" "}
                          {filtered.length}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex((i) => (i + 1) % filtered.length)
                          }
                          aria-label="Next project"
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] transition hover:border-[#E8470A]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/projects/${currentSpotlight.slug}`}
                          className="font-mono-code bg-[#EAE4D5] px-3.5 py-2 text-xs font-semibold text-[#0a0a0a] uppercase hover:bg-[#c83a06] hover:text-white"
                        >
                          Case Study →
                        </Link>
                        {getSafeHref(currentSpotlight.repoUrl) && (
                          <a
                            href={getSafeHref(currentSpotlight.repoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono-code inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs text-[#EAE4D5]/80 uppercase hover:border-white/40"
                          >
                            <Github className="h-3.5 w-3.5" />
                            Code
                          </a>
                        )}
                        {getSafeHref(currentSpotlight.liveUrl) && (
                          <a
                            href={getSafeHref(currentSpotlight.liveUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono-code inline-flex items-center gap-1.5 bg-[#c83a06] px-3.5 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Live
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeQuickModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              ref={quickViewRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-study-title"
              tabIndex={-1}
              data-lenis-prevent
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-white/15 bg-[#101010] p-6 shadow-2xl outline-none sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono-code border border-[#E8470A]/40 bg-[#E8470A]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E8470A] uppercase">
                    {activeProject.order} {"//"} {activeProject.badge} •{" "}
                    {activeProject.period}
                  </span>
                  <h2
                    id="case-study-title"
                    className="font-display mt-2 text-3xl font-black text-[#EAE4D5]"
                  >
                    {activeProject.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeQuickModal}
                  aria-label="Close case study"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] hover:border-[#E8470A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 aspect-[16/9] overflow-hidden border border-white/10 bg-[#0a0a0a]">
                {activeProject.image &&
                getSafeHref(activeProject.image) &&
                !brokenImages[activeProject.id] ? (
                  <img
                    src={getSafeHref(activeProject.image)}
                    alt={activeProject.title}
                    onError={() => markBroken(activeProject.id)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ProjectPlaceholder
                    title={activeProject.title}
                    order={activeProject.order}
                    badge={activeProject.badge}
                  />
                )}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="border border-white/10 bg-white/[0.02] p-4">
                  <h3 className="font-mono-code text-[10px] font-semibold tracking-widest text-[#E8470A] uppercase">
                    Challenge
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#EAE4D5]/75">
                    {activeProject.problem}
                  </p>
                </div>

                <div className="border border-white/10 bg-white/[0.02] p-4">
                  <h3 className="font-mono-code text-[10px] font-semibold tracking-widest text-emerald-400 uppercase">
                    Solution & Architecture
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#EAE4D5]/75">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-white/10 pt-5">
                <Link
                  to={`/projects/${activeProject.slug}`}
                  className="font-mono-code inline-flex items-center gap-2 bg-[#EAE4D5] px-4 py-2 text-xs font-semibold text-[#0a0a0a] uppercase hover:bg-[#c83a06] hover:text-white"
                >
                  Open Full Case Study
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="flex flex-wrap gap-2">
                  {getSafeHref(activeProject.repoUrl) && (
                    <a
                      href={getSafeHref(activeProject.repoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-code inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-xs text-[#EAE4D5] uppercase"
                    >
                      <Github className="h-4 w-4" />
                      Code
                    </a>
                  )}
                  {getSafeHref(activeProject.liveUrl) && (
                    <a
                      href={getSafeHref(activeProject.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
