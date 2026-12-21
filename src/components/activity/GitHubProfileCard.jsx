import { useState } from "react";
import {
  ArrowUpRight,
  Github,
  MapPin,
  Users,
  BookMarked,
  Clock,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import {
  GITHUB_PROFILE_URL,
  formatAbsoluteDate,
  formatRelativeTime,
  getSafeExternalHttpUrl,
} from "../../utils/developerActivity";

export default function GitHubProfileCard({
  data,
  isLoading,
  isError,
  error,
  onRetry,
  apiConfigured,
  isOnline,
}) {
  const [avatarBroken, setAvatarBroken] = useState(false);

  if (!apiConfigured) {
    return (
      <section aria-label="GitHub profile" className="studio-panel p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#E8470A]">
              <Github className="h-7 w-7" />
            </div>
            <div>
              <p className="font-mono-code text-[11px] tracking-[0.18em] text-[#E8470A] uppercase">
                GitHub Profile
              </p>
              <h2 className="font-display mt-1 text-2xl font-black text-[#EAE4D5]">
                @naresh043
              </h2>
              <p className="mt-1 max-w-xl text-xs text-[#EAE4D5]/70">
                Live GitHub metrics load through the portfolio backend API.
                Configure{" "}
                <code className="font-mono-code text-[#EAE4D5]">
                  VITE_API_URL
                </code>{" "}
                to view refreshed profile statistics here.
              </p>
            </div>
          </div>

          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-code inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#a83004]"
          >
            View GitHub Profile
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    );
  }

  if (isLoading && !data) {
    return (
      <section
        aria-label="Loading GitHub profile"
        aria-busy="true"
        className="studio-panel p-5 sm:p-6"
      >
        <div className="flex animate-pulse flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-20 w-20 shrink-0 rounded-xl bg-white/10" />
          <div className="flex-1 space-y-2.5">
            <div className="h-3 w-28 rounded bg-white/10" />
            <div className="h-7 w-56 rounded bg-white/10" />
            <div className="h-4 w-full max-w-md rounded bg-white/10" />
          </div>
          <div className="h-11 w-44 rounded bg-white/10" />
        </div>
      </section>
    );
  }

  if (isError && !data) {
    return (
      <section
        role="alert"
        className="studio-panel border-rose-500/35 bg-rose-500/[0.06] p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#EAE4D5]">
                GitHub Profile Unavailable
              </h2>
              <p className="mt-1 text-xs text-rose-200/85">
                {!isOnline
                  ? "You are offline and no cached profile snapshot is available."
                  : error?.response?.data?.message ||
                    error?.message ||
                    "Could not reach the GitHub API through the backend."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRetry}
              className="font-mono-code inline-flex min-h-[44px] items-center gap-2 border border-white/20 bg-white/[0.03] px-4 py-2 text-xs text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[44px] items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase transition hover:bg-[#a83004]"
            >
              Open GitHub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  const profile = data?.profile;
  if (!profile) return null;

  const profileUrl =
    getSafeExternalHttpUrl(profile.htmlUrl) || GITHUB_PROFILE_URL;
  const avatarUrl = !avatarBroken
    ? getSafeExternalHttpUrl(profile.avatarUrl)
    : "";

  return (
    <section
      aria-label="GitHub profile overview"
      className="studio-panel relative overflow-hidden p-5 sm:p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`${profile.name || profile.login} GitHub avatar`}
              onError={() => setAvatarBroken(true)}
              className="h-20 w-20 shrink-0 rounded-xl border border-[#E8470A]/40 bg-[#141414] object-cover"
              loading="eager"
              decoding="async"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#E8470A]/40 bg-[#141414] text-[#E8470A]">
              <Github className="h-9 w-9" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono-code text-[11px] tracking-[0.2em] text-[#E8470A] uppercase">
                GitHub // @{profile.login}
              </p>
              {data?.isStale && (
                <span className="font-mono-code rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] tracking-wider text-amber-300 uppercase">
                  Cached Data
                </span>
              )}
            </div>

            <h2 className="font-display mt-1 text-3xl font-black text-[#EAE4D5] sm:text-4xl">
              {profile.name}
            </h2>

            {profile.bio && (
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#EAE4D5]/75">
                {profile.bio}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-code text-[11px] text-[#EAE4D5]/65">
              {profile.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#E8470A]" />
                  {profile.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <BookMarked className="h-3.5 w-3.5 text-[#E8470A]" />
                {profile.publicRepos} public repos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[#E8470A]" />
                {profile.followers} followers • {profile.following} following
              </span>
              {data?.fetchedAt && (
                <time
                  dateTime={data.fetchedAt}
                  title={`Fetched ${formatAbsoluteDate(data.fetchedAt, true)}`}
                  className="inline-flex items-center gap-1.5"
                >
                  <Clock className="h-3.5 w-3.5 text-[#EAE4D5]/50" />
                  Updated {formatRelativeTime(data.fetchedAt)}
                </time>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-code inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#a83004]"
          >
            <Github className="h-4 w-4" />
            View GitHub Profile
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
