import { useQuery } from "@tanstack/react-query";
import { PROFILE } from "../data/profile";
import { EXPERIENCE, EDUCATION } from "../data/experience";
import { PROJECTS } from "../data/projects";
import { CERTIFICATES } from "../data/certificates";
import { ARCHITECTURE_FLOW, SKILL_ORBS } from "../data/skills";
import { DEV_LOG_POSTS } from "../data/posts";
import {
  fetchApiHealth,
  fetchPortfolioSnapshot,
  isApiConfigured,
} from "../services/api";

const BUNDLED_IMAGES_BY_SLUG = Object.fromEntries(
  PROJECTS.map((p) => [p.slug, p.image])
);

export const STATIC_PORTFOLIO_SNAPSHOT = {
  profile: PROFILE,
  projects: PROJECTS,
  certificates: CERTIFICATES,
  skills: SKILL_ORBS,
  architectureFlow: ARCHITECTURE_FLOW,
  experience: EXPERIENCE,
  education: EDUCATION,
  posts: DEV_LOG_POSTS.map((p) => ({
    ...p,
    slug: p.id,
    agreeCount: 0,
    disagreeCount: 0,
  })),
  analyticsCounts: {},
};

function normalizeSocialLinks(rawLinks) {
  const fallbackLinks = STATIC_PORTFOLIO_SNAPSHOT.profile.socialLinks || [];
  if (!Array.isArray(rawLinks) || rawLinks.length === 0) {
    return fallbackLinks;
  }

  const normalized = rawLinks.map((item) => {
    if (
      item?.id === "instagram" &&
      (!item.url ||
        /_mr\.naresh/i.test(item.url) ||
        /_mr\.naresh/i.test(item.handle || ""))
    ) {
      return {
        ...item,
        handle: "@nareshsanjeev07",
        url: "https://www.instagram.com/nareshsanjeev07",
      };
    }
    return item;
  });

  if (!normalized.some((item) => item?.id === "x")) {
    const xFallback = fallbackLinks.find((item) => item.id === "x");
    if (xFallback) normalized.push(xFallback);
  }

  return normalized;
}

function normalizeSnapshot(raw) {
  if (!raw) return STATIC_PORTFOLIO_SNAPSHOT;

  const projects =
    Array.isArray(raw.projects) && raw.projects.length > 0
      ? raw.projects.map((p) => ({
          ...p,
          id: p._id || p.id || p.slug,
          image: p.image || BUNDLED_IMAGES_BY_SLUG[p.slug] || null,
        }))
      : STATIC_PORTFOLIO_SNAPSHOT.projects;

  const certificates =
    Array.isArray(raw.certificates) && raw.certificates.length > 0
      ? raw.certificates.map((c) => ({ ...c, id: c._id || c.id || c.title }))
      : STATIC_PORTFOLIO_SNAPSHOT.certificates;

  const posts =
    Array.isArray(raw.posts) && raw.posts.length > 0
      ? raw.posts.map((p) => ({
          ...p,
          id: p._id || p.id || p.slug,
        }))
      : STATIC_PORTFOLIO_SNAPSHOT.posts;

  const mergedProfile = raw.profile
    ? {
        ...raw.profile,
        socialLinks: normalizeSocialLinks(raw.profile.socialLinks),
      }
    : STATIC_PORTFOLIO_SNAPSHOT.profile;

  return {
    profile: mergedProfile,
    projects,
    certificates,
    skills:
      Array.isArray(raw.skills) && raw.skills.length > 0
        ? raw.skills
        : STATIC_PORTFOLIO_SNAPSHOT.skills,
    architectureFlow:
      Array.isArray(raw.architectureFlow) && raw.architectureFlow.length > 0
        ? raw.architectureFlow
        : STATIC_PORTFOLIO_SNAPSHOT.architectureFlow,
    experience:
      Array.isArray(raw.experience) && raw.experience.length > 0
        ? raw.experience
        : STATIC_PORTFOLIO_SNAPSHOT.experience,
    education:
      Array.isArray(raw.education) && raw.education.length > 0
        ? raw.education
        : STATIC_PORTFOLIO_SNAPSHOT.education,
    posts,
    analyticsCounts:
      raw.analyticsCounts && typeof raw.analyticsCounts === "object"
        ? raw.analyticsCounts
        : {},
  };
}

export function usePortfolioQuery() {
  return useQuery({
    queryKey: ["portfolio-snapshot"],
    queryFn: async () => {
      if (!isApiConfigured()) {
        return STATIC_PORTFOLIO_SNAPSHOT;
      }
      try {
        const data = await fetchPortfolioSnapshot();
        return normalizeSnapshot(data);
      } catch {
        // Graceful fallback so visitors never see broken/empty screens if API is asleep or offline
        return STATIC_PORTFOLIO_SNAPSHOT;
      }
    },
    initialData: STATIC_PORTFOLIO_SNAPSHOT,
    initialDataUpdatedAt: 0,
    refetchOnMount: "always",
    staleTime: 15 * 1000,
    retry: 1,
  });
}

export function useProfile() {
  const { data } = usePortfolioQuery();
  return data.profile;
}

export function useProjects() {
  const { data } = usePortfolioQuery();
  return data.projects;
}

export function useProjectBySlug(slug) {
  const projects = useProjects();
  const idx = projects.findIndex((p) => p.slug === slug);
  return {
    project: idx >= 0 ? projects[idx] : null,
    nextProject:
      projects.length > 1 && idx >= 0
        ? projects[(idx + 1) % projects.length]
        : null,
  };
}

export function useCertificates() {
  const { data } = usePortfolioQuery();
  return data.certificates;
}

export function useSkillsData() {
  const { data } = usePortfolioQuery();
  return {
    skills: data.skills,
    architectureFlow: data.architectureFlow,
  };
}

export function useAboutData() {
  const { data } = usePortfolioQuery();
  return {
    profile: data.profile,
    experience: data.experience,
    education: data.education,
  };
}

export function usePosts() {
  const { data } = usePortfolioQuery();
  return data.posts;
}

export function usePostBySlug(slug) {
  const posts = usePosts();
  const idx = posts.findIndex((p) => (p.slug || p.id) === slug);
  return {
    post: idx >= 0 ? posts[idx] : null,
    prevPost: idx > 0 ? posts[idx - 1] : null,
    nextPost: idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null,
  };
}

export function useAnalyticsCounts() {
  const { data } = usePortfolioQuery();
  return data.analyticsCounts || {};
}

export function useApiStatus() {
  const configured = isApiConfigured();
  const { data, isError } = useQuery({
    queryKey: ["public-api-health"],
    queryFn: fetchApiHealth,
    enabled: configured,
    staleTime: 60 * 1000,
    retry: 0,
  });

  if (!configured) {
    return { mode: "static", label: "STATIC SNAPSHOT" };
  }
  if (data?.ok && data?.dbConnected) {
    return {
      mode: "online",
      label: "LIVE API • MONGODB",
      cloudinary: Boolean(data.cloudinaryConfigured),
    };
  }
  if (isError) {
    return { mode: "fallback", label: "API SLEEPING • FALLBACK" };
  }
  return { mode: "connecting", label: "CONNECTING API..." };
}
