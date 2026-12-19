import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import SelectOrCustom from "./SelectOrCustom";

const READ_TIME_OPTIONS = [
  "2 min read",
  "3 min read",
  "4 min read",
  "5 min read",
  "6 min read",
  "8 min read",
  "10 min read",
];

const POST_TAG_PRESETS = [
  "MERN",
  "Architecture",
  "JWT",
  "Security",
  "React",
  "MongoDB",
  "Node.js",
  "Performance",
  "UI/UX",
  "DevOps",
];

const EMPTY_POST = {
  slug: "",
  title: "",
  date: "2026",
  readTime: "3 min read",
  tagsCsv: "React, MERN",
  excerpt: "",
  sectionsText: "",
  published: true,
  sortOrder: 1,
};

export default function PostsManager() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_POST);
  const [saving, setSaving] = useState(false);

  const {
    data: posts = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-posts"],
    queryFn: adminApi.getAllPosts,
  });

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] }),
      queryClient.invalidateQueries({ queryKey: ["portfolio-snapshot"] }),
    ]);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_POST, sortOrder: posts.length + 1 });
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      slug: p.slug || "",
      title: p.title || "",
      date: p.date || "2026",
      readTime: p.readTime || "3 min read",
      tagsCsv: (p.tags || []).join(", "),
      excerpt: p.excerpt || "",
      sectionsText: (p.sections || []).join("\n\n"),
      published: p.published !== false,
      sortOrder: p.sortOrder ?? 0,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      slug: form.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, ""),
      title: form.title.trim(),
      date: form.date.trim(),
      readTime: form.readTime.trim() || "3 min read",
      tags: form.tagsCsv
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      excerpt: form.excerpt.trim(),
      sections: form.sectionsText
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean),
      published: form.published,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      if (editingId) {
        await adminApi.updatePost(editingId, payload);
        toast.success("Dev Log post updated");
      } else {
        await adminApi.createPost(payload);
        toast.success("Dev Log post published");
      }
      setShowForm(false);
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save post"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete post "${title}"?`)) return;
    try {
      await adminApi.deletePost(id);
      toast.success("Post deleted");
      await refreshAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
            DEV LOG EDITOR
          </h2>
          <p className="text-xs text-[#EAE4D5]/60">
            Publish technical notes. Wrap inline code in `backticks`, or
            separate fenced ```js ... ``` code blocks with blank lines.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
        >
          <Plus className="h-4 w-4" /> New Note
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="studio-panel space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-2xl font-bold text-[#EAE4D5]">
              {editingId ? "Edit Dev Log Note" : "New Dev Log Note"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="font-mono-code text-xs text-[#EAE4D5]/60 uppercase hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              aria-label="Post Title"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              required
              aria-label="Post URL Slug"
              placeholder="Slug (e.g. jwt-rbac-notes)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="post-date"
                className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/70"
              >
                Year / Date
              </label>
              <input
                id="post-date"
                required
                placeholder="Year / Date (e.g. 2026)"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
            <SelectOrCustom
              label="Read Time"
              value={form.readTime}
              onChange={(val) => setForm({ ...form, readTime: val })}
              options={READ_TIME_OPTIONS}
              placeholder="e.g. 12 min read"
            />
            <div>
              <label
                htmlFor="post-tags"
                className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/70"
              >
                Tags (click pills or type CSV)
              </label>
              <div className="mb-2 flex flex-wrap gap-1">
                {POST_TAG_PRESETS.map((tag) => {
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
                      className={`font-mono-code border px-2 py-0.5 text-[10px] transition ${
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
                id="post-tags"
                placeholder="Tags (comma-separated)"
                value={form.tagsCsv}
                onChange={(e) => setForm({ ...form, tagsCsv: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
          </div>

          <textarea
            required
            rows={2}
            aria-label="Short Excerpt"
            placeholder="Short Excerpt"
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />

          <textarea
            required
            rows={6}
            aria-label="Full Article Body"
            placeholder="Full Article Body (separate paragraphs and ```js code blocks ``` with a blank line)"
            value={form.sectionsText}
            onChange={(e) => setForm({ ...form, sectionsText: e.target.value })}
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#EAE4D5]">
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
            {editingId ? "Save Changes" : "Publish Note"}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#EAE4D5]/65">
          Loading Dev Log...
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="studio-panel space-y-3 border-rose-500/40 bg-rose-500/10 p-6 text-center"
        >
          <p className="text-sm text-rose-200">
            Could not load Dev Log notes from the API.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-mono-code bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            Retry
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="studio-panel p-10 text-center text-sm text-[#EAE4D5]/65">
          No Dev Log notes yet. Click “New Note” to publish one.
        </div>
      ) : (
        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {posts.map((p) => (
            <div
              key={p._id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono-code flex flex-wrap items-center gap-2 text-xs text-[#E8470A]">
                  <span>
                    {p.date} • {p.readTime} • 👍 {p.agreeCount || 0} / 👎{" "}
                    {p.disagreeCount || 0}
                  </span>
                  {p.published === false && (
                    <span className="border border-rose-500/40 bg-rose-500/10 px-1.5 py-0.5 text-[10px] text-rose-300 uppercase">
                      Draft
                    </span>
                  )}
                </p>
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
