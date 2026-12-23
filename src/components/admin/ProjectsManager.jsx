import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Star, Eye, EyeOff, Loader2 } from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import { useSkillsData } from "../../hooks/usePortfolioData";
import { PROJECT_CATEGORIES } from "../../data/projects";
import { getSafeHref } from "../../utils/safeUrl";
import MediaDropzone from "./MediaDropzone";
import SelectOrCustom from "./SelectOrCustom";

const BADGE_OPTIONS = [
  "Flagship MERN",
  "Enterprise System",
  "Real-Time App",
  "EdTech Platform",
  "Full-Stack App",
  "API / Microservice",
  "Open Source",
];

const CATEGORY_OPTIONS = [
  ...PROJECT_CATEGORIES.filter((c) => c !== "All"),
  "Full-Stack Web",
  "Security & Auth",
];

const ARCHITECTURE_OPTIONS = [
  "REST API + React UI",
  "React -> Node/Express -> MongoDB",
  "React + Tailwind -> Node/Express -> MongoDB",
  "React + Tailwind + REST API -> Express -> MongoDB",
  "React -> WebRTC + Socket.io -> Express -> MongoDB",
  "Vite + React -> REST API -> MongoDB",
  "Next.js -> API Routes -> PostgreSQL",
];

const FILTER_TAG_PRESETS = [
  ...PROJECT_CATEGORIES.filter((c) => c !== "All"),
  "Backend API",
  "Security",
  "Real-Time",
];

const EMPTY_FORM = {
  order: "06",
  slug: "",
  title: "",
  shortTitle: "",
  badge: "Full-Stack App",
  category: "MERN Full-Stack",
  tagsCsv: "MERN Full-Stack",
  role: "Full-Stack Developer",
  period: "2026",
  architecture: "REST API + React UI",
  stackOverride: "",
  summary: "",
  problem: "",
  solution: "",
  highlightsText: "",
  features: [],
  learnings: [],
  gallery: [],
  techCsv: "React, Tailwind CSS, Node.js, MongoDB",
  image: "",
  imagePublicId: "",
  liveUrl: "",
  repoUrl: "",
  featured: false,
  published: true,
  sortOrder: 10,
};

