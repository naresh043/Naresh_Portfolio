import { useMemo, useState } from "react";
import {
  Archive,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircleDot,
  ExternalLink,
  FolderGit2,
  GitFork,
  Github,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  GITHUB_PROFILE_URL,
  formatAbsoluteDate,
  formatRelativeTime,
  getLanguageColor,
  getSafeExternalHttpUrl,
} from "../../utils/developerActivity";

function RepoCard({ repo, compact = false }) {
  const repoUrl = getSafeExternalHttpUrl(repo.htmlUrl);
  const demoUrl = getSafeExternalHttpUrl(repo.homepage);
  const description =
    repo.customDescription || repo.description || "No description provided.";
  const topics = Array.isArray(repo.topics) ? repo.topics.slice(0, 4) : [];

  return (
    <article
      className={`studio-panel flex h-full flex-col justify-between p-5 transition hover:border-[#E8470A]/45 ${
        repo.isFeatured ? "border-[#E8470A]/30" : ""
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {repo.isFeatured && (
              <span className="font-mono-code inline-flex items-center gap-1 rounded border border-[#E8470A]/50 bg-[#E8470A]/15 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-[#EAE4D5] uppercase">
                <Sparkles className="h-2.5 w-2.5 text-[#E8470A]" />
                {repo.customLabel || "Featured"}
              </span>
            )}
            {repo.archived && (
              <span className="font-mono-code inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[9px] tracking-wider text-amber-300 uppercase">
                <Archive className="h-2.5 w-2.5" />
                Archived
              </span>
            )}
            {repo.fork && (
              <span className="font-mono-code rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[9px] tracking-wider text-[#EAE4D5]/70 uppercase">
                Fork
              </span>
            )}
          </div>
          {repo.visibility && (
            <span className="font-mono-code text-[9px] tracking-widest text-[#EAE4D5]/45 uppercase">
              {repo.visibility}
            </span>
          )}
        </div>

        <h3 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#EAE4D5] break-words">
          {repo.name}
        </h3>

        <p
          className={`mt-1.5 text-xs leading-relaxed text-[#EAE4D5]/70 ${
            compact ? "line-clamp-2" : "line-clamp-3"
          }`}
        >
          {description}
        </p>

        {topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {topics.map((topic) => (
              <span
                key={topic}
                className="font-mono-code rounded border border-white/10 bg-black/40 px-2 py-0.5 text-[10px] text-[#EAE4D5]/65"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3 border-t border-white/[0.08] pt-3.5">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono-code text-[11px] text-[#EAE4D5]/65">
          {repo.language && (
            <span className="inline-flex items-center gap-1.5 text-[#EAE4D5]/85">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full border border-white/15"
                style={{ backgroundColor: getLanguageColor(repo.language) }}
              />
              {repo.language}
            </span>
          )}
          <span
            aria-label={`${repo.stars} stars`}
            className="inline-flex items-center gap-1"
          >
            <Star className="h-3.5 w-3.5 text-[#E8470A]" />
            {repo.stars}
          </span>
          <span
            aria-label={`${repo.forks} forks`}
            className="inline-flex items-center gap-1"
          >
            <GitFork className="h-3.5 w-3.5 text-[#EAE4D5]/60" />
            {repo.forks}
          </span>
          {!compact && (
            <span
              aria-label={`${repo.openIssues} open issues`}
              className="inline-flex items-center gap-1"
            >
              <CircleDot className="h-3.5 w-3.5 text-[#EAE4D5]/55" />
              {repo.openIssues}
            </span>
          )}
          {repo.updatedAt && (
            <time
              dateTime={repo.updatedAt}
              title={`Last updated ${formatAbsoluteDate(repo.updatedAt, true)}`}
              className="ml-auto text-[10px] text-[#EAE4D5]/55"
            >
              {formatRelativeTime(repo.updatedAt)}
            </time>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {repoUrl && (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[10px] font-semibold tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A] hover:text-white"
            >
              <Github className="h-3.5 w-3.5 text-[#E8470A]" />
              Source
            </a>
          )}
          {demoUrl && (
            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 bg-[#c83a06] px-3 py-1.5 text-[10px] font-semibold tracking-wider text-white uppercase transition hover:bg-[#a83004]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Live Demo
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

const INITIAL_VISIBLE_REPOS = 6;
const REPOS_PER_STEP = 6;

export default function RepositoryShowcase({
  data,
  isLoading,
  isError,
  error,
  onRetry,
  apiConfigured,
  isOnline,
}) {
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("All");
  const [sortBy, setSortBy] = useState("updated");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [hideForks, setHideForks] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_REPOS);

  const allRepos = useMemo(
    () => data?.repositories || [],
    [data?.repositories]
  );
  const featuredRepos = useMemo(
    () => data?.featuredRepositories || [],
    [data?.featuredRepositories]
  );

  const availableLanguages = useMemo(() => {
    const set = new Set();
    allRepos.forEach((r) => {
      if (r.language) set.add(r.language);
    });
    return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [allRepos]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allRepos.filter((repo) => {
      if (featuredOnly && !repo.isFeatured) return false;
      if (hideForks && repo.fork) return false;
      if (language !== "All" && repo.language !== language) return false;
      if (q) {
        const hay =
          `${repo.name} ${repo.description || ""} ${repo.customDescription || ""} ${repo.customLabel || ""} ${(repo.topics || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === "stars") {
        return (
          b.stars - a.stars ||
          String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))
        );
      }
      if (sortBy === "forks") {
        return b.forks - a.forks || b.stars - a.stars;
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      // default: recently updated
      return String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
    });
  }, [allRepos, featuredOnly, hideForks, language, search, sortBy]);

  const visibleRepos = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const displayedCount = visibleRepos.length;
  const hasMoreRepos = displayedCount < filtered.length;
  const canShowLess =
    filtered.length > INITIAL_VISIBLE_REPOS &&
    visibleCount > INITIAL_VISIBLE_REPOS;
  const remainingCount = Math.max(0, filtered.length - displayedCount);

  const hasFilters =
    Boolean(search.trim()) ||
    language !== "All" ||
    sortBy !== "updated" ||
    featuredOnly ||
    hideForks;

  const resetVisibleCount = () => setVisibleCount(INITIAL_VISIBLE_REPOS);

  const clearFilters = () => {
    setSearch("");
    setLanguage("All");
    setSortBy("updated");
    setFeaturedOnly(false);
    setHideForks(false);
    resetVisibleCount();
  };

  return (
    <div className="space-y-10">
      {/* Featured Repositories Strip */}
      {featuredRepos.length > 0 && (
        <section aria-labelledby="featured-repos-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono-code flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-[#E8470A] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Curated Selection
              </p>
              <h2
                id="featured-repos-heading"
                className="font-display mt-1 text-3xl font-black text-[#EAE4D5]"
              >
                FEATURED REPOSITORIES
              </h2>
            </div>
            <span className="font-mono-code text-[11px] text-[#EAE4D5]/60">
              {featuredRepos.length} curated via Admin CMS
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featuredRepos.map((repo) => (
              <RepoCard key={`featured-${repo.id}`} repo={repo} compact />
            ))}
          </div>
        </section>
      )}

      {/* Full Repository Showcase */}
      <section aria-labelledby="all-repos-heading" className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-[#E8470A] uppercase">
              <FolderGit2 className="h-3.5 w-3.5" />
              GitHub Archive
            </p>
            <h2
              id="all-repos-heading"
              className="font-display mt-1 text-3xl font-black text-[#EAE4D5]"
            >
              REPOSITORY SHOWCASE
            </h2>
          </div>

          {data?.fetchedAt && (
            <time
              dateTime={data.fetchedAt}
              title={`Fetched ${formatAbsoluteDate(data.fetchedAt, true)}`}
              className="font-mono-code text-[10px] text-[#EAE4D5]/60"
            >
              {data.isStale ? "Cached" : "Updated"}{" "}
              {formatRelativeTime(data.fetchedAt)} • Showing {displayedCount} of{" "}
              {filtered.length}{" "}
              {filtered.length === 1 ? "repository" : "repositories"}
              {filtered.length < allRepos.length
                ? ` (${allRepos.length} total)`
                : ""}
            </time>
          )}
        </div>

        {!apiConfigured ? (
          <div className="studio-panel flex flex-col justify-between gap-3 p-6 sm:flex-row sm:items-center">
            <p className="text-xs text-[#EAE4D5]/70">
              Live repository metadata loads via the Express backend to respect
              GitHub rate limits. Browse all public repositories directly on
              GitHub.
            </p>
            <a
              href={`${GITHUB_PROFILE_URL}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[44px] shrink-0 items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
            >
              Browse Repos <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : isLoading && allRepos.length === 0 ? (
          <div
            aria-busy="true"
            aria-label="Loading GitHub repositories"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="studio-panel h-56 animate-pulse bg-white/[0.03]"
              />
            ))}
          </div>
        ) : isError && allRepos.length === 0 ? (
          <div
            role="alert"
            className="studio-panel flex flex-col justify-between gap-4 border-rose-500/35 bg-rose-500/[0.06] p-6 sm:flex-row sm:items-center"
          >
            <p className="text-xs text-rose-200">
              {!isOnline
                ? "Offline — repository showcase requires an internet connection or cached snapshot."
                : error?.response?.data?.message ||
                  error?.message ||
                  "Unable to load GitHub repositories."}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="font-mono-code inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border border-white/20 px-4 py-2 text-xs text-[#EAE4D5] uppercase hover:border-[#E8470A]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Search & Filter Controls */}
            <div className="studio-panel space-y-3 p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="relative md:col-span-5">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#EAE4D5]/45" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      resetVisibleCount();
                    }}
                    aria-label="Search repositories by name, description, or topic"
                    placeholder="Search repositories..."
                    className="min-h-[44px] w-full border border-white/15 bg-black/50 pr-3 pl-9 text-sm text-[#EAE4D5] outline-none placeholder:text-[#EAE4D5]/40 focus:border-[#E8470A]"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    aria-label="Filter by programming language"
                    value={language}
                    onChange={(e) => {
                      setLanguage(e.target.value);
                      resetVisibleCount();
                    }}
                    className="min-h-[44px] w-full border border-white/15 bg-black/50 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                  >
                    {availableLanguages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang === "All" ? "All Languages" : lang}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <select
                    aria-label="Sort repositories"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      resetVisibleCount();
                    }}
                    className="min-h-[44px] w-full border border-white/15 bg-black/50 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                  >
                    <option value="updated">Sort: Recently Updated</option>
                    <option value="stars">Sort: Most Stars</option>
                    <option value="forks">Sort: Most Forks</option>
                    <option value="name">Sort: Name (A–Z)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={featuredOnly}
                    onClick={() => {
                      setFeaturedOnly((prev) => !prev);
                      resetVisibleCount();
                    }}
                    className={`font-mono-code inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1 text-[10px] font-semibold tracking-wider uppercase transition ${
                      featuredOnly
                        ? "border-[#E8470A] bg-[#c83a06] text-white"
                        : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/35"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    Featured Only
                  </button>
                  <button
                    type="button"
                    aria-pressed={hideForks}
                    onClick={() => {
                      setHideForks((prev) => !prev);
                      resetVisibleCount();
                    }}
                    className={`font-mono-code inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1 text-[10px] font-semibold tracking-wider uppercase transition ${
                      hideForks
                        ? "border-[#E8470A] bg-[#c83a06] text-white"
                        : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/35"
                    }`}
                  >
                    <GitFork className="h-3 w-3" />
                    Hide Forks
                  </button>
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-mono-code inline-flex min-h-[38px] items-center gap-1 border border-white/15 px-3 py-1 text-[10px] text-[#EAE4D5]/80 uppercase transition hover:border-[#E8470A] hover:text-white"
                  >
                    <X className="h-3 w-3 text-[#E8470A]" />
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="studio-panel space-y-3 p-10 text-center">
                <p className="text-sm text-[#EAE4D5]/75">
                  {allRepos.length === 0
                    ? "No public repositories were returned from GitHub."
                    : "No repositories match your current search or filter criteria."}
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div
                  id="repository-showcase-grid"
                  className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                >
                  {visibleRepos.map((repo) => (
                    <RepoCard key={repo.id} repo={repo} />
                  ))}
                </div>

                {/* Display Count & Progressive Expansion Controls */}
                <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row">
                  <p
                    aria-live="polite"
                    className="font-mono-code text-[11px] text-[#EAE4D5]/70"
                  >
                    Showing {displayedCount} of {filtered.length}{" "}
                    {filtered.length === 1 ? "repository" : "repositories"}
                    {filtered.length < allRepos.length
                      ? ` (filtered from ${allRepos.length} total)`
                      : ""}
                  </p>

                  {(hasMoreRepos || canShowLess) && (
                    <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end">
                      {hasMoreRepos && (
                        <button
                          type="button"
                          aria-controls="repository-showcase-grid"
                          onClick={() =>
                            setVisibleCount((prev) =>
                              Math.min(prev + REPOS_PER_STEP, filtered.length)
                            )
                          }
                          className="font-mono-code inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#a83004] sm:flex-initial"
                        >
                          <ChevronDown className="h-4 w-4" />
                          Show More Repositories
                          <span className="text-[10px] text-white/80">
                            (+{Math.min(REPOS_PER_STEP, remainingCount)})
                          </span>
                        </button>
                      )}

                      {canShowLess && (
                        <button
                          type="button"
                          aria-controls="repository-showcase-grid"
                          onClick={() => {
                            resetVisibleCount();
                            document
                              .getElementById("all-repos-heading")
                              ?.scrollIntoView({
                                behavior: window.matchMedia?.(
                                  "(prefers-reduced-motion: reduce)"
                                ).matches
                                  ? "auto"
                                  : "smooth",
                                block: "start",
                              });
                          }}
                          className="font-mono-code inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-white/20 bg-white/[0.03] px-4 py-2 text-xs font-semibold tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A] hover:text-white sm:flex-initial"
                        >
                          <ChevronUp className="h-4 w-4 text-[#E8470A]" />
                          Show Less
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
