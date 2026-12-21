import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  FolderGit2,
  Award,
  BookOpen,
  Briefcase,
  UserCog,
  Mail,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Download,
  Github,
  Linkedin,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { adminApi, fetchApiHealth, isApiConfigured } from "../../services/api";
import PageMeta from "../../components/layout/PageMeta";
import ProjectsManager from "../../components/admin/ProjectsManager";
import CertificatesManager from "../../components/admin/CertificatesManager";
import PostsManager from "../../components/admin/PostsManager";
import CareerManager from "../../components/admin/CareerManager";
import ProfileManager from "../../components/admin/ProfileManager";
import InboxManager from "../../components/admin/InboxManager";
import GitHubManager from "../../components/admin/GitHubManager";
import LinkedInManager from "../../components/admin/LinkedInManager";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "posts", label: "Dev Log", icon: BookOpen },
  { id: "github", label: "GitHub", icon: Github },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin },
  { id: "career", label: "Career & Skills", icon: Briefcase },
  { id: "profile", label: "Profile & CV", icon: UserCog },
  { id: "inbox", label: "Inbox", icon: Mail },
];

export default function AdminDashboard() {
  const { user, isAuthenticated, checking, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");

  const {
    data: projects = [],
    isLoading: loadingProjects,
    isError: errProjects,
    refetch: refetchProjects,
  } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: adminApi.getAllProjects,
    enabled: isAuthenticated && isApiConfigured(),
  });
  const {
    data: certificates = [],
    isLoading: loadingCertificates,
    isError: errCertificates,
    refetch: refetchCertificates,
  } = useQuery({
    queryKey: ["admin-certificates"],
    queryFn: adminApi.getAllCertificates,
    enabled: isAuthenticated && isApiConfigured(),
  });
  const {
    data: posts = [],
    isLoading: loadingPosts,
    isError: errPosts,
    refetch: refetchPosts,
  } = useQuery({
    queryKey: ["admin-posts"],
    queryFn: adminApi.getAllPosts,
    enabled: isAuthenticated && isApiConfigured(),
  });
  const {
    data: analytics,
    isLoading: loadingAnalytics,
    isError: errAnalytics,
    refetch: refetchAnalytics,
  } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: adminApi.getAnalyticsSummary,
    enabled: isAuthenticated && isApiConfigured(),
  });

  const hasOverviewError =
    errProjects || errCertificates || errPosts || errAnalytics;

  const retryOverview = () => {
    refetchProjects();
    refetchCertificates();
    refetchPosts();
    refetchAnalytics();
  };

  const { data: health } = useQuery({
    queryKey: ["api-health"],
    queryFn: fetchApiHealth,
    enabled: isAuthenticated && isApiConfigured(),
    retry: false,
  });

  useEffect(() => {
    if (!checking && !isAuthenticated) {
      navigate("/admin/login", { replace: true });
    }
  }, [checking, isAuthenticated, navigate]);

  if (checking || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a]">
        <p className="font-mono-code text-xs tracking-[0.2em] text-[#EAE4D5]/60 uppercase">
          Verifying Admin Session...
        </p>
      </div>
    );
  }

  return (
    <>
      <PageMeta title="Admin CMS" path="/admin" noindex />
      <div className="min-h-screen bg-[#0a0a0a] text-[#EAE4D5]">
        {/* Admin Top Header */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/95 pt-[env(safe-area-inset-top,0px)] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-3 pl-[max(1rem,env(safe-area-inset-left,0px))] backdrop-blur-md sm:px-8 sm:py-3">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 pt-2.5 sm:pt-0">
            <div className="flex min-w-0 items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E8470A]" />
              <div className="min-w-0">
                <span className="font-mono-code block truncate text-xs font-semibold tracking-[0.22em] uppercase">
                  NARESH.DEV // CMS
                </span>
                <p className="font-mono-code truncate text-[10px] text-[#EAE4D5]/50">
                  Signed in as {user?.email}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex min-h-[40px] items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[11px] uppercase hover:border-[#E8470A] sm:min-h-0"
              >
                <span className="hidden sm:inline">Live Site</span>{" "}
                <ExternalLink className="h-3.5 w-3.5 text-[#E8470A]" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/admin/login");
                }}
                className="font-mono-code inline-flex min-h-[40px] items-center gap-1.5 border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-300 uppercase hover:bg-rose-500/20 sm:min-h-0"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl pt-6 pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] sm:px-8 sm:py-8">
          {/* Tab Nav (horizontally scrollable on narrow mobile screens) */}
          <div
            role="tablist"
            aria-label="Admin CMS sections"
            className="flex flex-nowrap gap-2 overflow-x-auto border-b border-white/10 pb-4 sm:flex-wrap sm:overflow-x-visible"
          >
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`font-mono-code inline-flex min-h-[44px] shrink-0 items-center gap-2 border px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition sm:min-h-0 ${
                    tab === t.id
                      ? "border-[#E8470A] bg-[#c83a06] text-white"
                      : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/35 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                  {t.id === "inbox" && (analytics?.unreadMessages || 0) > 0 && (
                    <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] leading-none">
                      {analytics.unreadMessages}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Workspace */}
          <div className="mt-8">
            {tab === "overview" && (
              <div className="space-y-6">
                {hasOverviewError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200"
                  >
                    <span>
                      Some dashboard metrics failed to load from the API. Check
                      server connectivity and retry.
                    </span>
                    <button
                      type="button"
                      onClick={retryOverview}
                      className="font-mono-code bg-[#c83a06] px-3 py-1.5 text-[11px] font-semibold text-white uppercase hover:bg-[#a83004]"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  <div className="studio-panel p-5">
                    <p className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                      Projects
                    </p>
                    <p className="font-display mt-2 text-4xl font-black">
                      {loadingProjects ? "—" : projects.length}
                    </p>
                  </div>
                  <div className="studio-panel p-5">
                    <p className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                      Certificates
                    </p>
                    <p className="font-display mt-2 text-4xl font-black">
                      {loadingCertificates ? "—" : certificates.length}
                    </p>
                  </div>
                  <div className="studio-panel p-5">
                    <p className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                      Dev Log Notes
                    </p>
                    <p className="font-display mt-2 text-4xl font-black">
                      {loadingPosts ? "—" : posts.length}
                    </p>
                  </div>
                  <div className="studio-panel p-5">
                    <p className="font-mono-code flex items-center gap-1 text-[11px] text-emerald-400 uppercase">
                      <Eye className="h-3.5 w-3.5" /> Project Views
                    </p>
                    <p className="font-display mt-2 text-4xl font-black">
                      {loadingAnalytics
                        ? "—"
                        : (analytics?.totalProjectViews ?? 0)}
                    </p>
                  </div>
                  <div className="studio-panel p-5">
                    <p className="font-mono-code flex items-center gap-1 text-[11px] text-sky-400 uppercase">
                      <Download className="h-3.5 w-3.5" /> CV Downloads
                    </p>
                    <p className="font-display mt-2 text-4xl font-black">
                      {loadingAnalytics
                        ? "—"
                        : (analytics?.resumeDownloads ?? 0)}
                    </p>
                  </div>
                  <div className="studio-panel p-5">
                    <p className="font-mono-code flex items-center gap-1 text-[11px] text-amber-300 uppercase">
                      <Mail className="h-3.5 w-3.5" /> Unread Inbox
                    </p>
                    <p className="font-display mt-2 text-4xl font-black">
                      {loadingAnalytics
                        ? "—"
                        : (analytics?.unreadMessages ?? 0)}
                    </p>
                  </div>
                </div>

                {analytics?.projectViews?.length > 0 && (
                  <div className="studio-panel p-5">
                    <p className="font-mono-code mb-3 text-[11px] text-[#E8470A] uppercase">
                      Top Viewed Case Studies
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {analytics.projectViews.slice(0, 6).map((item) => (
                        <div
                          key={item.metricKey}
                          className="flex items-center justify-between border border-white/10 bg-black/40 px-3 py-2 font-mono-code text-xs"
                        >
                          <span className="truncate text-[#EAE4D5]">
                            /{item.entitySlug}
                          </span>
                          <span className="text-[#E8470A]">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="studio-panel flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    {health?.ok ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-amber-400" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">
                        API, MongoDB &amp; Cloudinary Status
                      </p>
                      <p className="font-mono-code text-xs text-[#EAE4D5]/60">
                        {health?.ok
                          ? `Connected • MongoDB ${health.dbConnected ? "Online" : "Offline"} • Cloudinary ${health.cloudinaryConfigured ? "Configured" : "Not Configured"}`
                          : "API unreachable"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTab("projects")}
                      className="font-mono-code bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
                    >
                      Manage Projects
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("inbox")}
                      className="font-mono-code border border-white/15 px-4 py-2 text-xs text-[#EAE4D5] uppercase"
                    >
                      Open Inbox
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "projects" && <ProjectsManager />}
            {tab === "certificates" && <CertificatesManager />}
            {tab === "posts" && <PostsManager />}
            {tab === "github" && <GitHubManager />}
            {tab === "linkedin" && <LinkedInManager />}
            {tab === "career" && <CareerManager />}
            {tab === "profile" && <ProfileManager />}
            {tab === "inbox" && <InboxManager />}
          </div>
        </div>
      </div>
    </>
  );
}
