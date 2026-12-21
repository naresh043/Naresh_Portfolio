import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import MediaDropzone from "./MediaDropzone";
import {
  LINKEDIN_CATEGORIES,
  formatAbsoluteDate,
  getSafeExternalHttpUrl,
  isValidLinkedInUrlClient,
} from "../../utils/developerActivity";

function todayDateInput() {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_UPDATE = {
  title: "",
  content: "",
  externalUrl: "",
  imageUrl: "",
  imagePublicId: "",
  category: "Development Update",
  publishedAt: todayDateInput(),
  isPublished: true,
  isFeatured: false,
  displayOrder: 0,
};

export default function LinkedInManager() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_UPDATE);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const {
    data: updates = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-linkedin-updates"],
    queryFn: adminApi.getLinkedInUpdates,
  });

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-linkedin-updates"] }),
      queryClient.invalidateQueries({ queryKey: ["linkedin-updates"] }),
    ]);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_UPDATE,
      publishedAt: todayDateInput(),
      displayOrder: updates.length,
    });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      content: item.content || "",
      externalUrl: item.externalUrl || "",
      imageUrl: item.imageUrl || "",
      imagePublicId: item.imagePublicId || "",
      category: item.category || "Development Update",
      publishedAt: item.publishedAt
        ? new Date(item.publishedAt).toISOString().slice(0, 10)
        : todayDateInput(),
      isPublished: item.isPublished !== false,
      isFeatured: Boolean(item.isFeatured),
      displayOrder: item.displayOrder ?? 0,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const content = form.content.trim();
    const externalUrl = form.externalUrl.trim();

    if (content.length < 5) {
      toast.error("Post text must be at least 5 characters.");
      return;
    }
    if (!isValidLinkedInUrlClient(externalUrl)) {
      toast.error(
        "Enter a valid http(s) LinkedIn post URL (linkedin.com or lnkd.in)."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      content,
      externalUrl,
      imageUrl: form.imageUrl.trim(),
      imagePublicId: form.imagePublicId || "",
      category: form.category,
      publishedAt: form.publishedAt || undefined,
      isPublished: Boolean(form.isPublished),
      isFeatured: Boolean(form.isFeatured),
      displayOrder: Math.max(0, Number.parseInt(form.displayOrder, 10) || 0),
    };

    setSaving(true);
    try {
      if (editingId) {
        await adminApi.updateLinkedInUpdate(editingId, payload);
        toast.success("LinkedIn update saved");
      } else {
        await adminApi.createLinkedInUpdate(payload);
        toast.success("LinkedIn update created");
      }
      setShowForm(false);
      setEditingId(null);
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save LinkedIn update"));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (id, patch, successMsg) => {
    setBusyId(id);
    try {
      await adminApi.updateLinkedInUpdate(id, patch);
      toast.success(successMsg);
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to update item"));
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= updates.length) return;
    const reordered = [...updates];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const items = reordered.map((u, idx) => ({ id: u._id, displayOrder: idx }));

    setBusyId(moved._id);
    try {
      await adminApi.reorderLinkedInUpdates(items);
      toast.success("Display order updated");
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to reorder updates"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id, label) => {
    if (!window.confirm(`Delete LinkedIn update "${label}"?`)) return;
    setBusyId(id);
    try {
      await adminApi.deleteLinkedInUpdate(id);
      toast.success("LinkedIn update deleted");
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Delete failed"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
            LINKEDIN UPDATES CMS
          </h2>
          <p className="text-xs text-[#EAE4D5]/60">
            Curate verified LinkedIn posts manually. No scraping or fake
            engagement counts are used.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="font-mono-code inline-flex min-h-[42px] items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
        >
          <Plus className="h-4 w-4" />
          New Update
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="studio-panel space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-2xl font-bold text-[#EAE4D5]">
              {editingId ? "Edit LinkedIn Update" : "New LinkedIn Update"}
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
            <div>
              <label
                htmlFor="li-title"
                className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
              >
                Title (Optional)
              </label>
              <input
                id="li-title"
                maxLength={160}
                placeholder="e.g. Shipped Inventory & Order Management System"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="min-h-[42px] w-full border border-white/15 bg-black/40 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>

            <div>
              <label
                htmlFor="li-category"
                className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
              >
                Category
              </label>
              <select
                id="li-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="min-h-[42px] w-full border border-white/15 bg-black/40 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              >
                {LINKEDIN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="li-url"
                className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
              >
                External LinkedIn Post URL *
              </label>
              <input
                id="li-url"
                type="url"
                required
                placeholder="https://www.linkedin.com/posts/..."
                value={form.externalUrl}
                onChange={(e) =>
                  setForm({ ...form, externalUrl: e.target.value })
                }
                className="min-h-[42px] w-full border border-white/15 bg-black/40 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
              <p className="mt-1 font-mono-code text-[10px] text-[#EAE4D5]/50">
                Must be a valid https://linkedin.com or https://lnkd.in URL.
              </p>
            </div>

            <div>
              <label
                htmlFor="li-date"
                className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
              >
                Publication Date
              </label>
              <input
                id="li-date"
                type="date"
                value={form.publishedAt}
                onChange={(e) =>
                  setForm({ ...form, publishedAt: e.target.value })
                }
                className="min-h-[42px] w-full border border-white/15 bg-black/40 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="li-content"
                className="font-mono-code text-[11px] text-[#EAE4D5]/70 uppercase"
              >
                Post Text / Description *
              </label>
              <span className="font-mono-code text-[10px] text-[#EAE4D5]/50">
                {form.content.length} / 3000
              </span>
            </div>
            <textarea
              id="li-content"
              required
              rows={5}
              maxLength={3000}
              placeholder="Write the professional update summary (plain text — HTML tags are rendered safely as text)."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <MediaDropzone
              folder="linkedin"
              acceptType="image"
              label="Optional Post Image (Cloudinary)"
              value={form.imageUrl}
              onUploaded={({ url, publicId }) =>
                setForm((prev) => ({
                  ...prev,
                  imageUrl: url,
                  imagePublicId: publicId,
                }))
              }
              onClear={() =>
                setForm((prev) => ({
                  ...prev,
                  imageUrl: "",
                  imagePublicId: "",
                }))
              }
            />

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="li-image-url"
                  className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
                >
                  Or Direct Image URL (Optional)
                </label>
                <input
                  id="li-image-url"
                  placeholder="https://res.cloudinary.com/..."
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      imageUrl: e.target.value,
                      imagePublicId:
                        e.target.value === form.imageUrl
                          ? form.imagePublicId
                          : "",
                    })
                  }
                  className="min-h-[42px] w-full border border-white/15 bg-black/40 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-[#EAE4D5]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({ ...form, isPublished: e.target.checked })
                    }
                  />
                  Published
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm({ ...form, isFeatured: e.target.checked })
                    }
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <span className="font-mono-code text-[11px] text-[#EAE4D5]/70 uppercase">
                    Order
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm({ ...form, displayOrder: e.target.value })
                    }
                    className="w-20 border border-white/15 bg-black/40 px-2 py-1 text-xs text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                  />
                </label>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="font-mono-code inline-flex min-h-[42px] items-center gap-2 bg-[#c83a06] px-5 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004] disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editingId ? "Save Changes" : "Publish Update"}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#EAE4D5]/65">
          Loading LinkedIn updates...
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="studio-panel space-y-3 border-rose-500/40 bg-rose-500/10 p-6 text-center"
        >
          <p className="text-sm text-rose-200">
            Could not load LinkedIn updates from the API.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-mono-code bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            Retry
          </button>
        </div>
      ) : updates.length === 0 ? (
        <div className="studio-panel p-10 text-center text-sm text-[#EAE4D5]/65">
          No curated LinkedIn updates yet. Click &ldquo;New Update&rdquo; to add
          one.
        </div>
      ) : (
        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {updates.map((item, idx) => {
            const safeUrl = getSafeExternalHttpUrl(item.externalUrl);
            const isBusy = busyId === item._id;
            const label = item.title || item.category;

            return (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 p-4 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono-code text-[10px]">
                    <span className="text-[#E8470A] uppercase">
                      {item.category}
                    </span>
                    <span className="text-[#EAE4D5]/55">
                      • {formatAbsoluteDate(item.publishedAt)}
                    </span>
                    <span className="text-[#EAE4D5]/45">
                      • Order {item.displayOrder ?? 0}
                    </span>
                    {item.isFeatured && (
                      <span className="border border-[#E8470A]/45 bg-[#E8470A]/15 px-1.5 py-0.5 text-[#EAE4D5] uppercase">
                        Featured
                      </span>
                    )}
                    {item.isPublished === false && (
                      <span className="border border-rose-500/40 bg-rose-500/10 px-1.5 py-0.5 text-rose-300 uppercase">
                        Draft
                      </span>
                    )}
                  </div>

                  {item.title && (
                    <h3 className="font-display text-2xl font-bold text-[#EAE4D5]">
                      {item.title}
                    </h3>
                  )}

                  <p className="line-clamp-2 text-xs text-[#EAE4D5]/70">
                    {item.content}
                  </p>

                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-code inline-flex items-center gap-1 text-[10px] text-[#E8470A] hover:underline"
                    >
                      Open LinkedIn post
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isBusy || idx === 0}
                    aria-label="Move update up"
                    onClick={() => handleMove(idx, -1)}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center border border-white/15 text-[#EAE4D5]/80 hover:border-[#E8470A] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || idx === updates.length - 1}
                    aria-label="Move update down"
                    onClick={() => handleMove(idx, 1)}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center border border-white/15 text-[#EAE4D5]/80 hover:border-[#E8470A] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleQuickPatch(
                        item._id,
                        { isFeatured: !item.isFeatured },
                        item.isFeatured
                          ? "Removed featured status"
                          : "Marked as featured"
                      )
                    }
                    className={`font-mono-code inline-flex min-h-[36px] items-center gap-1 border px-2.5 py-1 text-[10px] uppercase disabled:opacity-50 ${
                      item.isFeatured
                        ? "border-[#E8470A] bg-[#E8470A]/20 text-[#EAE4D5]"
                        : "border-white/15 text-[#EAE4D5]/75 hover:border-[#E8470A]"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {item.isFeatured ? "Unfeature" : "Feature"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleQuickPatch(
                        item._id,
                        { isPublished: item.isPublished === false },
                        item.isPublished === false
                          ? "Update published"
                          : "Update unpublished"
                      )
                    }
                    className="font-mono-code inline-flex min-h-[36px] items-center gap-1 border border-white/15 px-2.5 py-1 text-[10px] text-[#EAE4D5]/85 uppercase hover:border-[#E8470A] disabled:opacity-50"
                  >
                    {item.isPublished === false ? (
                      <>
                        <Eye className="h-3 w-3" /> Publish
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Hide
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(item)}
                    className="font-mono-code inline-flex min-h-[36px] items-center gap-1 border border-white/15 px-2.5 py-1 text-[10px] text-[#EAE4D5] uppercase hover:border-[#E8470A] disabled:opacity-50"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(item._id, label)}
                    className="font-mono-code inline-flex min-h-[36px] items-center gap-1 border border-rose-500/30 px-2.5 py-1 text-[10px] text-rose-400 uppercase hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
