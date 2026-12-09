import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Star, Eye, EyeOff, Loader2 } from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import { useSkillsData } from "../../hooks/usePortfolioData";
import { PROJECT_CATEGORIES } from "../../data/projects";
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
  summary: "",
  problem: "",
  solution: "",
  highlightsText: "",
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
  const [preservedCaseStudy, setPreservedCaseStudy] = useState({
    features: [],
    learnings: [],
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { data: projects = [], isLoading } = useQuery({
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
    setPreservedCaseStudy({ features: [], learnings: [] });
    setForm({ ...EMPTY_FORM, order: nextOrder, sortOrder: projects.length + 1 });
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setPreservedCaseStudy({
      features: Array.isArray(p.features) ? p.features : [],
      learnings: Array.isArray(p.learnings) ? p.learnings : [],
    });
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
      summary: p.summary || "",
      problem: p.problem || "",
      solution: p.solution || "",
      highlightsText: (p.highlights || []).join("\n"),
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const splitCsv = (s) =>
      s
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    const tech = splitCsv(form.techCsv);
    const payload = {
      order: form.order.trim(),
      slug: form.slug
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
        stack: tech.join(", "),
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
      features: preservedCaseStudy.features,
      learnings: preservedCaseStudy.learnings,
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
            Add, edit, upload screenshots (or leave blank for dummy wireframe),
            and toggle featured/published states.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="font-mono-code inline-flex items-center gap-2 bg-[#E8470A] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#ff5719]"
        >
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="studio-panel space-y-4 p-6"
        >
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
              placeholder="Full Project Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              required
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
            placeholder="Concise Project Summary (min 10 chars)"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <textarea
              rows={2}
              placeholder="Problem / Challenge"
              value={form.problem}
              onChange={(e) => setForm({ ...form, problem: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <textarea
              rows={2}
              placeholder="Solution & Engineering"
              value={form.solution}
              onChange={(e) => setForm({ ...form, solution: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <textarea
            rows={3}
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
                {skills.slice(0, 12).map((sk) => {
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
                placeholder="Filter Tags (comma-separated)"
                value={form.tagsCsv}
                onChange={(e) => setForm({ ...form, tagsCsv: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              placeholder="Live Demo URL (optional)"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              placeholder="GitHub Repo URL (optional)"
              value={form.repoUrl}
              onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <MediaDropzone
            folder="projects"
            acceptType="image"
            label="Project Screenshot (optional — leave empty for dummy wireframe)"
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
          </div>

          <button
            type="submit"
            disabled={saving}
            className="font-mono-code inline-flex items-center gap-2 bg-[#E8470A] px-5 py-2.5 text-xs font-semibold text-white uppercase hover:bg-[#ff5719] disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editingId ? "Save Changes" : "Create Project"}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#EAE4D5]/60">
          Loading projects...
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
