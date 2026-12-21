import {
  Activity,
  ArrowUpRight,
  CircleDot,
  Clock,
  FolderPlus,
  GitCommitHorizontal,
  GitFork,
  GitPullRequest,
  Globe,
  MessageSquare,
  RefreshCw,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import {
  GITHUB_PROFILE_URL,
  formatAbsoluteDate,
  formatRelativeTime,
  getSafeExternalHttpUrl,
} from "../../utils/developerActivity";

function getActivityMeta(type) {
  switch (type) {
    case "PushEvent":
      return { icon: GitCommitHorizontal, badge: "PUSH" };
    case "CreateEvent":
      return { icon: FolderPlus, badge: "CREATE" };
    case "DeleteEvent":
      return { icon: Trash2, badge: "DELETE" };
    case "PullRequestEvent":
    case "PullRequestReviewEvent":
      return { icon: GitPullRequest, badge: "PR" };
    case "IssuesEvent":
      return { icon: CircleDot, badge: "ISSUE" };
    case "IssueCommentEvent":
      return { icon: MessageSquare, badge: "COMMENT" };
    case "ReleaseEvent":
      return { icon: Tag, badge: "RELEASE" };
    case "WatchEvent":
      return { icon: Star, badge: "STAR" };
    case "ForkEvent":
      return { icon: GitFork, badge: "FORK" };
    case "PublicEvent":
      return { icon: Globe, badge: "PUBLIC" };
    default:
      return { icon: Activity, badge: "EVENT" };
  }
}

export default function GitHubActivityFeed({
  events,
  fetchedAt,
  isStale,
  retentionNote,
  hasMore,
  isLoading,
  isFetching,
  isError,
  error,
  onRefresh,
  onLoadMore,
  apiConfigured,
  isOnline,
}) {
  return (
    <section
      aria-labelledby="github-activity-heading"
      className="studio-panel p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-code flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-[#E8470A] uppercase">
            <Activity className="h-3.5 w-3.5" />
            Public Events Timeline
          </p>
          <h2
            id="github-activity-heading"
            className="font-display mt-1 text-3xl font-black text-[#EAE4D5]"
          >
            RECENT GITHUB ACTIVITY
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {fetchedAt && (
            <time
              dateTime={fetchedAt}
              title={`Last fetched ${formatAbsoluteDate(fetchedAt, true)}`}
              className="font-mono-code inline-flex items-center gap-1 text-[10px] text-[#EAE4D5]/60"
            >
              <Clock className="h-3 w-3 text-[#EAE4D5]/50" />
              {isStale ? "Cached" : "Updated"} {formatRelativeTime(fetchedAt)}
            </time>
          )}
          {apiConfigured && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isFetching}
              aria-label="Refresh recent GitHub activity"
              className="font-mono-code inline-flex min-h-[40px] items-center gap-1.5 border border-white/15 bg-white/[0.02] px-3 py-1.5 text-[10px] font-semibold tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A] disabled:opacity-50 sm:min-h-0"
            >
              <RefreshCw
                className={`h-3 w-3 text-[#E8470A] ${isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          )}
        </div>
      </div>

      {!apiConfigured ? (
        <div className="mt-5 flex flex-col justify-between gap-3 border border-white/10 bg-black/40 p-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#EAE4D5]/70">
            Configure the portfolio backend API to view cached public GitHub
            events here.
          </p>
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-code inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[11px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
          >
            Open GitHub <ArrowUpRight className="h-3.5 w-3.5 text-[#E8470A]" />
          </a>
        </div>
      ) : isLoading && events.length === 0 ? (
        <div
          aria-busy="true"
          aria-label="Loading GitHub activity"
          className="mt-5 space-y-2.5"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded border border-white/5 bg-white/[0.04]"
            />
          ))}
        </div>
      ) : isError && events.length === 0 ? (
        <div
          role="alert"
          className="mt-5 flex flex-col justify-between gap-3 border border-rose-500/35 bg-rose-500/[0.06] p-4 sm:flex-row sm:items-center"
        >
          <p className="text-xs text-rose-200">
            {!isOnline
              ? "Offline — live GitHub activity requires an internet connection."
              : error?.response?.data?.message ||
                error?.message ||
                "Unable to load public GitHub activity."}
          </p>
          <button
            type="button"
            onClick={onRefresh}
            className="font-mono-code inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-white/20 px-3 py-1.5 text-[11px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="mt-5 flex flex-col items-start justify-between gap-3 border border-white/10 bg-black/40 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#EAE4D5]">
              No recent public events in GitHub&apos;s retained window.
            </p>
            <p className="mt-1 text-xs text-[#EAE4D5]/65">
              Public events expire after GitHub&apos;s retention period. Visit
              the profile for full commit and repository history.
            </p>
          </div>
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-code inline-flex min-h-[44px] shrink-0 items-center gap-1.5 bg-[#c83a06] px-4 py-2 text-[11px] font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            View GitHub <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : (
        <>
          <ol className="mt-5 divide-y divide-white/[0.08] border border-white/10 bg-black/30">
            {events.map((event) => {
              const meta = getActivityMeta(event.type);
              const Icon = meta.icon;
              const safeUrl = getSafeExternalHttpUrl(event.url);
              const relTime = formatRelativeTime(event.createdAt);
              const absTime = formatAbsoluteDate(event.createdAt, true);

              return (
                <li
                  key={event.id}
                  className="flex flex-col gap-3 p-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#E8470A]/30 bg-[#E8470A]/10 text-[#E8470A]"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#EAE4D5]/80 uppercase">
                          {meta.badge}
                        </span>
                        <span className="text-sm font-semibold text-[#EAE4D5]">
                          {event.actionLabel}
                        </span>
                        {event.repoName && (
                          <span className="font-mono-code truncate text-[11px] text-[#E8470A]">
                            {event.repoName}
                          </span>
                        )}
                      </div>
                      {event.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#EAE4D5]/70">
                          {event.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 pl-11 sm:justify-end sm:pl-0">
                    {event.createdAt && (
                      <time
                        dateTime={event.createdAt}
                        title={absTime}
                        className="font-mono-code text-[11px] whitespace-nowrap text-[#EAE4D5]/55"
                      >
                        {relTime}
                      </time>
                    )}
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${event.actionLabel} in ${event.repoName || "GitHub"}`}
                        className="font-mono-code inline-flex min-h-[36px] items-center gap-1 border border-white/15 px-2.5 py-1 text-[10px] text-[#EAE4D5]/80 uppercase transition hover:border-[#E8470A] hover:text-white"
                      >
                        View
                        <ArrowUpRight className="h-3 w-3 text-[#E8470A]" />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="font-mono-code text-[10px] leading-relaxed text-[#EAE4D5]/55">
              {retentionNote ||
                "GitHub public events API retains recent public activity only (~90 days / 300 events) and is cached periodically."}
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={onLoadMore}
                disabled={isFetching}
                className="font-mono-code inline-flex min-h-[40px] shrink-0 items-center justify-center border border-white/20 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A] disabled:opacity-50"
              >
                {isFetching ? "Loading..." : "Load More Events"}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
