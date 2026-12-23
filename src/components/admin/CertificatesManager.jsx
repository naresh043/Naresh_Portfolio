import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import { getSafeHref } from "../../utils/safeUrl";
import MediaDropzone from "./MediaDropzone";
import SelectOrCustom from "./SelectOrCustom";

const CERT_TAG_OPTIONS = [
  "Internship",
  "Full-Stack",
  "JavaScript",
  "UI/UX",
  "Cloud & DevOps",
  "CS Foundations",
  "Programming",
  "Engineering",
  "Design",
];

const EMPTY_CERT = {
  title: "",
  org: "",
  date: "2026",
  category: "tech",
  tag: "Full-Stack",
  description: "",
  img: "",
  imagePublicId: "",
  credentialUrl: "",
  published: true,
  sortOrder: 1,
};

export default function CertificatesManager() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_CERT);
  const [saving, setSaving] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  const {
    data: certs = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-certificates"],
    queryFn: adminApi.getAllCertificates,
  });

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-certificates"] }),
      queryClient.invalidateQueries({ queryKey: ["portfolio-snapshot"] }),
    ]);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_CERT, sortOrder: certs.length + 1 });
    setShowForm(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      title: c.title || "",
      org: c.org || "",
      date: c.date || "2026",
      category: c.category || "tech",
      tag: c.tag || "",
      description: c.description || "",
      img: c.img || "",
      imagePublicId: c.imagePublicId || "",
      credentialUrl: c.credentialUrl || "",
      published: c.published !== false,
      sortOrder: c.sortOrder ?? 0,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.img) {
      toast.error(
        "Please upload a certificate image or provide an image path."
      );
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, sortOrder: Number(form.sortOrder) || 0 };
      if (editingId) {
        await adminApi.updateCertificate(editingId, payload);
        toast.success("Certificate updated");
      } else {
        await adminApi.createCertificate(payload);
        toast.success("Certificate added");
      }
      setShowForm(false);
      await refreshAll();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save certificate"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete certificate "${title}"?`)) return;
    try {
      await adminApi.deleteCertificate(id);
      toast.success("Certificate deleted");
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
            CERTIFICATES MANAGER
          </h2>
          <p className="text-xs text-[#EAE4D5]/60">
            Upload new certificates directly to Cloudinary without redeploying.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
        >
          <Plus className="h-4 w-4" /> Add Certificate
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="studio-panel space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-2xl font-bold text-[#EAE4D5]">
              {editingId ? "Edit Certificate" : "New Certificate"}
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
              aria-label="Certificate Title"
              placeholder="Certificate Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              required
              aria-label="Issuer or Organization"
              placeholder="Issuer / Organization"
              value={form.org}
              onChange={(e) => setForm({ ...form, org: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="cert-year"
                className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/70"
              >
                Year
              </label>
              <input
                id="cert-year"
                required
                placeholder="Year (e.g. 2026)"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
            <div>
              <label
                htmlFor="cert-category"
                className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/70"
              >
                Category
              </label>
              <select
                id="cert-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border border-white/15 bg-[#0e0f12] px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              >
                <option value="tech" className="bg-[#0e0f12]">
                  Technical & Software
                </option>
                <option value="other" className="bg-[#0e0f12]">
                  Core Engineering
                </option>
              </select>
            </div>
            <SelectOrCustom
              label="Tag"
              value={form.tag}
              onChange={(val) => setForm({ ...form, tag: val })}
              options={CERT_TAG_OPTIONS}
              placeholder="Custom tag..."
            />
          </div>

          <textarea
            rows={2}
            aria-label="Certificate Description"
            placeholder="Brief description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />

          <input
            type="url"
            aria-label="Verification or Credential URL"
            placeholder="Verification / Credential URL (optional)"
            value={form.credentialUrl}
            onChange={(e) =>
              setForm({ ...form, credentialUrl: e.target.value })
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />

          <MediaDropzone
            folder="certificates"
            acceptType="image"
            label="Certificate Image"
            value={form.img}
            onUploaded={({ url, publicId }) =>
              setForm((prev) => ({
                ...prev,
                img: url,
                imagePublicId: publicId,
              }))
            }
            onClear={() =>
              setForm((prev) => ({ ...prev, img: "", imagePublicId: "" }))
            }
          />

          <input
            aria-label="Existing certificate image URL or path"
            placeholder="Or paste existing image URL / path"
            value={form.img}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                img: e.target.value,
                imagePublicId: "",
              }))
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#EAE4D5] outline-none focus:border-[#E8470A]"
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
            {editingId ? "Save Changes" : "Add Certificate"}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#EAE4D5]/65">
          Loading certificates...
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="studio-panel space-y-3 border-rose-500/40 bg-rose-500/10 p-6 text-center"
        >
          <p className="text-sm text-rose-200">
            Could not load certificates from the API.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-mono-code bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            Retry
          </button>
        </div>
      ) : certs.length === 0 ? (
        <div className="studio-panel p-10 text-center text-sm text-[#EAE4D5]/65">
          No certificates yet. Click “Add Certificate” to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certs.map((c) => (
            <div key={c._id} className="studio-panel flex flex-col p-4">
              <div className="relative bg-black p-1">
                {brokenImages[c._id] || !getSafeHref(c.img) ? (
                  <div className="flex h-32 w-full items-center justify-center border border-white/10 bg-white/[0.02] px-3 text-center font-mono-code text-[11px] text-[#EAE4D5]/60">
                    Preview unavailable
                  </div>
                ) : (
                  <img
                    src={getSafeHref(c.img)}
                    alt={c.title}
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [c._id]: true }))
                    }
                    className="h-32 w-full object-contain"
                  />
                )}
                {c.published === false && (
                  <span className="font-mono-code absolute top-2 right-2 border border-rose-500/40 bg-black/85 px-2 py-0.5 text-[10px] text-rose-300 uppercase">
                    Draft
                  </span>
                )}
              </div>
              <h3 className="font-display mt-3 text-xl font-bold text-[#EAE4D5]">
                {c.title}
              </h3>
              <p className="font-mono-code text-[11px] text-[#E8470A]">
                {c.org} • {c.date}
              </p>
              <div className="mt-4 flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="font-mono-code inline-flex flex-1 items-center justify-center gap-1 border border-white/15 py-1.5 text-xs text-[#EAE4D5] hover:border-[#E8470A]"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c._id, c.title)}
                  className="font-mono-code inline-flex flex-1 items-center justify-center gap-1 border border-rose-500/30 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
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
