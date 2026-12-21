import axios from "axios";

export const TOKEN_STORAGE_KEY = "naresh_admin_token";
export const AUTH_EXPIRED_EVENT = "naresh-auth-expired";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(
  /\/+$/,
  ""
);

export const isApiConfigured = () => Boolean(API_BASE_URL);

export const api = axios.create({
  baseURL: API_BASE_URL ? `${API_BASE_URL}/api` : "/api",
  timeout: 12000,
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore storage errors
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (
      typeof response.data === "string" &&
      /<!doctype html|<html/i.test(response.data)
    ) {
      return Promise.reject(
        new Error(
          "API endpoint returned HTML instead of JSON. Check VITE_API_URL in .env and ensure the Express backend is running."
        )
      );
    }
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const reqUrl = error?.config?.url || "";
    if (status === 401 && !reqUrl.includes("/auth/login")) {
      let hadToken = false;
      try {
        hadToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      if (hadToken && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
      }
    }
    return Promise.reject(error);
  }
);

export function formatApiError(err, fallback = "Request failed") {
  const data = err?.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    return first.path ? `${first.path}: ${first.message}` : first.message;
  }
  return data?.message || err?.message || fallback;
}

// Public read endpoints
export async function fetchPortfolioSnapshot() {
  const { data } = await api.get("/portfolio", { timeout: 8000 });
  return data;
}

export async function voteOnPost(postId, type, voterId = "") {
  const { data } = await api.post(`/posts/${postId}/vote`, { type, voterId });
  return data;
}

export async function submitContactMessage(payload) {
  const { data } = await api.post("/contact", payload);
  return data;
}

export async function trackAnalyticsHit(entityType, entitySlug = "pdf") {
  if (!isApiConfigured()) return null;
  const { data } = await api.post("/analytics/hit", {
    entityType,
    entitySlug,
  });
  return data;
}

// Public Developer Activity endpoints (GitHub & curated LinkedIn updates)
export async function fetchGitHubProfile() {
  const { data } = await api.get("/github/profile", { timeout: 10000 });
  return data;
}

export async function fetchGitHubRepositories({ languages = false } = {}) {
  const { data } = await api.get("/github/repositories", {
    params: languages ? { languages: "true" } : undefined,
    timeout: 12000,
  });
  return data;
}

export async function fetchGitHubContributions(range = "last12m") {
  const { data } = await api.get("/github/contributions", {
    params: { range },
    timeout: 12000,
  });
  return data;
}

export async function fetchGitHubActivity({ page = 1, limit = 15 } = {}) {
  const { data } = await api.get("/github/activity", {
    params: { page, limit },
    timeout: 10000,
  });
  return data;
}

export async function fetchGitHubSummary(range = "last12m") {
  const { data } = await api.get("/github/summary", {
    params: { range },
    timeout: 15000,
  });
  return data;
}

export async function fetchLinkedInUpdates(category = "") {
  const { data } = await api.get("/linkedin/updates", {
    params: category && category !== "All" ? { category } : undefined,
    timeout: 10000,
  });
  return data;
}

// Auth endpoints
export async function loginAdminRequest(credentials) {
  const { data } = await api.post("/auth/login", credentials);
  return data;
}

export async function fetchAdminMe() {
  const { data } = await api.get("/auth/me");
  return data;
}

export async function fetchApiHealth() {
  const { data } = await api.get("/health");
  return data;
}

