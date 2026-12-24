import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import PageMeta from "../components/layout/PageMeta";
import HomeHero from "../components/home/HomeHero";
import HomeProjects from "../components/home/HomeProjects";
import HomeArchitecture from "../components/home/HomeArchitecture";
import HomeEcosystem from "../components/home/HomeEcosystem";
import HomeJourney from "../components/home/HomeJourney";
import HomeActivity from "../components/home/HomeActivity";
import HomeContact from "../components/home/HomeContact";
import SceneErrorBoundary from "../components/scene/SceneErrorBoundary";
import StaticStageFallback from "../components/scene/StaticStageFallback";
import SceneHUD from "../components/scene/SceneHUD";
import { getSceneCapabilities } from "../components/scene/SceneCapabilities";
import {
  measureSectionStops,
  resetScrollStoreForRoute,
} from "../components/scene/ScrollStore";
import { STOP_IDS } from "../components/scene/sceneConstants";
import { useLenis } from "../context/LenisContext";
import {
  useAboutData,
  useProjects,
  useSkillsData,
} from "../hooks/usePortfolioData";
import {
  useGitHubContributionsQuery,
  useGitHubProfileQuery,
  useGitHubRepositoriesQuery,
  useLinkedInUpdatesQuery,
} from "../hooks/useDeveloperActivity";
import { isApiConfigured } from "../services/api";

const PortfolioCanvas = lazy(
  () => import("../components/scene/PortfolioCanvas")
);

export default function Home() {
  const { scrollTo } = useLenis();
  const { profile, experience, education } = useAboutData();
  const projects = useProjects();
  const { skills } = useSkillsData();
  const apiConfigured = isApiConfigured();

  // Lightweight cached activity queries (gracefully disabled when API unconfigured)
  const ghProfileQuery = useGitHubProfileQuery();
  const ghReposQuery = useGitHubRepositoriesQuery({ languages: false });
  const ghContribQuery = useGitHubContributionsQuery("last12m");
  const linkedInQuery = useLinkedInUpdatesQuery("All");

  const [capabilities, setCapabilities] = useState(() => getSceneCapabilities());
  const [mountCanvas, setMountCanvas] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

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

  // Defer WebGL initialization slightly past first HTML paint so LCP stays instant
  useEffect(() => {
    resetScrollStoreForRoute();

    if (!capabilities.webgl) {
      return undefined;
    }

    let idleId;
    let timerId;
    const activate = () => setMountCanvas(true);

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(activate, { timeout: 350 });
    } else {
      timerId = window.setTimeout(activate, 120);
    }

    return () => {
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) window.clearTimeout(timerId);
      resetScrollStoreForRoute();
    };
  }, [capabilities.webgl]);

  // Re-evaluate reduced-motion changes live
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setCapabilities(getSceneCapabilities());
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  // Measure actual DOM section positions whenever viewport or content changes
  useEffect(() => {
    const measure = () => measureSectionStops(STOP_IDS);
    measure();
    const t1 = window.setTimeout(measure, 250);
    const t2 = window.setTimeout(measure, 900);

    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [featuredProjects.length, skills.length, experience.length, education.length]);

  const isWebGLActive = Boolean(capabilities.webgl);

  return (
    <>
      <PageMeta
        path="/"
        description="I'm Naresh Sanjeev (Sanjeevappa Gari Naresh), a MERN Stack Developer specializing in React.js, Redux Toolkit, Node.js, Express.js, MongoDB, and AWS EC2. Explore my projects, technical skills, certifications, and professional experience."
      />

      {/* Persistent Hybrid 3D Stage (lazy-loaded; non-3D routes pay 0 kB) */}
      {isWebGLActive && mountCanvas ? (
        <SceneErrorBoundary fallback={<StaticStageFallback />}>
          <Suspense fallback={<StaticStageFallback />}>
            <PortfolioCanvas
              capabilities={capabilities}
              profile={profile}
              projects={featuredProjects}
              skills={skills}
              experience={experience}
              education={education}
              contributionsData={ghContribQuery.data}
              onReady={() => setSceneReady(true)}
            />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        <StaticStageFallback />
      )}

      {/* Subtle desktop chapter rail (00..06) */}
      <SceneHUD />

      {/* Semantic, SEO-complete, accessible HTML narrative layered above stage */}
      <div className="relative z-10">
        <HomeHero
          profile={profile}
          publishedCount={publishedProjects.length}
          isWebGLActive={isWebGLActive}
          sceneReady={sceneReady}
          onScrollNext={() => scrollTo("#stop-projects", { offset: -56 })}
        />

        <HomeProjects
          featuredProjects={featuredProjects}
          publishedCount={publishedProjects.length}
          isFallbackFeatured={isFallbackFeatured}
          isWebGLActive={isWebGLActive}
        />

        <HomeArchitecture />

        <HomeEcosystem skills={skills} projects={publishedProjects} />

        <HomeJourney experience={experience} education={education} />

        <HomeActivity
          profileData={ghProfileQuery.data}
          reposData={ghReposQuery.data}
          contributionsData={ghContribQuery.data}
          linkedInCount={(linkedInQuery.data?.updates || []).length}
          apiConfigured={apiConfigured}
        />

        <HomeContact profile={profile} />
      </div>
    </>
  );
}
