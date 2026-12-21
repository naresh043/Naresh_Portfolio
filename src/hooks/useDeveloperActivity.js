import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  fetchGitHubActivity,
  fetchGitHubContributions,
  fetchGitHubProfile,
  fetchGitHubRepositories,
  fetchLinkedInUpdates,
  isApiConfigured,
} from "../services/api";

const MIN = 60 * 1000;

export function useGitHubProfileQuery() {
  return useQuery({
    queryKey: ["github-profile"],
    queryFn: fetchGitHubProfile,
    enabled: isApiConfigured(),
    staleTime: 15 * MIN,
    gcTime: 30 * MIN,
    retry: 1,
  });
}

export function useGitHubRepositoriesQuery({ languages = true } = {}) {
  return useQuery({
    queryKey: ["github-repositories", languages ? "with-lang" : "basic"],
    queryFn: () => fetchGitHubRepositories({ languages }),
    enabled: isApiConfigured(),
    staleTime: 15 * MIN,
    gcTime: 30 * MIN,
    retry: 1,
  });
}

export function useGitHubContributionsQuery(range = "last12m") {
  return useQuery({
    queryKey: ["github-contributions", range],
    queryFn: () => fetchGitHubContributions(range),
    enabled: isApiConfigured(),
    staleTime: 30 * MIN,
    gcTime: 60 * MIN,
    retry: 1,
  });
}

export function useGitHubActivityQuery({ limit = 15 } = {}) {
  return useInfiniteQuery({
    queryKey: ["github-activity", limit],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchGitHubActivity({ page: pageParam, limit }),
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? (lastPage.page || 1) + 1 : undefined,
    enabled: isApiConfigured(),
    staleTime: 5 * MIN,
    gcTime: 15 * MIN,
    retry: 1,
  });
}

export function useLinkedInUpdatesQuery(category = "All") {
  return useQuery({
    queryKey: ["linkedin-updates", category || "All"],
    queryFn: () => fetchLinkedInUpdates(category),
    enabled: isApiConfigured(),
    staleTime: 2 * MIN,
    gcTime: 10 * MIN,
    retry: 1,
  });
}