// Media upload (Cloudinary via Express Multer)
export async function uploadMediaFile(file, folder = "general") {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post(
    `/upload?folder=${encodeURIComponent(folder)}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 45000,
    }
  );
  return data;
}

// Admin CRUD helpers
export const adminApi = {
  // Projects
  getAllProjects: () =>
    api.get("/projects/admin/all").then((r) => r.data.projects),
  createProject: (payload) =>
    api.post("/projects", payload).then((r) => r.data.project),
  updateProject: (id, payload) =>
    api.put(`/projects/${id}`, payload).then((r) => r.data.project),
  deleteProject: (id) => api.delete(`/projects/${id}`).then((r) => r.data),

  // Certificates
  getAllCertificates: () =>
    api.get("/certificates/admin/all").then((r) => r.data.certificates),
  createCertificate: (payload) =>
    api.post("/certificates", payload).then((r) => r.data.certificate),
  updateCertificate: (id, payload) =>
    api.put(`/certificates/${id}`, payload).then((r) => r.data.certificate),
  deleteCertificate: (id) =>
    api.delete(`/certificates/${id}`).then((r) => r.data),

  // Posts
  getAllPosts: () => api.get("/posts/admin/all").then((r) => r.data.posts),
  createPost: (payload) => api.post("/posts", payload).then((r) => r.data.post),
  updatePost: (id, payload) =>
    api.put(`/posts/${id}`, payload).then((r) => r.data.post),
  deletePost: (id) => api.delete(`/posts/${id}`).then((r) => r.data),

  // Career & Skills & Profile
  getProfile: () => api.get("/career/profile").then((r) => r.data.profile),
  updateProfile: (payload) =>
    api.put("/career/profile", payload).then((r) => r.data.profile),
  getExperience: () =>
    api.get("/career/experience").then((r) => r.data.experience || []),
  createExperience: (payload) =>
    api.post("/career/experience", payload).then((r) => r.data.experience),
  updateExperience: (id, payload) =>
    api.put(`/career/experience/${id}`, payload).then((r) => r.data.experience),
  deleteExperience: (id) =>
    api.delete(`/career/experience/${id}`).then((r) => r.data),
  getEducation: () =>
    api.get("/career/education").then((r) => r.data.education || []),
  createEducation: (payload) =>
    api.post("/career/education", payload).then((r) => r.data.education),
  updateEducation: (id, payload) =>
    api.put(`/career/education/${id}`, payload).then((r) => r.data.education),
  deleteEducation: (id) =>
    api.delete(`/career/education/${id}`).then((r) => r.data),
  getSkills: () =>
    api.get("/career/skills").then((r) => ({
      skills: r.data.skills || [],
      architectureFlow: r.data.architectureFlow || [],
    })),
  createSkill: (payload) =>
    api.post("/career/skills", payload).then((r) => r.data.skill),
  updateSkill: (id, payload) =>
    api.put(`/career/skills/${id}`, payload).then((r) => r.data.skill),
  deleteSkill: (id) => api.delete(`/career/skills/${id}`).then((r) => r.data),

  // Architecture Layers
  createArchitectureLayer: (payload) =>
    api.post("/career/architecture", payload).then((r) => r.data.layer),
  updateArchitectureLayer: (id, payload) =>
    api.put(`/career/architecture/${id}`, payload).then((r) => r.data.layer),
  deleteArchitectureLayer: (id) =>
    api.delete(`/career/architecture/${id}`).then((r) => r.data),

  // Contact Inbox
  getContactMessages: () => api.get("/contact").then((r) => r.data),
  updateContactStatus: (id, status) =>
    api
      .patch(`/contact/${id}/status`, { status })
      .then((r) => r.data.messageItem),
  deleteContactMessage: (id) =>
    api.delete(`/contact/${id}`).then((r) => r.data),

  // Analytics
  getAnalyticsSummary: () => api.get("/analytics/summary").then((r) => r.data),

  // GitHub curation & cache
  getGitHubFeatured: () => api.get("/admin/github/featured").then((r) => r.data),
  saveGitHubFeatured: (payload) =>
    api.put("/admin/github/featured", payload).then((r) => r.data),
  refreshGitHubCache: () => api.post("/admin/github/refresh").then((r) => r.data),

  // LinkedIn curated updates CRUD
  getLinkedInUpdates: () =>
    api.get("/admin/linkedin/updates").then((r) => r.data.updates || []),
  createLinkedInUpdate: (payload) =>
    api.post("/admin/linkedin/updates", payload).then((r) => r.data.update),
  updateLinkedInUpdate: (id, payload) =>
    api
      .patch(`/admin/linkedin/updates/${id}`, payload)
      .then((r) => r.data.update),
  reorderLinkedInUpdates: (items) =>
    api
      .put("/admin/linkedin/updates/reorder", { items })
      .then((r) => r.data.updates || []),
  deleteLinkedInUpdate: (id) =>
    api.delete(`/admin/linkedin/updates/${id}`).then((r) => r.data),
};
