import axios from "axios";

export const TOKEN_STORAGE_KEY = "naresh_admin_token";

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

// Public read endpoints
export async function fetchPortfolioSnapshot() {
  const { data } = await api.get("/portfolio");
  return data;
}

export async function voteOnPost(postId, type) {
  const { data } = await api.post(`/posts/${postId}/vote`, { type });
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
  const { data } = await api.post(`/upload?folder=${encodeURIComponent(folder)}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 45000,
  });
  return data;
}

// Admin CRUD helpers
export const adminApi = {
  // Projects
  getAllProjects: () => api.get("/projects/admin/all").then((r) => r.data.projects),
  createProject: (payload) => api.post("/projects", payload).then((r) => r.data.project),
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
  updateProfile: (payload) =>
    api.put("/career/profile", payload).then((r) => r.data.profile),
  createExperience: (payload) =>
    api.post("/career/experience", payload).then((r) => r.data.experience),
  updateExperience: (id, payload) =>
    api.put(`/career/experience/${id}`, payload).then((r) => r.data.experience),
  deleteExperience: (id) =>
    api.delete(`/career/experience/${id}`).then((r) => r.data),
  createEducation: (payload) =>
    api.post("/career/education", payload).then((r) => r.data.education),
  updateEducation: (id, payload) =>
    api.put(`/career/education/${id}`, payload).then((r) => r.data.education),
  deleteEducation: (id) =>
    api.delete(`/career/education/${id}`).then((r) => r.data),
  createSkill: (payload) =>
    api.post("/career/skills", payload).then((r) => r.data.skill),
  deleteSkill: (id) => api.delete(`/career/skills/${id}`).then((r) => r.data),
};
