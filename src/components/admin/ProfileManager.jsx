import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import { useProfile } from "../../hooks/usePortfolioData";
import MediaDropzone from "./MediaDropzone";

function deriveSocialHandle(id, url, fallbackHandle = "") {
  try {
    const parsed = new URL(url.trim());
    const path = parsed.pathname.replace(/^\/+|\/+$/g, "");
    if (!path) return fallbackHandle || parsed.hostname;
    if (id === "linkedin") return path;
    if (id === "github" || id === "instagram" || id === "x") {
      const seg = path.split("/")[0];
      return seg ? `@${seg.replace(/^@/, "")}` : fallbackHandle;
    }
    if (id === "whatsapp") return fallbackHandle || path;
    return fallbackHandle || path;
  } catch {
    return fallbackHandle;
  }
}

function ProfileForm({ currentProfile, onSaved }) {
  const existingSocials = currentProfile.socialLinks || [];
  const getSocialUrl = (id, fallback) => {
    const found = existingSocials.find((s) => s.id === id)?.url;
    if (!found || (id === "instagram" && /_mr\.naresh/i.test(found))) {
      return fallback;
    }
    return found;
  };

  const [form, setForm] = useState({
    fullName: currentProfile.fullName || "",
    brandName: currentProfile.brandName || "Naresh Sanjeev",
    role: currentProfile.role || "MERN Stack Developer",
    availability: currentProfile.availability || "",
    location: currentProfile.location || "",
    expertise: currentProfile.expertise || "",
    email: currentProfile.email || "",
    phone: currentProfile.phone || "",
    tagline: currentProfile.tagline || "",
    summary: currentProfile.summary || "",
    resumeUrl: currentProfile.resumeUrl || "/nareshresume.pdf",
    resumePublicId: currentProfile.resumePublicId || "",
    avatarUrl: currentProfile.avatarUrl || "",
    avatarPublicId: currentProfile.avatarPublicId || "",
    professionsCsv: (currentProfile.professions || []).join(", "),
    highlights: Array.isArray(currentProfile.highlights)
      ? currentProfile.highlights
      : [],
    githubUrl: getSocialUrl("github", "https://github.com/naresh043"),
    linkedinUrl: getSocialUrl(
      "linkedin",
      "https://www.linkedin.com/in/nareshsanjeev"
    ),
    whatsappUrl: getSocialUrl("whatsapp", "https://wa.me/919703328790"),
    instagramUrl: getSocialUrl(
      "instagram",
      "https://www.instagram.com/nareshsanjeev07"
    ),
    xUrl: getSocialUrl("x", "https://x.com/nareshsanjeev07"),
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const mergedSocials = [
        ...existingSocials.filter(
          (s) =>
            !["github", "linkedin", "whatsapp", "instagram", "x"].includes(s.id)
        ),
      ];
      if (form.githubUrl.trim()) {
        mergedSocials.push({
          id: "github",
          title: "GitHub",
          handle: deriveSocialHandle("github", form.githubUrl, "@github"),
          url: form.githubUrl.trim(),
          img: "/github.png",
        });
      }
      if (form.linkedinUrl.trim()) {
        mergedSocials.push({
          id: "linkedin",
          title: "LinkedIn",
          handle: deriveSocialHandle("linkedin", form.linkedinUrl, "linkedin"),
          url: form.linkedinUrl.trim(),
          img: "/linkedin.png",
        });
      }
      if (form.whatsappUrl.trim()) {
        mergedSocials.push({
          id: "whatsapp",
          title: "WhatsApp",
          handle:
            form.phone.trim() ||
            deriveSocialHandle("whatsapp", form.whatsappUrl),
          url: form.whatsappUrl.trim(),
          img: "/whatsapp.png",
        });
      }
      if (form.instagramUrl.trim()) {
        mergedSocials.push({
          id: "instagram",
          title: "Instagram",
          handle: deriveSocialHandle(
            "instagram",
            form.instagramUrl,
            "@instagram"
          ),
          url: form.instagramUrl.trim(),
          img: "/insta.png",
        });
      }
      if (form.xUrl.trim()) {
        mergedSocials.push({
          id: "x",
          title: "X",
          handle: deriveSocialHandle("x", form.xUrl, "@x"),
          url: form.xUrl.trim(),
          img: "",
        });
      }

      const updated = await adminApi.updateProfile({
        fullName: form.fullName,
        brandName: form.brandName,
        role: form.role,
        availability: form.availability,
        location: form.location,
        expertise: form.expertise,
        email: form.email,
        phone: form.phone,
        tagline: form.tagline,
        summary: form.summary,
        resumeUrl: form.resumeUrl,
        resumePublicId: form.resumePublicId,
        avatarUrl: form.avatarUrl,
        avatarPublicId: form.avatarPublicId,
        portfolioUrl: currentProfile.portfolioUrl || "",
        professions: form.professionsCsv
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean),
        highlights: (form.highlights || []).filter(
          (h) => h.label?.trim() && h.value?.trim()
        ),
        socialLinks: mergedSocials,
      });
      if (!updated?._id) {
        throw new Error("Profile was not saved by backend API.");
      }
      await onSaved();
      toast.success("Profile & Resume settings updated");
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
          PROFILE &amp; RESUME CV
        </h2>
        <p className="text-xs text-[#EAE4D5]/60">
          Update availability status, location, contact info, avatar photo, and
          Resume PDF live across the portfolio.
        </p>
      </div>

      <div className="studio-panel space-y-4 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="prof-fullname"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Full Name
            </label>
            <input
              id="prof-fullname"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-role"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Primary Role
            </label>
            <input
              id="prof-role"
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-availability"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Availability Status
            </label>
            <input
              id="prof-availability"
              required
              value={form.availability}
              onChange={(e) =>
                setForm({ ...form, availability: e.target.value })
              }
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-email"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Email
            </label>
            <input
              id="prof-email"
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-phone"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Phone
            </label>
            <input
              id="prof-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-location"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Location
            </label>
            <input
              id="prof-location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prof-tagline"
            className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
          >
            Hero Tagline
          </label>
          <input
            id="prof-tagline"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />
        </div>

        <div>
          <label
            htmlFor="prof-summary"
            className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
          >
            Executive Summary
          </label>
          <textarea
            id="prof-summary"
            required
            rows={3}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="prof-github"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              GitHub URL
            </label>
            <input
              id="prof-github"
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-linkedin"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              LinkedIn URL
            </label>
            <input
              id="prof-linkedin"
              type="url"
              value={form.linkedinUrl}
              onChange={(e) =>
                setForm({ ...form, linkedinUrl: e.target.value })
              }
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-whatsapp"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              WhatsApp URL
            </label>
            <input
              id="prof-whatsapp"
              type="url"
              value={form.whatsappUrl}
              onChange={(e) =>
                setForm({ ...form, whatsappUrl: e.target.value })
              }
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-instagram"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Instagram URL
            </label>
            <input
              id="prof-instagram"
              type="url"
              placeholder="https://www.instagram.com/nareshsanjeev07"
              value={form.instagramUrl}
              onChange={(e) =>
                setForm({ ...form, instagramUrl: e.target.value })
              }
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-x"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              X (Twitter) URL
            </label>
            <input
              id="prof-x"
              type="url"
              placeholder="https://x.com/nareshsanjeev07"
              value={form.xUrl}
              onChange={(e) => setForm({ ...form, xUrl: e.target.value })}
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
          <div>
            <label
              htmlFor="prof-professions"
              className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/70 uppercase"
            >
              Professions (comma-sep)
            </label>
            <input
              id="prof-professions"
              value={form.professionsCsv}
              onChange={(e) =>
                setForm({ ...form, professionsCsv: e.target.value })
              }
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
          </div>
        </div>

        {/* Profile Highlights */}
        <div className="space-y-2 border border-white/10 bg-black/25 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] text-[#E8470A] uppercase">
              Key Highlights ({(form.highlights || []).length})
            </span>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  highlights: [
                    ...(prev.highlights || []),
                    { label: "", value: "" },
                  ],
                }))
              }
              className="font-mono-code border border-white/15 px-2.5 py-1 text-[10px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
            >
              + Add Highlight
            </button>
          </div>
          {(form.highlights || []).map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                aria-label={`Highlight ${idx + 1} label`}
                placeholder="Label (e.g. Internship)"
                value={item.label}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    highlights: prev.highlights.map((h, i) =>
                      i === idx ? { ...h, label: e.target.value } : h
                    ),
                  }))
                }
                className="border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-[#EAE4D5] sm:col-span-5"
              />
              <input
                aria-label={`Highlight ${idx + 1} value`}
                placeholder="Value (e.g. AlterSquare 5 Mos)"
                value={item.value}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    highlights: prev.highlights.map((h, i) =>
                      i === idx ? { ...h, value: e.target.value } : h
                    ),
                  }))
                }
                className="border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-[#EAE4D5] sm:col-span-6"
              />
              <button
                type="button"
                aria-label={`Remove highlight ${idx + 1}`}
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    highlights: prev.highlights.filter((_, i) => i !== idx),
                  }))
                }
                className="font-mono-code border border-rose-500/30 px-2 py-1 text-xs text-rose-400 sm:col-span-1"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <MediaDropzone
            folder="resume"
            acceptType="pdf"
            label="Resume PDF (Cloudinary)"
            value={form.resumeUrl}
            onUploaded={({ url, publicId }) =>
              setForm((prev) => ({
                ...prev,
                resumeUrl: url,
                resumePublicId: publicId,
              }))
            }
            onClear={() =>
              setForm((prev) => ({
                ...prev,
                resumeUrl: "/nareshresume.pdf",
                resumePublicId: "",
              }))
            }
          />

          <MediaDropzone
            folder="avatar"
            acceptType="image"
            label="Portrait Photo (optional override)"
            value={form.avatarUrl}
            onUploaded={({ url, publicId }) =>
              setForm((prev) => ({
                ...prev,
                avatarUrl: url,
                avatarPublicId: publicId,
              }))
            }
            onClear={() =>
              setForm((prev) => ({
                ...prev,
                avatarUrl: "",
                avatarPublicId: "",
              }))
            }
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="font-mono-code inline-flex cursor-pointer items-center gap-2 bg-[#c83a06] px-5 py-2.5 text-xs font-semibold text-white uppercase hover:bg-[#a83004] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Profile &amp; CV
        </button>
      </div>
    </form>
  );
}

export default function ProfileManager() {
  const queryClient = useQueryClient();
  const fallbackProfile = useProfile();

  const {
    data: dbProfile,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-profile"],
    queryFn: adminApi.getProfile,
  });

  if (isLoading) {
    return (
      <div className="py-10 text-center text-sm text-[#EAE4D5]/65">
        Loading profile settings...
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="studio-panel space-y-3 border-rose-500/40 bg-rose-500/10 p-6 text-center"
      >
        <p className="text-sm text-rose-200">
          Could not load live profile from the API. Editing is paused to avoid
          overwriting database values with static fallback data.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="font-mono-code bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
        >
          Retry
        </button>
      </div>
    );
  }

  const activeProfile = dbProfile || fallbackProfile;
  const formKey = `${activeProfile?._id || "static"}-${activeProfile?.updatedAt || ""}`;

  const handleSaved = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-profile"] }),
      queryClient.invalidateQueries({ queryKey: ["portfolio-snapshot"] }),
    ]);
  };

  return (
    <ProfileForm
      key={formKey}
      currentProfile={activeProfile}
      onSaved={handleSaved}
    />
  );
}
