import {
  Star,
  GitFork,
  FolderGit2,
  Flame,
  Activity,
  Code2,
} from "lucide-react";
import { formatBytes, getLanguageColor } from "../../utils/developerActivity";

function StatCard({ icon: Icon, label, value, subtext, loading = false }) {
  return (
    <div className="studio-panel p-4">
      <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.16em] text-[#E8470A] uppercase">
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{label}</span>
      </div>
      <p className="font-display mt-2 text-3xl font-black text-[#EAE4D5]">
        {loading ? "—" : value}
      </p>
      {subtext && (
        <p className="mt-1 font-mono-code text-[10px] leading-snug text-[#EAE4D5]/60">
          {subtext}
        </p>
      )}
    </div>
  );
}

export default function GitHubStatsBar({
  profileData,
  reposData,
  contributionsData,
  activityData,
  loadingRepos,
}) {
  const repos = reposData?.repositories || [];
  const hasRepos = repos.length > 0;
  const totalStars = hasRepos
    ? repos.reduce((sum, r) => sum + (r.stars || 0), 0)
    : null;
  const totalForks = hasRepos
    ? repos.reduce((sum, r) => sum + (r.forks || 0), 0)
    : null;

  const publicReposCount =
    profileData?.profile?.publicRepos ?? reposData?.totalCount ?? null;

  const contribAvailable = contributionsData?.available === true;
  const contribTotal = contribAvailable
    ? contributionsData.totalContributions
    : null;

  const recentEventsCount = Array.isArray(activityData?.events)
    ? activityData.events.length
    : null;

  const byteDist = reposData?.byteDistribution;
  const countDist = reposData?.repoCountDistribution;

  const useBytes = Boolean(
    byteDist?.available && byteDist.languages?.length > 0
  );
  const distribution = useBytes ? byteDist : countDist;
  const topLanguages = (distribution?.languages || []).slice(0, 8);
  const langCountTotal = countDist?.languages?.length ?? 0;

  return (
    <section
      aria-label="GitHub repository and activity statistics"
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatCard
          icon={FolderGit2}
          label="Public Repos"
          value={publicReposCount ?? "—"}
          subtext={
            reposData?.nonForkCount !== undefined
              ? `${reposData.nonForkCount} non-fork visible`
              : "GitHub owner repos"
          }
          loading={loadingRepos && publicReposCount === null}
        />
        <StatCard
          icon={Star}
          label="Total Stars"
          value={totalStars ?? "—"}
          subtext="Across visible repos"
          loading={loadingRepos && totalStars === null}
        />
        <StatCard
          icon={GitFork}
          label="Total Forks"
          value={totalForks ?? "—"}
          subtext="Across visible repos"
          loading={loadingRepos && totalForks === null}
        />
        <StatCard
          icon={Flame}
          label="Contributions"
          value={contribAvailable ? contribTotal : "N/A"}
          subtext={
            contribAvailable
              ? contributionsData.label
              : "GraphQL token required"
          }
        />
        <StatCard
          icon={Activity}
          label="Recent Events"
          value={recentEventsCount ?? "—"}
          subtext="Retained public window"
        />
        <StatCard
          icon={Code2}
          label="Languages"
          value={hasRepos ? langCountTotal : "—"}
          subtext="Primary repo metadata"
          loading={loadingRepos && !hasRepos}
        />
      </div>

      {topLanguages.length > 0 && (
        <div className="studio-panel p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-mono-code text-[11px] font-semibold tracking-[0.18em] text-[#EAE4D5] uppercase">
                Language Distribution
              </h3>
              <p className="mt-0.5 text-xs text-[#EAE4D5]/65">
                {useBytes
                  ? `${byteDist.label} (${formatBytes(byteDist.totalBytes)} sampled${byteDist.excludedRepos > 0 ? `, ${byteDist.excludedRepos} excluded` : ""}).`
                  : `${countDist.label}${countDist.excludedWithoutLanguage > 0 ? ` • ${countDist.excludedWithoutLanguage} without detected language excluded` : ""}. Byte breakdown unavailable right now.`}
              </p>
            </div>
            <span className="font-mono-code w-fit rounded border border-white/15 bg-white/[0.03] px-2 py-0.5 text-[10px] tracking-wider text-[#EAE4D5]/75 uppercase">
              {useBytes ? "Source: Code Bytes" : "Source: Repo Count"}
            </span>
          </div>

          <div
            role="img"
            aria-label={topLanguages
              .map((l) => `${l.name} ${l.percentage}%`)
              .join(", ")}
            className="mt-4 flex h-3 w-full overflow-hidden rounded-sm border border-white/10 bg-black/50"
          >
            {topLanguages.map((lang) => (
              <div
                key={lang.name}
                style={{
                  width: `${Math.max(lang.percentage, 1)}%`,
                  backgroundColor: getLanguageColor(lang.name),
                }}
                title={`${lang.name}: ${lang.percentage}%`}
                className="h-full border-r border-black/40 last:border-r-0"
              />
            ))}
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {topLanguages.map((lang) => (
              <li
                key={lang.name}
                className="inline-flex items-center gap-1.5 font-mono-code text-[11px] text-[#EAE4D5]/80"
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/15"
                  style={{ backgroundColor: getLanguageColor(lang.name) }}
                />
                <span className="text-[#EAE4D5]">{lang.name}</span>
                <span className="text-[#EAE4D5]/60">
                  {lang.percentage}%
                  {useBytes
                    ? ` (${formatBytes(lang.bytes)})`
                    : ` (${lang.count})`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
