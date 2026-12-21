import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import {
  formatAbsoluteDate,
  getLanguageColor,
} from "../../utils/developerActivity";

const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

function buildDraftMap(availableRepos = [], featuredRecords = []) {
  const byId = new Map();
  const byKey = new Map();

  featuredRecords.forEach((rec) => {
    if (rec.githubRepoId) byId.set(Number(rec.githubRepoId), rec);
    byKey.set(
      String(rec.repoKey || `${rec.owner}/${rec.repoName}`).toLowerCase(),
      rec
    );
  });

  const drafts = {};
  availableRepos.forEach((repo) => {
    const key = String(
      repo.fullName || `${repo.owner}/${repo.name}`
    ).toLowerCase();
    const existing = byId.get(Number(repo.id)) || byKey.get(key);
    drafts[key] = {
      owner: repo.owner,
      repoName: repo.name,
      githubRepoId: repo.id ?? null,
      isFeatured: Boolean(existing?.isFeatured),
      isVisible: existing ? existing.isVisible !== false : true,
      displayOrder: existing?.displayOrder ?? 0,
      customLabel: existing?.customLabel || "",
      customDescription: existing?.customDescription || "",
    };
  });
  return drafts;
}

export default function GitHubManager() {
  const queryClient = useQueryClient();
  const [usernameOverride, setUsernameOverride] = useState(null);
  const [draftOverrides, setDraftOverrides] = useState({});
  const [removedUnavailableKeys, setRemovedUnavailableKeys] = useState([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-github-featured"],
    queryFn: adminApi.getGitHubFeatured,
  });

  const username = usernameOverride ?? data?.username ?? "naresh043";

  const baseDrafts = useMemo(
    () => buildDraftMap(data?.availableRepos || [], data?.featuredRepos || []),
    [data?.availableRepos, data?.featuredRepos]
  );

  const drafts = useMemo(() => {
    const merged = { ...baseDrafts };
    Object.entries(draftOverrides).forEach(([key, patch]) => {
      if (merged[key]) {
        merged[key] = { ...merged[key], ...patch };
      } else {
        merged[key] = patch;
      }
    });
    return merged;
  }, [baseDrafts, draftOverrides]);

  const unavailable = useMemo(
    () =>
      (data?.unavailableFeatured || []).filter(
        (item) => !removedUnavailableKeys.includes(item.repoKey)
      ),
    [data?.unavailableFeatured, removedUnavailableKeys]
  );

  const availableRepos = useMemo(
    () => data?.availableRepos || [],
    [data?.availableRepos]
  );

  const filteredRepos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return availableRepos
      .filter((repo) => {
        if (!q) return true;
        return `${repo.name} ${repo.description || ""} ${repo.language || ""}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        const ka = a.fullName.toLowerCase();
        const kb = b.fullName.toLowerCase();
        const da = drafts[ka];
        const db = drafts[kb];
        const featDiff =
          Number(Boolean(db?.isFeatured)) - Number(Boolean(da?.isFeatured));
        if (featDiff !== 0) return featDiff;
        const orderDiff =
          (da?.displayOrder ?? 9999) - (db?.displayOrder ?? 9999);
        if (orderDiff !== 0) return orderDiff;
        return String(b.pushedAt || "").localeCompare(String(a.pushedAt || ""));
      });
  }, [availableRepos, drafts, search]);

  const updateDraft = (repoKey, patch) => {
    setDraftOverrides((prev) => ({
      ...prev,
      [repoKey]: {
        ...baseDrafts[repoKey],
        ...prev[repoKey],
        ...patch,
      },
    }));
  };

  const removeUnavailable = (repoKey) => {
    if (
      !window.confirm(
        `Remove unavailable repository reference "${repoKey}" from saved curation?`
      )
    ) {
      return;
    }
    setRemovedUnavailableKeys((prev) =>
      prev.includes(repoKey) ? prev : [...prev, repoKey]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    if (!GITHUB_USERNAME_RE.test(trimmedUser)) {
      toast.error("Enter a valid GitHub username (letters, digits, hyphens).");
      return;
    }

    // Only persist repositories that have custom curation (featured, hidden, label, custom description, or explicit order)
    const curatedFromAvailable = Object.values(drafts)
      .filter(
        (d) =>
          d.isFeatured ||
          !d.isVisible ||
          Boolean(d.customLabel.trim()) ||
          Boolean(d.customDescription.trim()) ||
          Number(d.displayOrder) > 0
      )
      .map((d) => ({
        owner: d.owner,
        repoName: d.repoName,
        githubRepoId: d.githubRepoId,
        isFeatured: Boolean(d.isFeatured),
        isVisible: d.isVisible !== false,
        displayOrder: Math.max(0, Number.parseInt(d.displayOrder, 10) || 0),
        customLabel: d.customLabel.trim(),
        customDescription: d.customDescription.trim(),
      }));

    // Keep any unavailable refs the admin didn't explicitly remove
    const keptUnavailable = unavailable.map((u) => ({
      owner: u.owner,
      repoName: u.repoName,
      githubRepoId: u.githubRepoId ?? null,
      isFeatured: Boolean(u.isFeatured),
      isVisible: u.isVisible !== false,
      displayOrder: Math.max(0, Number.parseInt(u.displayOrder, 10) || 0),
      customLabel: (u.customLabel || "").trim(),
      customDescription: (u.customDescription || "").trim(),
    }));

    const seen = new Set();
    const merged = [...curatedFromAvailable, ...keptUnavailable].filter((r) => {
      const k = `${r.owner}/${r.repoName}`.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    setSaving(true);
    try {
      await adminApi.saveGitHubFeatured({
        username: trimmedUser,
        repos: merged,
      });
      setUsernameOverride(null);
      setDraftOverrides({});
      setRemovedUnavailableKeys([]);
      toast.success("GitHub showcase settings saved");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-github-featured"] }),
        queryClient.invalidateQueries({ queryKey: ["github-profile"] }),
        queryClient.invalidateQueries({ queryKey: ["github-repositories"] }),
        queryClient.invalidateQueries({ queryKey: ["github-contributions"] }),
        queryClient.invalidateQueries({ queryKey: ["github-activity"] }),
      ]);
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save GitHub configuration"));
    } finally {
      setSaving(false);
    }
  };

  const handleRefreshCache = async () => {
    setRefreshing(true);
    try {
      const res = await adminApi.refreshGitHubCache();
      toast.success(`Cleared ${res.removed || 0} cached GitHub entries`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-github-featured"] }),
        queryClient.invalidateQueries({ queryKey: ["github-profile"] }),
        queryClient.invalidateQueries({ queryKey: ["github-repositories"] }),
        queryClient.invalidateQueries({ queryKey: ["github-contributions"] }),
        queryClient.invalidateQueries({ queryKey: ["github-activity"] }),
      ]);
    } catch (err) {
      toast.error(formatApiError(err, "Failed to refresh cache"));
    } finally {
      setRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-10 text-center text-sm text-[#EAE4D5]/65">
        Loading GitHub showcase configuration...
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
          Could not load GitHub configuration from the API.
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

  const featuredCount = Object.values(drafts).filter(
    (d) => d.isFeatured
  ).length;
  const hiddenCount = Object.values(drafts).filter((d) => !d.isVisible).length;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
            GITHUB SHOWCASE CMS
          </h2>
          <p className="text-xs text-[#EAE4D5]/60">
            Store only stable repository references and portfolio-specific
            metadata; live repository details are fetched from GitHub.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={refreshing}
            onClick={handleRefreshCache}
            className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs text-[#EAE4D5] uppercase hover:border-[#E8470A] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#E8470A] ${refreshing ? "animate-spin" : ""}`}
            />
            Clear Cache
          </button>
          <button
            type="submit"
            disabled={saving}
            className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Showcase
          </button>
        </div>
      </div>

      {/* Config & API diagnostics */}
      <div className="studio-panel grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <label
            htmlFor="gh-username-input"
            className="font-mono-code mb-1.5 block text-[11px] tracking-wider text-[#EAE4D5]/75 uppercase"
          >
            GitHub Username
          </label>
          <input
            id="gh-username-input"
            required
            value={username}
            onChange={(e) => setUsernameOverride(e.target.value)}
            placeholder="naresh043"
            className="min-h-[42px] w-full border border-white/15 bg-black/50 px-3 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />
          <p className="mt-1 font-mono-code text-[10px] text-[#EAE4D5]/55">
            {featuredCount} featured • {hiddenCount} hidden •{" "}
            {availableRepos.length} loaded
          </p>
        </div>

        <div className="flex flex-col justify-center gap-1.5 border-t border-white/10 pt-3 font-mono-code text-xs lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
          <p className="flex items-center gap-2 text-[#EAE4D5]">
            {data?.tokenConfigured ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            )}
            <span>
              Server <code>GITHUB_TOKEN</code>:{" "}
              {data?.tokenConfigured
                ? "Configured (GraphQL Contributions Enabled)"
                : "Not configured (REST only • 60 req/hr limit)"}
            </span>
          </p>
          <p className="text-[11px] text-[#EAE4D5]/60">
            Cache entries: {data?.cacheStats?.size ?? 0} /{" "}
            {data?.cacheStats?.maxEntries ?? 80}
            {data?.rateLimit?.remaining !== null &&
            data?.rateLimit?.remaining !== undefined
              ? ` • Rate limit: ${data.rateLimit.remaining}/${data.rateLimit.limit} remaining${data.rateLimit.resetAt ? ` (resets ${formatAbsoluteDate(data.rateLimit.resetAt, true)})` : ""}`
              : ""}
          </p>
        </div>
      </div>

      {data?.githubError && (
        <div
          role="alert"
          className="border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200"
        >
          Live GitHub fetch warning: {data.githubError}. Saved curation
          references are preserved below.
        </div>
      )}

      {unavailable.length > 0 && (
        <div className="studio-panel space-y-3 border-amber-500/35 bg-amber-500/[0.06] p-5">
          <p className="font-mono-code flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-300 uppercase">
            <AlertTriangle className="h-4 w-4" />
            Unavailable Saved Repositories ({unavailable.length})
          </p>
          <p className="text-xs text-[#EAE4D5]/70">
            These references were saved previously but are not present in the
            current public GitHub repository response (deleted, renamed, or
            private).
          </p>
          <div className="divide-y divide-white/10 border border-white/10 bg-black/40">
            {unavailable.map((item) => (
              <div
                key={item.repoKey}
                className="flex flex-wrap items-center justify-between gap-2 p-3"
              >
                <span className="font-mono-code text-xs text-[#EAE4D5]">
                  {item.owner}/{item.repoName}
                  {item.customLabel ? ` (${item.customLabel})` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => removeUnavailable(item.repoKey)}
                  className="font-mono-code inline-flex items-center gap-1 border border-rose-500/35 px-2.5 py-1 text-[10px] text-rose-300 uppercase hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search repositories */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#EAE4D5]/45" />
        <input
          type="search"
          aria-label="Filter GitHub repositories in Admin CMS"
          placeholder="Search fetched repositories by name or language..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-h-[42px] w-full border border-white/15 bg-black/40 pr-3 pl-9 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
        />
      </div>

      {filteredRepos.length === 0 ? (
        <div className="studio-panel p-8 text-center text-sm text-[#EAE4D5]/65">
          {availableRepos.length === 0
            ? "No repositories fetched from GitHub yet. Verify the username or check API rate limits."
            : "No repositories match your search query."}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRepos.map((repo) => {
            const key = repo.fullName.toLowerCase();
            const d = drafts[key] || {
              owner: repo.owner,
              repoName: repo.name,
              githubRepoId: repo.id ?? null,
              isFeatured: false,
              isVisible: true,
              displayOrder: 0,
              customLabel: "",
              customDescription: "",
            };

            return (
              <div
                key={repo.id}
                className={`studio-panel space-y-3 p-4 ${
                  d.isFeatured ? "border-[#E8470A]/45" : ""
                } ${!d.isVisible ? "opacity-70" : ""}`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-2xl font-bold text-[#EAE4D5]">
                        {repo.name}
                      </h3>
                      {repo.language && (
                        <span className="font-mono-code inline-flex items-center gap-1 rounded border border-white/10 bg-black/40 px-2 py-0.5 text-[10px] text-[#EAE4D5]/80">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: getLanguageColor(repo.language),
                            }}
                          />
                          {repo.language}
                        </span>
                      )}
                      {repo.archived && (
                        <span className="font-mono-code border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-300 uppercase">
                          Archived
                        </span>
                      )}
                      {repo.fork && (
                        <span className="font-mono-code border border-white/15 px-1.5 py-0.5 text-[10px] text-[#EAE4D5]/65 uppercase">
                          Fork
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[#EAE4D5]/60">
                      {repo.description || "No GitHub description"} • ★{" "}
                      {repo.stars} • Forks {repo.forks}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={d.isFeatured}
                      onClick={() =>
                        updateDraft(key, { isFeatured: !d.isFeatured })
                      }
                      className={`font-mono-code inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-[10px] font-semibold uppercase transition ${
                        d.isFeatured
                          ? "border-[#E8470A] bg-[#c83a06] text-white"
                          : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/35"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {d.isFeatured ? "Featured" : "Feature"}
                    </button>

                    <button
                      type="button"
                      aria-pressed={d.isVisible}
                      onClick={() =>
                        updateDraft(key, { isVisible: !d.isVisible })
                      }
                      className={`font-mono-code inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-[10px] font-semibold uppercase transition ${
                        d.isVisible
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {d.isVisible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hidden
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-3 sm:grid-cols-12">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`gh-order-${repo.id}`}
                      className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/60 uppercase"
                    >
                      Order
                    </label>
                    <input
                      id={`gh-order-${repo.id}`}
                      type="number"
                      min={0}
                      max={9999}
                      value={d.displayOrder}
                      onChange={(e) =>
                        updateDraft(key, {
                          displayOrder: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor={`gh-label-${repo.id}`}
                      className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/60 uppercase"
                    >
                      Custom Label
                    </label>
                    <input
                      id={`gh-label-${repo.id}`}
                      maxLength={80}
                      placeholder="e.g. Flagship RBAC"
                      value={d.customLabel}
                      onChange={(e) =>
                        updateDraft(key, { customLabel: e.target.value })
                      }
                      className="w-full border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label
                      htmlFor={`gh-desc-${repo.id}`}
                      className="font-mono-code mb-1 block text-[10px] text-[#EAE4D5]/60 uppercase"
                    >
                      Portfolio Description Override (Optional)
                    </label>
                    <input
                      id={`gh-desc-${repo.id}`}
                      maxLength={300}
                      placeholder="Leave blank to use GitHub repository description"
                      value={d.customDescription}
                      onChange={(e) =>
                        updateDraft(key, { customDescription: e.target.value })
                      }
                      className="w-full border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </form>
  );
}
