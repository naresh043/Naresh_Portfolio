import { useMemo, useState } from "react";
import { ArrowUpRight, Github, Linkedin, WifiOff } from "lucide-react";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import GitHubProfileCard from "../components/activity/GitHubProfileCard";
import GitHubStatsBar from "../components/activity/GitHubStatsBar";
import ContributionHeatmap from "../components/activity/ContributionHeatmap";
import GitHubActivityFeed from "../components/activity/GitHubActivityFeed";
import RepositoryShowcase from "../components/activity/RepositoryShowcase";
import LinkedInUpdatesSection from "../components/activity/LinkedInUpdatesSection";
import {
  useGitHubActivityQuery,
  useGitHubContributionsQuery,
  useGitHubProfileQuery,
  useGitHubRepositoriesQuery,
  useLinkedInUpdatesQuery,
} from "../hooks/useDeveloperActivity";
import { useProfile } from "../hooks/usePortfolioData";
import { usePWAInstall } from "../hooks/usePWAInstall";
import { isApiConfigured } from "../services/api";
import {
  GITHUB_PROFILE_URL,
  LINKEDIN_PROFILE_URL,
  getSafeExternalHttpUrl,
} from "../utils/developerActivity";

const ACTIVITY_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Developer Activity | Naresh Sanjeev",
      description:
        "GitHub profile metrics, repository showcase, contribution graph, recent public events, and curated LinkedIn updates from Naresh Sanjeev.",
      url: `${SITE_URL}/activity`,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Developer Activity",
          item: `${SITE_URL}/activity`,
        },
      ],
    },
  ],
};

