import { useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Linkedin,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  LINKEDIN_CATEGORIES,
  LINKEDIN_PROFILE_URL,
  formatAbsoluteDate,
  getSafeExternalHttpUrl,
} from "../../utils/developerActivity";

function UpdateCard({ item }) {
  const [brokenImage, setBrokenImage] = useState(false);
  const postUrl = getSafeExternalHttpUrl(item.externalUrl);
  const imgUrl = !brokenImage ? getSafeExternalHttpUrl(item.imageUrl) : "";

  return (
    <article
      className={`studio-panel flex h-full flex-col justify-between overflow-hidden transition hover:border-[#E8470A]/45 ${
        item.isFeatured ? "border-[#E8470A]/35" : ""
      }`}
    >
      <div>
        {imgUrl && (
          <div className="aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#141414]">
            <img
              src={imgUrl}
              alt={item.title || `LinkedIn ${item.category} update`}
              onError={() => setBrokenImage(true)}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {item.isFeatured && (
                <span className="font-mono-code inline-flex items-center gap-1 rounded border border-[#E8470A]/50 bg-[#E8470A]/15 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-[#EAE4D5] uppercase">
                  <Sparkles className="h-2.5 w-2.5 text-[#E8470A]" />
                  Featured
                </span>
              )}
              <span className="font-mono-code rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[10px] tracking-wider text-[#EAE4D5]/80 uppercase">
                {item.category}
              </span>
            </div>

            {item.publishedAt && (
              <time
                dateTime={item.publishedAt}
                className="font-mono-code inline-flex items-center gap-1 text-[10px] text-[#EAE4D5]/55"
              >
                <Calendar className="h-3 w-3 text-[#EAE4D5]/45" />
                {formatAbsoluteDate(item.publishedAt)}
              </time>
            )}
          </div>

          {item.title && (
            <h3 className="font-display text-2xl font-bold leading-tight text-[#EAE4D5]">
              {item.title}
            </h3>
          )}

          <p className="text-sm leading-relaxed whitespace-pre-line text-[#EAE4D5]/75">
            {item.content}
          </p>
        </div>
      </div>

      <div className="border-t border-white/[0.08] px-5 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono-code text-[10px] tracking-wider text-[#EAE4D5]/50 uppercase">
            Curated Update
          </span>
          {postUrl && (
            <a
              href={postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[40px] items-center gap-1.5 bg-[#c83a06] px-3.5 py-1.5 text-[10px] font-semibold tracking-wider text-white uppercase transition hover:bg-[#a83004]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              View on LinkedIn
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function LinkedInUpdatesSection({
  updates,
  profile,
  category,
  onCategoryChange,
  isLoading,
  isError,
  error,
  onRetry,
  apiConfigured,
  isOnline,
}) {
  const linkedInSocial = (profile?.socialLinks || []).find(
    (s) => s.id === "linkedin"
  );
  const profileUrl =
    getSafeExternalHttpUrl(linkedInSocial?.url) || LINKEDIN_PROFILE_URL;

  const filterOptions = ["All", ...LINKEDIN_CATEGORIES];

  return (
    <section aria-labelledby="linkedin-updates-heading" className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-code flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-[#E8470A] uppercase">
            <Linkedin className="h-3.5 w-3.5" />
            Portfolio-Curated Updates
          </p>
          <h2
            id="linkedin-updates-heading"
            className="font-display mt-1 text-3xl font-black text-[#EAE4D5] sm:text-4xl"
          >
            LINKEDIN <span className="text-[#E8470A]">UPDATES</span>
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-[#EAE4D5]/65">
            Selected professional milestones curated manually through the Admin
            CMS and linked to authentic LinkedIn posts (not a scraped or
            synchronized live feed).
          </p>
        </div>
      </div>

      {/* LinkedIn Profile Identity Card */}
      <div className="studio-panel flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#E8470A]/40 bg-[#E8470A]/10 text-[#E8470A]">
            <Linkedin className="h-6 w-6" />
          </div>
          <div>
            <p className="font-mono-code text-[10px] tracking-[0.18em] text-[#E8470A] uppercase">
              LinkedIn Profile // {linkedInSocial?.handle || "in/nareshsanjeev"}
            </p>
            <h3 className="font-display mt-0.5 text-2xl font-black text-[#EAE4D5]">
              {profile?.brandName || "Naresh Sanjeev"}
            </h3>
            <p className="text-xs text-[#EAE4D5]/70">
              {profile?.role || "MERN Stack Developer"} • Connect for
              engineering roles, collaboration, and project updates.
            </p>
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono-code inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#a83004]"
        >
          Connect on LinkedIn
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter LinkedIn updates by category"
        className="flex flex-wrap gap-1.5"
      >
        {filterOptions.map((opt) => {
          const active = category === opt;
          return (
            <button
              key={opt}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(opt)}
              className={`font-mono-code min-h-[38px] border px-3 py-1 text-[10px] font-semibold tracking-wider uppercase transition ${
                active
                  ? "border-[#E8470A] bg-[#c83a06] text-white"
                  : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/35 hover:text-white"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {!apiConfigured ? (
        <div className="studio-panel flex flex-col justify-between gap-3 p-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#EAE4D5]/70">
            Curated LinkedIn updates are stored in MongoDB and served through
            the backend API. View recent posts directly on LinkedIn.
          </p>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-code inline-flex min-h-[42px] shrink-0 items-center gap-1.5 border border-white/15 px-3.5 py-2 text-[11px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
          >
            Open LinkedIn{" "}
            <ArrowUpRight className="h-3.5 w-3.5 text-[#E8470A]" />
          </a>
        </div>
      ) : isLoading && updates.length === 0 ? (
        <div
          aria-busy="true"
          aria-label="Loading curated LinkedIn updates"
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {[0, 1].map((i) => (
            <div
              key={i}
              className="studio-panel h-48 animate-pulse bg-white/[0.03]"
            />
          ))}
        </div>
      ) : isError && updates.length === 0 ? (
        <div
          role="alert"
          className="studio-panel flex flex-col justify-between gap-4 border-rose-500/35 bg-rose-500/[0.06] p-6 sm:flex-row sm:items-center"
        >
          <p className="text-xs text-rose-200">
            {!isOnline
              ? "Offline — newly published LinkedIn updates require an internet connection."
              : error?.response?.data?.message ||
                error?.message ||
                "Unable to load curated LinkedIn updates."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="font-mono-code inline-flex min-h-[42px] shrink-0 items-center gap-1.5 border border-white/20 px-4 py-2 text-xs text-[#EAE4D5] uppercase hover:border-[#E8470A]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : updates.length === 0 ? (
        <div className="studio-panel flex flex-col items-start justify-between gap-4 p-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#EAE4D5]">
              {category !== "All"
                ? `No published updates in "${category}" yet.`
                : "No curated LinkedIn updates published yet."}
            </p>
            <p className="mt-1 text-xs text-[#EAE4D5]/65">
              Visit LinkedIn directly for the latest professional updates and
              announcements.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {category !== "All" && (
              <button
                type="button"
                onClick={() => onCategoryChange("All")}
                className="font-mono-code min-h-[42px] border border-white/15 px-3.5 py-2 text-[11px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
              >
                Show All
              </button>
            )}
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 bg-[#c83a06] px-4 py-2 text-[11px] font-semibold text-white uppercase hover:bg-[#a83004]"
            >
              View LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {updates.map((item) => (
            <UpdateCard key={item._id || item.externalUrl} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
