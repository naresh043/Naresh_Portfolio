import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ThumbsUp, ThumbsDown, X } from "lucide-react";
import { toast } from "sonner";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import { ScrollParallaxCard, ScrollReveal } from "../components/motion/ScrollEffects";
import PageMeta from "../components/layout/PageMeta";
import { DEV_LOG_POSTS } from "../data/posts";

const VOTES_KEY = "naresh_devlog_votes";
const USER_VOTED_KEY = "naresh_devlog_voted";

const readStorageMap = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

function renderInlineCode(text) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code
        key={idx}
        className="font-mono-code rounded border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[0.88em] text-[#E8470A]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

export default function Blog() {
  const [selectedTag, setSelectedTag] = useState("All");
  const [activePost, setActivePost] = useState(null);
  const [votes, setVotes] = useState(() => readStorageMap(VOTES_KEY));
  const [userVotes, setUserVotes] = useState(() =>
    readStorageMap(USER_VOTED_KEY)
  );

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
    DEV_LOG_POSTS.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, []);

  const filteredPosts = useMemo(() => {
    if (selectedTag === "All") return DEV_LOG_POSTS;
    return DEV_LOG_POSTS.filter((p) => p.tags.includes(selectedTag));
  }, [selectedTag]);

  const handleVote = (postId, type) => {
    if (userVotes[postId]) {
      toast.info("You already reacted to this note.");
      return;
    }

    const current = votes[postId] || { agree: 0, disagree: 0 };
    const nextVotes = {
      ...votes,
      [postId]: {
        ...current,
        [type]: (current[type] || 0) + 1,
      },
    };
    const nextUserVotes = { ...userVotes, [postId]: type };

    setVotes(nextVotes);
    setUserVotes(nextUserVotes);
    localStorage.setItem(VOTES_KEY, JSON.stringify(nextVotes));
    localStorage.setItem(USER_VOTED_KEY, JSON.stringify(nextUserVotes));
  };

  return (
    <>
      <PageMeta
        title="Dev Log"
        description="Engineering notes on MERN stack architecture, RBAC with JWT, RTK Query, and production frontend workflows by Naresh Sanjeev."
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
        <EditorialPageHeader
          eyebrow={`ENGINEERING NOTES // ${DEV_LOG_POSTS.length} ENTRIES`}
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
            const postVotes = votes[post.id] || { agree: 0, disagree: 0 };
            const voted = userVotes[post.id];

            return (
              <ScrollParallaxCard key={post.id} range={10} className="flex">
                <ScrollReveal delay={(idx % 2) * 0.06} className="flex w-full">
                  <article className="studio-panel flex w-full flex-col justify-between p-6 transition hover:border-[#E8470A]/45">
                <div>
                  <div className="flex items-center justify-between font-mono-code text-[11px] text-[#EAE4D5]/55">
                    <span>{post.date}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#E8470A]" />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 className="font-display mt-2 text-2xl font-bold text-[#EAE4D5]">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]/70">
                    {renderInlineCode(post.excerpt)}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {post.tags.map((t) => (
                      <span
                        key={t}
                        className="font-mono-code border border-white/10 bg-white/[0.02] px-2.5 py-0.5 text-[10px] text-[#EAE4D5]/75 uppercase"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="font-mono-code text-xs font-semibold tracking-wider text-[#E8470A] uppercase transition hover:underline"
                  >
                    Read Full Note →
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleVote(post.id, "agree")}
                      aria-label="Helpful"
                      className={`font-mono-code inline-flex items-center gap-1 border px-2.5 py-1 text-xs transition ${
                        voted === "agree"
                          ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                          : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/60 hover:text-emerald-300"
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {postVotes.agree}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote(post.id, "disagree")}
                      aria-label="Not helpful"
                      className={`font-mono-code inline-flex items-center gap-1 border px-2.5 py-1 text-xs transition ${
                        voted === "disagree"
                          ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                          : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/60 hover:text-rose-300"
                      }`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                      {postVotes.disagree}
                    </button>
                  </div>
                </div>
                  </article>
                </ScrollReveal>
              </ScrollParallaxCard>
            );
          })}
        </div>
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePost(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.article
              role="dialog"
              aria-modal="true"
              aria-labelledby="devlog-modal-title"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-white/15 bg-[#101010] p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    {activePost.date} • {activePost.readTime}
                  </span>
                  <h2
                    id="devlog-modal-title"
                    className="font-display mt-1 text-3xl font-black text-[#EAE4D5]"
                  >
                    {activePost.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Close article"
                  className="border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] hover:border-[#E8470A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {activePost.tags.map((t) => (
                  <span
                    key={t}
                    className="font-mono-code border border-white/10 bg-black/50 px-2.5 py-0.5 text-[11px] text-[#EAE4D5]/80 uppercase"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
                {activePost.sections.map((para, i) => (
                  <p key={i}>{renderInlineCode(para)}</p>
                ))}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
