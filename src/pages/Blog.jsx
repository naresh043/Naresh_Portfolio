import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Clock, Eye, ThumbsUp, ThumbsDown, X } from "lucide-react";
import { toast } from "sonner";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import {
  ScrollReveal,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import DevLogContent, { renderInlineCode } from "../components/blog/DevLogContent";
import { useAnalyticsCounts, usePosts } from "../hooks/usePortfolioData";
import { useModalLock } from "../hooks/useModalLock";
import { isApiConfigured, voteOnPost } from "../services/api";
import { getOrCreateVoterId, trackSessionHit } from "../utils/analytics";

const VOTES_KEY = "naresh_devlog_votes";
const USER_VOTED_KEY = "naresh_devlog_voted";

const readStorageMap = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

function DevLogReaderModal({ post, onClose }) {
  const scrollContainerRef = useRef(null);
  const { scrollYProgress } = useScroll({ container: scrollContainerRef });
  const barScale = useSpring(scrollYProgress, { stiffness: 180, damping: 26 });

  useEffect(() => {
    const slug = post?.slug || post?.id;
    if (slug) {
      trackSessionHit("post", slug);
    }
  }, [post?.slug, post?.id]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <motion.article
        ref={scrollContainerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="devlog-modal-title"
        data-lenis-prevent
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-white/15 bg-[#101010] p-6 sm:p-8"
      >
        <div className="sticky -top-6 z-10 -mx-6 mb-4 bg-[#101010]/95 px-6 pt-3 pb-2 backdrop-blur sm:-top-8 sm:-mx-8 sm:px-8">
          <div className="h-[2px] w-full overflow-hidden bg-white/10">
            <motion.div
              style={{ scaleX: barScale, transformOrigin: "0% 50%" }}
              className="h-full w-full bg-[#E8470A]"
            />
          </div>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono-code text-xs text-[#E8470A]">
              {post.date} • {post.readTime}
            </span>
            <h2
              id="devlog-modal-title"
              className="font-display mt-1 text-3xl font-black text-[#EAE4D5]"
            >
              {post.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] hover:border-[#E8470A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(post.tags || []).map((t) => (
            <span
              key={t}
              className="font-mono-code border border-white/10 bg-black/50 px-2.5 py-0.5 text-[11px] text-[#EAE4D5]/80 uppercase"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-6">
          <DevLogContent sections={post.sections || []} />
        </div>

        <div className="mt-6 border-t border-white/10 pt-4">
          <Link
            to={`/blog/${post.slug || post.id}`}
            className="font-mono-code inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8470A] uppercase hover:underline"
          >
            Open Shareable Article Page
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function Blog() {
  const queryClient = useQueryClient();
  const posts = usePosts();
  const analyticsCounts = useAnalyticsCounts();
  const [selectedTag, setSelectedTag] = useState("All");
  const [activePost, setActivePost] = useState(null);
  const [localVotes, setLocalVotes] = useState(() => readStorageMap(VOTES_KEY));
  const [userVotes, setUserVotes] = useState(() =>
    readStorageMap(USER_VOTED_KEY)
  );

  useModalLock(Boolean(activePost));

  useEffect(() => {
    if (!activePost) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActivePost(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePost]);

  const allTags = useMemo(() => {
    const set = new Set(["All"]);
    posts.forEach((p) => (p.tags || []).forEach((t) => set.add(t)));
    return Array.from(set);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (selectedTag === "All") return posts;
    return posts.filter((p) => (p.tags || []).includes(selectedTag));
  }, [selectedTag, posts]);

  const handleVote = async (post, type) => {
    const postKey = post.id || post._id;
    if (userVotes[postKey]) {
      toast.info("You already reacted to this note.");
      return;
    }

    const nextUserVotes = { ...userVotes, [postKey]: type };
    setUserVotes(nextUserVotes);
    localStorage.setItem(USER_VOTED_KEY, JSON.stringify(nextUserVotes));

    if (isApiConfigured() && post._id) {
      try {
        await voteOnPost(post._id, type, getOrCreateVoterId());
        await queryClient.invalidateQueries({
          queryKey: ["portfolio-snapshot"],
        });
        toast.success("Reaction saved");
        return;
      } catch (err) {
        if (err?.response?.status === 409) {
          toast.info("You already reacted to this note.");
          return;
        }
        // fallback to local persistence below if offline
      }
    }

    const current = localVotes[postKey] || { agree: 0, disagree: 0 };
    const nextVotes = {
      ...localVotes,
      [postKey]: {
        ...current,
        [type]: (current[type] || 0) + 1,
      },
    };
    setLocalVotes(nextVotes);
    localStorage.setItem(VOTES_KEY, JSON.stringify(nextVotes));
  };

  return (
    <>
      <PageMeta
        title="Engineering Dev Log & MERN Notes"
        description="Engineering notes on MERN stack architecture, 4-role RBAC with JWT, RTK Query caching, and production React workflows by Naresh Sanjeev."
        path="/blog"
        keywords="Naresh Sanjeev Dev Log, MERN Engineering Notes, JWT RBAC Guide, RTK Query Best Practices"
        schema={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Naresh Sanjeev Developer Dev Log",
          url: `${SITE_URL}/blog`,
          author: {
            "@type": "Person",
            name: "Naresh Sanjeev",
            url: SITE_URL,
          },
        }}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
        <EditorialPageHeader
          eyebrow={`ENGINEERING NOTES // ${posts.length} ENTRIES`}
          title="DEVELOPER"
          accentWord="DEV LOG"
          subtitle="Practical notes from building MERN stack applications, RBAC APIs, and shipping frontend features during my internship."
          watermark="LOG"
        />

        {/* Tag Filter */}
        <div className="mt-6 flex flex-wrap gap-2">
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`font-mono-code border px-3.5 py-1 text-[11px] font-semibold tracking-wider uppercase transition ${
                selectedTag === tag
                  ? "border-[#E8470A] bg-[#E8470A]/15 text-[#EAE4D5]"
                  : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/55 hover:border-white/25 hover:text-[#EAE4D5]"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Posts Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredPosts.map((post, idx) => {
            const postKey = post.id || post._id;
            const postSlug = post.slug || post.id;
            const usesApi = Boolean(isApiConfigured() && post._id);
            const local = !usesApi
              ? localVotes[postKey] || { agree: 0, disagree: 0 }
              : { agree: 0, disagree: 0 };
            const agreeTotal = (post.agreeCount || 0) + (local.agree || 0);
            const disagreeTotal =
              (post.disagreeCount || 0) + (local.disagree || 0);
            const voted = userVotes[postKey];
            const reads = analyticsCounts[`post:${postSlug}`] || 0;

            return (
              <ScrollReveal
                key={postKey}
                delay={(idx % 2) * 0.06}
                className="flex w-full"
              >
                <SpotlightCard className="studio-panel flex w-full flex-col transition hover:border-[#E8470A]/45">
                  <article className="flex h-full w-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between font-mono-code text-[11px] text-[#EAE4D5]/55">
                        <span>{post.date}</span>
                        <div className="flex items-center gap-3">
                          {reads > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Eye className="h-3.5 w-3.5 text-[#E8470A]" />
                              {reads}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#E8470A]" />
                            {post.readTime}
                          </span>
                        </div>
                      </div>

                      <Link
                        to={`/blog/${postSlug}`}
                        className="mt-2 block transition hover:text-[#E8470A]"
                      >
                        <h2 className="font-display text-2xl font-bold text-[#EAE4D5] hover:text-[#E8470A]">
                          {post.title}
                        </h2>
                      </Link>
                      <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]/70">
                        {renderInlineCode(post.excerpt)}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(post.tags || []).map((t) => (
                          <span
                            key={t}
                            className="font-mono-code border border-white/10 bg-white/[0.02] px-2.5 py-0.5 text-[10px] text-[#EAE4D5]/75 uppercase"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActivePost(post)}
                          className="font-mono-code text-xs font-semibold tracking-wider text-[#E8470A] uppercase transition hover:underline"
                        >
                          Quick Read
                        </button>
                        <Link
                          to={`/blog/${postSlug}`}
                          className="font-mono-code inline-flex items-center gap-1 text-xs tracking-wider text-[#EAE4D5]/75 uppercase transition hover:text-white"
                        >
                          Full Page
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleVote(post, "agree")}
                          aria-label="Helpful"
                          className={`font-mono-code inline-flex items-center gap-1 border px-2.5 py-1 text-xs transition ${
                            voted === "agree"
                              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                              : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/60 hover:text-emerald-300"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          {agreeTotal}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleVote(post, "disagree")}
                          aria-label="Not helpful"
                          className={`font-mono-code inline-flex items-center gap-1 border px-2.5 py-1 text-xs transition ${
                            voted === "disagree"
                              ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                              : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/60 hover:text-rose-300"
                          }`}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                          {disagreeTotal}
                        </button>
                      </div>
                    </div>
                  </article>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activePost && (
          <DevLogReaderModal
            post={activePost}
            onClose={() => setActivePost(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
