import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Eye,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import DevLogContent, { renderInlineCode } from "../components/blog/DevLogContent";
import {
  useAnalyticsCounts,
  usePostBySlug,
} from "../hooks/usePortfolioData";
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

export default function BlogPost() {
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const articleRef = useRef(null);
  const { post, prevPost, nextPost } = usePostBySlug(slug);
  const analyticsCounts = useAnalyticsCounts();
  const [copiedLink, setCopiedLink] = useState(false);
  const [localVotes, setLocalVotes] = useState(() => readStorageMap(VOTES_KEY));
  const [userVotes, setUserVotes] = useState(() =>
    readStorageMap(USER_VOTED_KEY)
  );

  const { scrollYProgress } = useScroll({
    target: articleRef,
    offset: ["start start", "end end"],
  });
  const barScale = useSpring(scrollYProgress, { stiffness: 160, damping: 24 });

  useEffect(() => {
    const key = post?.slug || post?.id;
    if (key) {
      trackSessionHit("post", key);
    }
  }, [post?.slug, post?.id]);

  const schema = useMemo(() => {
    if (!post) return null;
    const postSlug = post.slug || post.id;
    const canonical = `${SITE_URL}/blog/${postSlug}`;
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          url: canonical,
          datePublished: post.date,
          keywords: (post.tags || []).join(", "),
          author: {
            "@type": "Person",
            name: "Naresh Sanjeev",
            alternateName: "Sanjeevappa Gari Naresh",
            url: SITE_URL,
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Dev Log", item: `${SITE_URL}/blog` },
            { "@type": "ListItem", position: 3, name: post.title, item: canonical },
          ],
        },
      ],
    };
  }, [post]);

  if (!post) {
    return (
      <>
        <PageMeta title="Note Not Found" path={`/blog/${slug || ""}`} noindex />
        <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
          <p className="font-mono-code text-xs tracking-[0.25em] text-[#E8470A] uppercase">
            404 {"//"} DEV LOG NOT FOUND
          </p>
          <h1 className="font-display mt-3 text-5xl font-black text-[#EAE4D5]">
            Article Not Found
          </h1>
          <Link
            to="/blog"
            className="font-mono-code mt-6 inline-flex items-center gap-2 bg-[#E8470A] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dev Log
          </Link>
        </div>
      </>
    );
  }

  const postSlug = post.slug || post.id;
  const postKey = post.id || post._id;
  const usesApi = Boolean(isApiConfigured() && post._id);
  const local = !usesApi ? localVotes[postKey] || { agree: 0, disagree: 0 } : { agree: 0, disagree: 0 };
  const agreeTotal = (post.agreeCount || 0) + (local.agree || 0);
  const disagreeTotal = (post.disagreeCount || 0) + (local.disagree || 0);
  const voted = userVotes[postKey];
  const viewCount = analyticsCounts[`post:${postSlug}`] || 0;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${SITE_URL}/blog/${postSlug}`);
      setCopiedLink(true);
      toast.success("Article link copied");
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleVote = async (type) => {
    if (userVotes[postKey]) {
      toast.info("You already reacted to this note.");
      return;
    }

    const nextUserVotes = { ...userVotes, [postKey]: type };
    setUserVotes(nextUserVotes);
    try {
      localStorage.setItem(USER_VOTED_KEY, JSON.stringify(nextUserVotes));
    } catch {
      // ignore storage errors
    }

    if (usesApi) {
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
    try {
      localStorage.setItem(VOTES_KEY, JSON.stringify(nextVotes));
    } catch {
      // ignore
    }
  };

  return (
    <>
      <PageMeta
        title={`${post.title} — Dev Log`}
        description={post.excerpt}
        path={`/blog/${postSlug}`}
        type="article"
        keywords={(post.tags || []).join(", ")}
        schema={schema}
      />

      <article
        ref={articleRef}
        className="mx-auto max-w-4xl px-4 py-10 sm:px-8 lg:py-14"
      >
        <div className="sticky top-[68px] z-20 -mx-4 mb-2 border-b border-white/10 bg-[#0a0a0a]/90 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/blog"
              className="font-mono-code inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#EAE4D5]/70 uppercase transition hover:text-[#E8470A]"
            >
              <ArrowLeft className="h-4 w-4" />
              All Notes
            </Link>

            <button
              type="button"
              onClick={handleCopyLink}
              className="font-mono-code inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.02] px-3 py-1 text-[11px] text-[#EAE4D5]/80 uppercase transition hover:border-[#E8470A] hover:text-white"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied Link</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#E8470A]" />
                  <span>Share Link</span>
                </>
              )}
            </button>
          </div>
          <div className="mt-2.5 h-[2px] w-full overflow-hidden bg-white/10">
            <motion.div
              style={{ scaleX: barScale, transformOrigin: "0% 50%" }}
              className="h-full w-full bg-[#E8470A]"
            />
          </div>
        </div>

        <header className="mt-8 border-b border-white/10 pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono-code text-xs text-[#E8470A] uppercase">
            <span>{post.date}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
            {viewCount > 0 && (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-[#EAE4D5]/65">
                  <Eye className="h-3.5 w-3.5 text-[#E8470A]" />
                  {viewCount} reads
                </span>
              </>
            )}
          </div>

          <h1 className="font-display mt-3 text-4xl font-black text-[#EAE4D5] sm:text-6xl">
            {post.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[#EAE4D5]/75 sm:text-lg">
            {renderInlineCode(post.excerpt)}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {(post.tags || []).map((t) => (
              <span
                key={t}
                className="font-mono-code border border-white/10 bg-white/[0.02] px-2.5 py-0.5 text-[11px] text-[#EAE4D5]/80 uppercase"
              >
                {t}
              </span>
            ))}
          </div>
        </header>

        <div className="mt-8">
          <DevLogContent sections={post.sections || []} />
        </div>

        {/* Helpful Reactions */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-y border-white/10 py-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono-code text-xs font-semibold text-[#EAE4D5] uppercase">
              Was this engineering note helpful?
            </p>
            <p className="text-xs text-[#EAE4D5]/55">
              Reactions persist directly to the portfolio database when online.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleVote("agree")}
              className={`font-mono-code inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs transition ${
                voted === "agree"
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                  : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/80 hover:border-emerald-500/40"
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              Helpful ({agreeTotal})
            </button>
            <button
              type="button"
              onClick={() => handleVote("disagree")}
              className={`font-mono-code inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs transition ${
                voted === "disagree"
                  ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                  : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/80 hover:border-rose-500/40"
              }`}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              Not helpful ({disagreeTotal})
            </button>
          </div>
        </div>

        {/* Prev / Next Navigation */}
        {(prevPost || nextPost) && (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {prevPost ? (
              <Link
                to={`/blog/${prevPost.slug || prevPost.id}`}
                className="studio-panel group flex flex-col justify-between p-5 transition hover:border-[#E8470A]/60"
              >
                <span className="font-mono-code inline-flex items-center gap-1.5 text-[10px] text-[#E8470A] uppercase">
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous Note
                </span>
                <p className="font-display mt-2 text-2xl font-bold text-[#EAE4D5] group-hover:text-white">
                  {prevPost.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextPost && (
              <Link
                to={`/blog/${nextPost.slug || nextPost.id}`}
                className="studio-panel group flex flex-col justify-between p-5 text-right transition hover:border-[#E8470A]/60"
              >
                <span className="font-mono-code inline-flex items-center justify-end gap-1.5 text-[10px] text-[#E8470A] uppercase">
                  Next Note <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <p className="font-display mt-2 text-2xl font-bold text-[#EAE4D5] group-hover:text-white">
                  {nextPost.title}
                </p>
              </Link>
            )}
          </div>
        )}
      </article>
    </>
  );
}
