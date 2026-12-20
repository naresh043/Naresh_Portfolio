import { useState } from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Home,
  FolderGit2,
  Cpu,
  Award,
  FileText,
  User,
  BookOpen,
  Mail,
  Copy,
  Download,
  ExternalLink,
  Search,
  X,
} from "lucide-react";
import {
  usePosts,
  useProfile,
  useProjects,
} from "../../hooks/usePortfolioData";
import { getSafeHref } from "../../utils/safeUrl";
import { trackSessionHit } from "../../utils/analytics";

const NAV_COMMANDS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Projects Archive", to: "/projects", icon: FolderGit2 },
  { label: "System Architecture & Tech", to: "/skills", icon: Cpu },
  { label: "Certificates", to: "/certificates", icon: Award },
  { label: "Resume / CV", to: "/resume", icon: FileText },
  { label: "About & Experience", to: "/about", icon: User },
  { label: "Dev Log", to: "/blog", icon: BookOpen },
  { label: "Contact", to: "/contact", icon: Mail },
];

export default function CommandPalette({ open, setOpen }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const profile = useProfile();
  const projects = useProjects();
  const posts = usePosts();

  const runAction = (fn) => {
    setOpen(false);
    setSearch("");
    fn();
  };

  const copyText = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied to clipboard`);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`);
    }
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Portfolio Command Palette"
    >
      <div className="flex items-center border-b border-white/10 px-3">
        <Search className="h-4 w-4 shrink-0 text-[#E8470A]" />
        <Command.Input
          value={search}
          onValueChange={setSearch}
          placeholder="Jump to a route, case study, or action..."
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close command palette"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[#EAE4D5]/70 transition hover:text-white sm:hidden"
        >
          <X className="h-4 w-4" />
        </button>
        <kbd className="font-mono-code hidden rounded border border-white/15 bg-black/50 px-1.5 py-0.5 text-[10px] text-[#EAE4D5]/60 sm:inline">
          ESC
        </kbd>
      </div>

      <Command.List data-lenis-prevent>
        <Command.Empty>No matching routes or actions found.</Command.Empty>

        <Command.Group heading="Navigation">
          {NAV_COMMANDS.map((item) => {
            const Icon = item.icon;
            return (
              <Command.Item
                key={item.to}
                value={`page ${item.label}`}
                onSelect={() => runAction(() => navigate(item.to))}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[#E8470A]" />
                  <span>{item.label}</span>
                </span>
                <span className="font-mono-code text-[11px] text-[#EAE4D5]/45">
                  {item.to}
                </span>
              </Command.Item>
            );
          })}
        </Command.Group>

        <Command.Group heading="Case Studies">
          {projects.map((project) => (
            <Command.Item
              key={project.id}
              value={`project ${project.title} ${project.tech.join(" ")}`}
              onSelect={() =>
                runAction(() => navigate(`/projects/${project.slug}`))
              }
            >
              <span className="flex items-center gap-2.5">
                <FolderGit2 className="h-4 w-4 text-[#E8470A]" />
                <span>{project.title}</span>
              </span>
              <span className="font-mono-code text-[11px] text-[#EAE4D5]/55">
                Case Study →
              </span>
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading="Dev Log">
          {posts.map((post) => (
            <Command.Item
              key={post.id || post.slug}
              value={`blog post ${post.title} ${(post.tags || []).join(" ")}`}
              onSelect={() =>
                runAction(() => navigate(`/blog/${post.slug || post.id}`))
              }
            >
              <span className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-[#E8470A]" />
                <span>{post.title}</span>
              </span>
              <span className="font-mono-code text-[11px] text-[#EAE4D5]/55">
                Read Note →
              </span>
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading="Quick Actions">
          <Command.Item
            value="copy email naresh732003@gmail.com"
            onSelect={() =>
              runAction(() => copyText(profile.email, "Email address"))
            }
          >
            <span className="flex items-center gap-2.5">
              <Copy className="h-4 w-4 text-emerald-400" />
              <span>Copy Email ({profile.email})</span>
            </span>
          </Command.Item>

          <Command.Item
            value="download resume pdf cv"
            onSelect={() =>
              runAction(() => {
                const safeResume = getSafeHref(
                  profile.resumeUrl,
                  "/nareshresume.pdf"
                );
                const a = document.createElement("a");
                a.href = safeResume;
                a.download = "Naresh_Sanjeev_Resume.pdf";
                a.click();
                trackSessionHit("resume", "pdf");
                toast.success("Downloading Resume PDF...");
              })
            }
          >
            <span className="flex items-center gap-2.5">
              <Download className="h-4 w-4 text-[#E8470A]" />
              <span>Download Resume PDF</span>
            </span>
          </Command.Item>

          {(profile.socialLinks || []).slice(0, 2).map((s) => (
            <Command.Item
              key={s.id}
              value={`open ${s.title} ${s.handle}`}
              onSelect={() =>
                runAction(() => {
                  const safeUrl = getSafeHref(s.url);
                  if (safeUrl) {
                    window.open(safeUrl, "_blank", "noopener,noreferrer");
                  }
                })
              }
            >
              <span className="flex items-center gap-2.5">
                <ExternalLink className="h-4 w-4 text-[#EAE4D5]/60" />
                <span>Open {s.title}</span>
              </span>
              <span className="font-mono-code text-[11px] text-[#EAE4D5]/45">
                {s.handle}
              </span>
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