export default function Activity() {
  const apiConfigured = isApiConfigured();
  const { isOnline } = usePWAInstall();
  const portfolioProfile = useProfile();

  const [contribRange, setContribRange] = useState("last12m");
  const [linkedInCategory, setLinkedInCategory] = useState("All");

  const profileQuery = useGitHubProfileQuery();
  const reposQuery = useGitHubRepositoriesQuery({ languages: true });
  const contribQuery = useGitHubContributionsQuery(contribRange);
  const activityQuery = useGitHubActivityQuery({ limit: 15 });
  const linkedInQuery = useLinkedInUpdatesQuery(linkedInCategory);

  const activityPages = useMemo(
    () => activityQuery.data?.pages || [],
    [activityQuery.data?.pages]
  );

  const loadedEvents = useMemo(() => {
    const seen = new Set();
    const merged = [];
    activityPages.forEach((pg) => {
      (pg?.events || []).forEach((ev) => {
        if (!seen.has(ev.id)) {
          seen.add(ev.id);
          merged.push(ev);
        }
      });
    });
    return merged;
  }, [activityPages]);

  const latestActivityPage = activityPages[0] || null;

  const handleRefreshActivity = () => {
    activityQuery.refetch();
  };

  const socialLinks = useMemo(() => {
    const gh = (portfolioProfile?.socialLinks || []).find(
      (s) => s.id === "github"
    );
    const li = (portfolioProfile?.socialLinks || []).find(
      (s) => s.id === "linkedin"
    );
    return {
      githubUrl: getSafeExternalHttpUrl(gh?.url) || GITHUB_PROFILE_URL,
      linkedinUrl: getSafeExternalHttpUrl(li?.url) || LINKEDIN_PROFILE_URL,
    };
  }, [portfolioProfile?.socialLinks]);

  const anyStale = Boolean(
    profileQuery.data?.isStale ||
    reposQuery.data?.isStale ||
    contribQuery.data?.isStale ||
    activityPages.some((pg) => pg?.isStale)
  );

  return (
    <>
      <PageMeta
        title="Developer Activity"
        description="Live and cached GitHub profile metrics, repository showcase, contribution calendar, recent public events, and portfolio-curated LinkedIn updates from Naresh Sanjeev."
        path="/activity"
        keywords="Naresh Sanjeev GitHub, naresh043, Developer Activity, Open Source Repositories, MERN Projects, LinkedIn Updates"
        schema={ACTIVITY_SCHEMA}
      />

      <div className="dot-grid-bg min-h-screen bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <EditorialPageHeader
            eyebrow="07 // DEVELOPER ACTIVITY"
            title="DEVELOPER"
            accentWord="ACTIVITY"
            subtitle="Transparent view of public GitHub repositories, cached engineering activity, and portfolio-curated LinkedIn professional updates."
            watermark="07"
            rightSlot={
              <div className="flex flex-wrap gap-2">
                <a
                  href={socialLinks.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3.5 py-2 text-[11px] text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
                >
                  <Github className="h-3.5 w-3.5 text-[#E8470A]" />
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={socialLinks.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3.5 py-2 text-[11px] text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
                >
                  <Linkedin className="h-3.5 w-3.5 text-[#E8470A]" />
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            }
          />

          {/* Offline & Cached Status Notice */}
          {!isOnline && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-3 border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200"
            >
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                You are currently offline. Live GitHub activity and newly
                published LinkedIn updates require an internet connection; any
                visible entries below come from previously cached public
                responses and are not live.
              </p>
            </div>
          )}

          {isOnline && anyStale && (
            <div
              role="status"
              className="border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 font-mono-code text-[11px] text-amber-200"
            >
              Showing recently cached GitHub data while upstream API refreshes.
              Check each section&apos;s last-updated timestamp.
            </div>
          )}

          {/* 1. GitHub Profile Summary */}
          <GitHubProfileCard
            data={profileQuery.data}
            isLoading={profileQuery.isLoading}
            isError={profileQuery.isError}
            error={profileQuery.error}
            onRetry={() => profileQuery.refetch()}
            apiConfigured={apiConfigured}
            isOnline={isOnline}
          />

          {/* 2. GitHub Statistics & Language Distribution */}
          <GitHubStatsBar
            profileData={profileQuery.data}
            reposData={reposQuery.data}
            contributionsData={contribQuery.data}
            activityData={
              activityPages.length > 0 ? { events: loadedEvents } : null
            }
            loadingRepos={reposQuery.isLoading}
          />

          {/* 3. Official GitHub Contribution Calendar */}
          <ContributionHeatmap
            data={contribQuery.data}
            range={contribRange}
            onRangeChange={setContribRange}
            isLoading={contribQuery.isLoading}
            isError={contribQuery.isError}
            error={contribQuery.error}
            onRetry={() => contribQuery.refetch()}
            apiConfigured={apiConfigured}
            isOnline={isOnline}
          />

          {/* 4. Recent GitHub Public Activity */}
          <GitHubActivityFeed
            events={loadedEvents}
            fetchedAt={latestActivityPage?.fetchedAt}
            isStale={Boolean(latestActivityPage?.isStale)}
            retentionNote={latestActivityPage?.retentionNote}
            hasMore={Boolean(activityQuery.hasNextPage)}
            isLoading={activityQuery.isLoading}
            isFetching={
              activityQuery.isFetching || activityQuery.isFetchingNextPage
            }
            isError={activityQuery.isError}
            error={activityQuery.error}
            onRefresh={handleRefreshActivity}
            onLoadMore={() => activityQuery.fetchNextPage()}
            apiConfigured={apiConfigured}
            isOnline={isOnline}
          />

          {/* 5. Featured & Complete Repository Showcase */}
          <RepositoryShowcase
            data={reposQuery.data}
            isLoading={reposQuery.isLoading}
            isError={reposQuery.isError}
            error={reposQuery.error}
            onRetry={() => reposQuery.refetch()}
            apiConfigured={apiConfigured}
            isOnline={isOnline}
          />

          {/* 6. Curated LinkedIn Updates */}
          <LinkedInUpdatesSection
            updates={linkedInQuery.data?.updates || []}
            profile={portfolioProfile}
            category={linkedInCategory}
            onCategoryChange={setLinkedInCategory}
            isLoading={linkedInQuery.isLoading}
            isError={linkedInQuery.isError}
            error={linkedInQuery.error}
            onRetry={() => linkedInQuery.refetch()}
            apiConfigured={apiConfigured}
            isOnline={isOnline}
          />
        </div>
      </div>
    </>
  );
}
