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
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { fetchApiHealth, isApiConfigured } from "../../services/api";
import {
  useCertificates,
  usePosts,
  useProjects,
} from "../../hooks/usePortfolioData";
import PageMeta from "../../components/layout/PageMeta";
import ProjectsManager from "../../components/admin/ProjectsManager";
import CertificatesManager from "../../components/admin/CertificatesManager";
import PostsManager from "../../components/admin/PostsManager";
import CareerManager from "../../components/admin/CareerManager";
import ProfileManager from "../../components/admin/ProfileManager";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "posts", label: "Dev Log", icon: BookOpen },
  { id: "career", label: "Career & Skills", icon: Briefcase },
  { id: "profile", label: "Profile & CV", icon: UserCog },
];

export default function AdminDashboard() {
  const { user, isAuthenticated, checking, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");

  const projects = useProjects();
  const certificates = useCertificates();
  const posts = usePosts();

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
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/95 px-4 py-3 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E8470A]" />
              <div>
                <span className="font-mono-code text-xs font-semibold tracking-[0.22em] uppercase">
                  NARESH.DEV // CMS
                </span>
                <p className="font-mono-code text-[10px] text-[#EAE4D5]/50">
                  Signed in as {user?.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/"
                target="_blank"
                className="font-mono-code inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[11px] uppercase hover:border-[#E8470A]"
              >
                Live Site <ExternalLink className="h-3.5 w-3.5 text-[#E8470A]" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/admin/login");
                }}
                className="font-mono-code inline-flex items-center gap-1.5 border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-300 uppercase hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          {/* Tab Nav */}
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`font-mono-code inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                    tab === t.id
                      ? "border-[#E8470A] bg-[#E8470A] text-white"
                      : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/65 hover:border-white/30 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Active Workspace */}
          <div className="mt-8">
            {tab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="studio-panel p-5">
                    <p className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                      Published Projects
                    </p>
                    <p className="font-display mt-2 text-5xl font-black">
                      {projects.length}
                    </p>
                  </div>
                  <div className="studio-panel p-5">
                    <p className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                      Certificates
                    </p>
                    <p className="font-display mt-2 text-5xl font-black">
                      {certificates.length}
                    </p>
                  </div>
                  <div className="studio-panel p-5">
                    <p className="font-mono-code text-[11px] text-[#E8470A] uppercase">
                      Dev Log Entries
                    </p>
                    <p className="font-display mt-2 text-5xl font-black">
                      {posts.length}
                    </p>
                  </div>
                </div>

                <div className="studio-panel flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    {health?.ok ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-amber-400" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">
                        API & Cloudinary Status
                      </p>
                      <p className="font-mono-code text-xs text-[#EAE4D5]/60">
                        {health?.ok
                          ? `Connected • Cloudinary ${health.cloudinaryConfigured ? "Configured" : "Not Configured"}`
                          : "API unreachable"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTab("projects")}
                      className="font-mono-code bg-[#E8470A] px-4 py-2 text-xs font-semibold text-white uppercase"
                    >
                      Manage Projects
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("certificates")}
                      className="font-mono-code border border-white/15 px-4 py-2 text-xs text-[#EAE4D5] uppercase"
                    >
                      Add Certificate
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "projects" && <ProjectsManager />}
            {tab === "certificates" && <CertificatesManager />}
            {tab === "posts" && <PostsManager />}
            {tab === "career" && <CareerManager />}
            {tab === "profile" && <ProfileManager />}
          </div>
        </div>
      </div>
    </>
  );
}
