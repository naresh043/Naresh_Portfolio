import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Command } from "lucide-react";
import { useProfile } from "../../hooks/usePortfolioData";
import { getSafeHref } from "../../utils/safeUrl";
import InstallButton from "../pwa/InstallButton";

const FOOTER_LINKS = [
  { label: "Home", to: "/" },
  { label: "Projects", to: "/projects" },
  { label: "Architecture", to: "/skills" },
  { label: "Certificates", to: "/certificates" },
  { label: "Resume", to: "/resume" },
  { label: "About", to: "/about" },
  { label: "Dev Log", to: "/blog" },
  { label: "Activity", to: "/activity" },
  { label: "Contact", to: "/contact" },
];

function Footer({ onOpenPalette }) {
  const profile = useProfile();

  return (
    <footer className="no-print relative z-20 border-t border-white/[0.08] bg-[#0a0a0a]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 pt-8 pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#E8470A]" />
              <span className="font-display text-xl font-bold tracking-tight text-[#EAE4D5]">
                {profile.fullName}
              </span>
              <span className="font-mono-code rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] tracking-widest text-emerald-300 uppercase">
                {profile.availability}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#EAE4D5]/65">{profile.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(profile.socialLinks || []).map((item) => (
              <a
                key={item.id}
                href={getSafeHref(item.url, "#")}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex items-center gap-1 rounded border border-white/15 bg-white/[0.02] px-3 py-1.5 text-[11px] tracking-wider text-[#EAE4D5]/80 uppercase transition hover:border-[#E8470A] hover:text-white"
              >
                {item.title}
                <ArrowUpRight className="h-3 w-3 text-[#E8470A]" />
              </a>
            ))}
            <InstallButton variant="footer" />
            <button
              type="button"
              onClick={onOpenPalette}
              className="font-mono-code inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#E8470A]/40 bg-[#E8470A]/10 px-3 py-2 text-[11px] tracking-wider text-[#EAE4D5] uppercase transition hover:bg-[#E8470A] hover:text-white sm:min-h-0 sm:py-1.5"
            >
              <Command className="h-3 w-3" />
              Index
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-5 font-mono-code text-[11px] text-[#EAE4D5]/65 sm:flex-row sm:items-center">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-4 gap-y-2 uppercase"
          >
            {FOOTER_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="transition hover:text-[#E8470A]"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <p>
            © <span className="text-[#E8470A]">{new Date().getFullYear()}</span>{" "}
            {profile.brandName.toUpperCase()} — REACT • THREE.JS • FRAMER MOTION • LENIS
          </p>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