export default function ProjectsManager() {
  const queryClient = useQueryClient();
  const { skills } = useSkillsData();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const {
    data: projects = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: adminApi.getAllProjects,
  });

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] }),
      queryClient.invalidateQueries({ queryKey: ["portfolio-snapshot"] }),
    ]);
  };

  const openCreate = () => {
    const nextOrder = String(projects.length + 1).padStart(2, "0");
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      order: nextOrder,
      sortOrder: projects.length + 1,
    });
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      order: p.order || "01",
      slug: p.slug || "",
      title: p.title || "",
      shortTitle: p.shortTitle || "",
      badge: p.badge || "",
      category: p.category || "MERN Full-Stack",
      tagsCsv: (p.tags || []).join(", "),
      role: p.role || "Full-Stack Developer",
      period: p.period || "2026",
      architecture: p.specs?.architecture || "",
      stackOverride: p.specs?.stack || "",
      summary: p.summary || "",
      problem: p.problem || "",
      solution: p.solution || "",
      highlightsText: (p.highlights || []).join("\n"),
      features: Array.isArray(p.features) ? p.features : [],
      learnings: Array.isArray(p.learnings) ? p.learnings : [],
      gallery: Array.isArray(p.gallery) ? p.gallery : [],
      techCsv: (p.tech || []).join(", "),
      image: p.image || "",
      imagePublicId: p.imagePublicId || "",
      liveUrl: p.liveUrl || "",
      repoUrl: p.repoUrl || "",
      featured: Boolean(p.featured),
      published: p.published !== false,
      sortOrder: p.sortOrder ?? 0,
    });
    setShowForm(true);
  };

  const addNumberedRow = (field) => {
    setForm((prev) => {
      const list = prev[field] || [];
      return {
        ...prev,
        [field]: [
          ...list,
          {
            num: String(list.length + 1).padStart(2, "0"),
            title: "",
            detail: "",
          },
        ],
      };
    });
  };

  const updateNumberedRow = (field, idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].map((row, i) =>
        i === idx ? { ...row, [key]: value } : row
      ),
    }));
  };

  const removeNumberedRow = (field, idx) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const splitCsv = (s) =>
      s
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    const tech = splitCsv(form.techCsv);
    const cleanRows = (rows) =>
      (rows || [])
        .map((r, i) => ({
          num: (r.num || String(i + 1).padStart(2, "0")).trim(),
          title: (r.title || "").trim(),
          detail: (r.detail || "").trim(),
        }))
        .filter((r) => r.title && r.detail);

    const payload = {
      order: form.order.trim(),
      slug: (form.slug || form.title)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, ""),
      title: form.title.trim(),
      shortTitle: form.shortTitle.trim() || form.title.trim(),
      badge: form.badge.trim(),
      category: form.category.trim(),
      tags: splitCsv(form.tagsCsv),
      role: form.role.trim(),
      period: form.period.trim(),
      specs: {
        role: form.role.trim(),
        stack: form.stackOverride.trim() || tech.join(", "),
        architecture: form.architecture.trim(),
        year: form.period.trim(),
      },
      summary: form.summary.trim(),
      problem: form.problem.trim(),
      solution: form.solution.trim(),
      highlights: form.highlightsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      features: cleanRows(form.features),
      learnings: cleanRows(form.learnings),
      gallery: (form.gallery || []).filter((g) => g.url),
      tech,
      image: form.image ? form.image : null,
      imagePublicId: form.imagePublicId || "",
      liveUrl: form.liveUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      featured: form.featured,
      published: form.published,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      if (editingId) {
        await adminApi.updateProject(editingId, payload);
        toast.success("Project updated");
      } else {
        await adminApi.createProject(payload);
        toast.success("Project created");
      }
      setShowForm(false);
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save project"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete project "${title}"?`)) return;
    try {
      await adminApi.deleteProject(id);
      toast.success("Project deleted");
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Delete failed"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
            PROJECTS MANAGER
          </h2>
          <p className="text-xs text-[#EAE4D5]/60">
            Add, edit, upload screenshots (or leave blank for wireframe
            placeholder), and toggle featured/published states.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
        >
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="studio-panel space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-2xl font-bold text-[#EAE4D5]">
              {editingId ? "Edit Project" : "New Project"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="font-mono-code text-xs text-[#EAE4D5]/60 uppercase hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                Serial # (Auto)
              </label>
              <input
                required
                placeholder="Order (e.g. 06)"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
            <div>
              <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                URL Slug
              </label>
              <input
                required
                placeholder="URL Slug (e.g. my-app)"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
            <div>
              <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                Period
              </label>
              <input
                required
                placeholder="Period (e.g. 2026)"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              aria-label="Full Project Title"
              placeholder="Full Project Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              required
              aria-label="Short Project Title"
              placeholder="Short Title"
              value={form.shortTitle}
              onChange={(e) => setForm({ ...form, shortTitle: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SelectOrCustom
              label="Badge"
              value={form.badge}
              onChange={(val) => setForm({ ...form, badge: val })}
              options={BADGE_OPTIONS}
              placeholder="Custom badge..."
            />
            <SelectOrCustom
              label="Category"
              value={form.category}
              onChange={(val) => setForm({ ...form, category: val })}
              options={CATEGORY_OPTIONS}
              placeholder="Custom category..."
            />
            <SelectOrCustom
              label="Architecture Summary"
              value={form.architecture}
              onChange={(val) => setForm({ ...form, architecture: val })}
              options={ARCHITECTURE_OPTIONS}
              placeholder="Custom architecture flow..."
            />
          </div>

          <textarea
            required
            rows={2}
            aria-label="Concise Project Summary"
            placeholder="Concise Project Summary (min 10 chars)"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <textarea
              rows={2}
              aria-label="Problem or Challenge"
              placeholder="Problem / Challenge"
              value={form.problem}
              onChange={(e) => setForm({ ...form, problem: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <textarea
              rows={2}
              aria-label="Solution and Engineering"
              placeholder="Solution & Engineering"
              value={form.solution}
              onChange={(e) => setForm({ ...form, solution: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <textarea
            rows={3}
            aria-label="Key Highlights (one bullet per line)"
            placeholder="Key Highlights (one bullet per line)"
            value={form.highlightsText}
            onChange={(e) =>
              setForm({ ...form, highlightsText: e.target.value })
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="font-mono-code block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                Tech Stack (click pills or type CSV)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((sk) => {
                  const list = form.techCsv
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const active = list.includes(sk.name);
                  return (
                    <button
                      key={sk.name}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? list.filter((s) => s !== sk.name)
                          : [...list, sk.name];
                        setForm({ ...form, techCsv: next.join(", ") });
                      }}
                      className={`font-mono-code border px-2 py-0.5 text-[11px] transition ${
                        active
                          ? "border-[#E8470A] bg-[#E8470A]/20 text-[#EAE4D5]"
                          : "border-white/15 bg-black/30 text-[#EAE4D5]/60 hover:border-white/35"
                      }`}
                    >
                      {sk.name}
                    </button>
                  );
                })}
              </div>
              <input
                aria-label="Tech Stack comma-separated"
                placeholder="Tech Stack (comma-separated)"
                value={form.techCsv}
                onChange={(e) => setForm({ ...form, techCsv: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>

            <div className="space-y-2">
              <label className="font-mono-code block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                Filter Tags (click pills or type CSV)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FILTER_TAG_PRESETS.map((tag) => {
                  const list = form.tagsCsv
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const active = list.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? list.filter((s) => s !== tag)
                          : [...list, tag];
                        setForm({ ...form, tagsCsv: next.join(", ") });
                      }}
                      className={`font-mono-code border px-2 py-0.5 text-[11px] transition ${
                        active
                          ? "border-[#E8470A] bg-[#E8470A]/20 text-[#EAE4D5]"
                          : "border-white/15 bg-black/30 text-[#EAE4D5]/60 hover:border-white/35"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <input
                aria-label="Filter Tags comma-separated"
                placeholder="Filter Tags (comma-separated)"
                value={form.tagsCsv}
                onChange={(e) => setForm({ ...form, tagsCsv: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              aria-label="Live Demo URL"
              placeholder="Live Demo URL (optional)"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              aria-label="GitHub Repo URL"
              placeholder="GitHub Repo URL (optional)"
              value={form.repoUrl}
              onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <MediaDropzone
            folder="projects"
            acceptType="image"
            label="Cover Screenshot (optional — leave empty for wireframe placeholder)"
            value={form.image}
            onUploaded={({ url, publicId }) =>
              setForm((prev) => ({
                ...prev,
                image: url,
                imagePublicId: publicId,
              }))
            }
            onClear={() =>
              setForm((prev) => ({ ...prev, image: "", imagePublicId: "" }))
            }
          />

          {/* Multi-Image Gallery */}
          <div className="space-y-3 border border-white/10 bg-black/25 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                Multi-Image Gallery ({(form.gallery || []).length})
              </span>
            </div>
            {(form.gallery || []).map((item, idx) => (
              <div
                key={`${item.url}-${idx}`}
                className="flex flex-col gap-3 border border-white/10 bg-black/40 p-3 sm:flex-row sm:items-center"
              >
                <img
                  src={getSafeHref(item.url)}
                  alt={item.caption || "Gallery thumbnail"}
                  className="h-16 w-28 shrink-0 bg-black object-cover"
                />
                <input
                  aria-label={`Gallery screenshot ${idx + 1} caption`}
                  placeholder="Optional caption (e.g. Role-based Dashboard)"
                  value={item.caption || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g, i) =>
                        i === idx ? { ...g, caption: e.target.value } : g
                      ),
                    }))
                  }
                  className="flex-1 border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      gallery: prev.gallery.filter((_, i) => i !== idx),
                    }))
                  }
                  className="font-mono-code border border-rose-500/30 px-2.5 py-1 text-[11px] text-rose-400 hover:bg-rose-500/10"
                >
                  Remove
                </button>
              </div>
            ))}
            <MediaDropzone
              folder="projects"
              acceptType="image"
              label="Add Gallery Screenshot"
              value=""
              onUploaded={({ url, publicId }) =>
                setForm((prev) => ({
                  ...prev,
                  gallery: [
                    ...(prev.gallery || []),
                    { url, publicId, caption: "" },
                  ],
                }))
              }
            />
          </div>

          {/* Case Study Features & Learnings */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-2 border border-white/10 bg-black/25 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                  Case Study Features ({(form.features || []).length})
                </span>
                <button
                  type="button"
                  onClick={() => addNumberedRow("features")}
                  className="font-mono-code border border-white/15 px-2.5 py-1 text-[10px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
                >
                  + Add Feature
                </button>
              </div>
              {(form.features || []).map((feat, idx) => (
                <div
                  key={idx}
                  className="space-y-2 border border-white/10 bg-black/40 p-3"
                >
                  <div className="flex gap-2">
                    <input
                      placeholder="01"
                      value={feat.num}
                      onChange={(e) =>
                        updateNumberedRow(
                          "features",
                          idx,
                          "num",
                          e.target.value
                        )
                      }
                      className="w-14 border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5]"
                    />
                    <input
                      placeholder="Feature title"
                      value={feat.title}
                      onChange={(e) =>
                        updateNumberedRow(
                          "features",
                          idx,
                          "title",
                          e.target.value
                        )
                      }
                      className="flex-1 border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5]"
                    />
                    <button
                      type="button"
                      onClick={() => removeNumberedRow("features", idx)}
                      aria-label={`Remove feature ${idx + 1}`}
                      className="font-mono-code text-[11px] text-rose-400"
                    >
                      ×
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Implementation detail"
                    value={feat.detail}
                    onChange={(e) =>
                      updateNumberedRow(
                        "features",
                        idx,
                        "detail",
                        e.target.value
                      )
                    }
                    className="w-full border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5]"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2 border border-white/10 bg-black/25 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                  Key Learnings ({(form.learnings || []).length})
                </span>
                <button
                  type="button"
                  onClick={() => addNumberedRow("learnings")}
                  className="font-mono-code border border-white/15 px-2.5 py-1 text-[10px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
                >
                  + Add Learning
                </button>
              </div>
              {(form.learnings || []).map((item, idx) => (
                <div
                  key={idx}
                  className="space-y-2 border border-white/10 bg-black/40 p-3"
                >
                  <div className="flex gap-2">
                    <input
                      placeholder="01"
                      value={item.num}
                      onChange={(e) =>
                        updateNumberedRow(
                          "learnings",
                          idx,
                          "num",
                          e.target.value
                        )
                      }
                      className="w-14 border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5]"
                    />
                    <input
                      placeholder="Learning title"
                      value={item.title}
                      onChange={(e) =>
                        updateNumberedRow(
                          "learnings",
                          idx,
                          "title",
                          e.target.value
                        )
                      }
                      className="flex-1 border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5]"
                    />
                    <button
                      type="button"
                      onClick={() => removeNumberedRow("learnings", idx)}
                      aria-label={`Remove learning ${idx + 1}`}
                      className="font-mono-code text-[11px] text-rose-400"
                    >
                      ×
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="What you learned"
                    value={item.detail}
                    onChange={(e) =>
                      updateNumberedRow(
                        "learnings",
                        idx,
                        "detail",
                        e.target.value
                      )
                    }
                    className="w-full border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#EAE4D5]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
              />
              Featured on Home
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  setForm({ ...form, published: e.target.checked })
                }
              />
              Published
            </label>
            <label className="flex items-center gap-2">
              <span className="font-mono-code text-[11px] text-[#EAE4D5]/70 uppercase">
                Sort Order
              </span>
              <input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: e.target.value })
                }
                className="w-20 border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-5 py-2.5 text-xs font-semibold text-white uppercase hover:bg-[#a83004] disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editingId ? "Save Changes" : "Create Project"}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#EAE4D5]/65">
          Loading projects...
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="studio-panel space-y-3 border-rose-500/40 bg-rose-500/10 p-6 text-center"
        >
          <p className="text-sm text-rose-200">
            Could not load projects from the API.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-mono-code bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            Retry
          </button>
        </div>
      ) : projects.length === 0 ? (
        <div className="studio-panel p-10 text-center text-sm text-[#EAE4D5]/65">
          No projects yet. Click “Add Project” to create one.
        </div>
      ) : (
        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {projects.map((p) => (
            <div
              key={p._id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2 font-mono-code text-xs">
                  <span className="text-[#E8470A]">{p.order}</span>
                  <span className="text-[#EAE4D5]/50">/{p.slug}</span>
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-300">
                      <Star className="h-3 w-3" /> Featured
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#EAE4D5]/60">
                    {p.published ? (
                      <>
                        <Eye className="h-3 w-3 text-emerald-400" /> Live
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3 text-rose-400" /> Draft
                      </>
                    )}
                  </span>
                </div>
                <h3 className="font-display mt-1 text-2xl font-bold text-[#EAE4D5]">
                  {p.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="font-mono-code inline-flex items-center gap-1 border border-white/15 px-3 py-1.5 text-xs text-[#EAE4D5] hover:border-[#E8470A]"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p._id, p.title)}
                  className="font-mono-code inline-flex items-center gap-1 border border-rose-500/30 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
