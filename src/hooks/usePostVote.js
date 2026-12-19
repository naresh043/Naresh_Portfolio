import { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { isApiConfigured, voteOnPost } from "../services/api";
import { getOrCreateVoterId } from "../utils/analytics";

const VOTES_KEY = "naresh_devlog_votes";
const USER_VOTED_KEY = "naresh_devlog_voted";

function readStorageMap(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

function writeStorageMap(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

function getCanonicalKey(post) {
  return String(post?.slug || post?.id || post?._id || "");
}

/**
 * Shared Dev Log reaction hook for Blog list and BlogPost detail pages.
 * Never persists a vote in localStorage before a live API request succeeds,
 * prevents concurrent duplicate submissions, and keeps static/DB IDs aligned via slug.
 */
export function usePostVote() {
  const queryClient = useQueryClient();
  const [localVotes, setLocalVotes] = useState(() => readStorageMap(VOTES_KEY));
  const [userVotes, setUserVotes] = useState(() =>
    readStorageMap(USER_VOTED_KEY)
  );
  const [pendingKey, setPendingKey] = useState(null);
  const inFlightRef = useRef(new Set());

  const getVoteState = useCallback(
    (post) => {
      const canonicalKey = getCanonicalKey(post);
      const legacyIdKey = post?._id ? String(post._id) : null;
      const usesApi = Boolean(isApiConfigured() && post?._id);
      const local = usesApi
        ? { agree: 0, disagree: 0 }
        : localVotes[canonicalKey] ||
          (legacyIdKey ? localVotes[legacyIdKey] : null) || {
            agree: 0,
            disagree: 0,
          };

      return {
        canonicalKey,
        usesApi,
        agreeTotal: (post?.agreeCount || 0) + (local.agree || 0),
        disagreeTotal: (post?.disagreeCount || 0) + (local.disagree || 0),
        voted:
          userVotes[canonicalKey] ||
          (legacyIdKey ? userVotes[legacyIdKey] : undefined),
        alreadyRecorded:
          userVotes[canonicalKey] === "voted" ||
          (legacyIdKey ? userVotes[legacyIdKey] === "voted" : false),
        isPending: pendingKey === canonicalKey,
      };
    },
    [localVotes, userVotes, pendingKey]
  );

  const handleVote = useCallback(
    async (post, type) => {
      const canonicalKey = getCanonicalKey(post);
      const legacyIdKey = post?._id ? String(post._id) : null;
      if (!canonicalKey) return;

      if (inFlightRef.current.has(canonicalKey)) return;

      if (userVotes[canonicalKey] || (legacyIdKey && userVotes[legacyIdKey])) {
        toast.info("You already reacted to this note.");
        return;
      }

      const usesApi = Boolean(isApiConfigured() && post?._id);

      if (usesApi) {
        inFlightRef.current.add(canonicalKey);
        setPendingKey(canonicalKey);
        try {
          const result = await voteOnPost(post._id, type, getOrCreateVoterId());
          const nextUserVotes = { ...userVotes, [canonicalKey]: type };
          setUserVotes(nextUserVotes);
          writeStorageMap(USER_VOTED_KEY, nextUserVotes);

          // Update cached snapshot immediately with authoritative server counts
          queryClient.setQueryData(["portfolio-snapshot"], (prev) => {
            if (!prev || !Array.isArray(prev.posts)) return prev;
            return {
              ...prev,
              posts: prev.posts.map((p) =>
                p._id === post._id
                  ? {
                      ...p,
                      agreeCount: result.agreeCount ?? p.agreeCount,
                      disagreeCount: result.disagreeCount ?? p.disagreeCount,
                    }
                  : p
              ),
            };
          });
          toast.success("Reaction saved");
        } catch (err) {
          if (err?.response?.status === 409) {
            const nextUserVotes = { ...userVotes, [canonicalKey]: "voted" };
            setUserVotes(nextUserVotes);
            writeStorageMap(USER_VOTED_KEY, nextUserVotes);
            toast.info("You already reacted to this note.");
          } else {
            toast.error("Could not save reaction. Please try again.");
          }
        } finally {
          inFlightRef.current.delete(canonicalKey);
          setPendingKey((cur) => (cur === canonicalKey ? null : cur));
        }
        return;
      }

      // Offline / static snapshot mode
      const nextUserVotes = { ...userVotes, [canonicalKey]: type };
      const current = localVotes[canonicalKey] || { agree: 0, disagree: 0 };
      const nextVotes = {
        ...localVotes,
        [canonicalKey]: {
          ...current,
          [type]: (current[type] || 0) + 1,
        },
      };
      setUserVotes(nextUserVotes);
      setLocalVotes(nextVotes);
      writeStorageMap(USER_VOTED_KEY, nextUserVotes);
      writeStorageMap(VOTES_KEY, nextVotes);
      toast.success("Reaction saved locally");
    },
    [localVotes, userVotes, queryClient]
  );

  return { getVoteState, handleVote };
}
