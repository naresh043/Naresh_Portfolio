import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  MessageSquare,
} from "lucide-react";
import { SiGmail, SiInstagram, SiX } from "react-icons/si";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { ScrollReveal } from "../motion/ScrollEffects";
import { getSafeHref } from "../../utils/safeUrl";
import { copyToClipboard } from "../../utils/clipboard";
import { trackSessionHit } from "../../utils/analytics";

export default function HomeContact({ profile }) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    profile.email
  )}`;
  const githubSocial = (profile.socialLinks || []).find(
    (s) => s.id === "github"
  );
  const linkedinSocial = (profile.socialLinks || []).find(
    (s) => s.id === "linkedin"
  );
  const instagramSocial = (profile.socialLinks || []).find(
    (s) => s.id === "instagram"
  );
  const xSocial = (profile.socialLinks || []).find((s) => s.id === "x");

  const handleCopyEmail = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyToClipboard(profile.email, "Email");
    if (ok) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  return (
    <section
      id="stop-contact"
      className="relative px-4 py-14 sm:px-8 lg:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/55 via-[#0a0a0a]/72 to-[#0a0a0a]/92"
      />

      <div className="relative z-10 mx-auto max-w-7xl xl:pr-12">
        <ScrollReveal>
          <p className="font-mono-code text-[11px] tracking-[0.28em] text-[#E8470A] uppercase">
            06 / FINAL DESTINATION • CONTACT
          </p>

          <h2 className="font-display mt-2 text-4xl font-black text-[#EAE4D5] sm:text-5xl lg:text-6xl">
            LET’S BUILD <span className="text-[#E8470A]">SOMETHING</span> THAT
            MATTERS.
          </h2>
          <p className="mt-2 text-sm italic text-[#EAE4D5]/72 sm:text-base">
            Open to Frontend &amp; MERN Stack roles — or just say hello.
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href={getSafeHref(profile.resumeUrl, "/nareshresume.pdf")}
              download="Naresh_Sanjeev_Resume.pdf"
              onClick={() => trackSessionHit("resume", "pdf")}
              className="font-mono-code inline-flex min-h-[44px] items-center gap-2 bg-[#c83a06] px-4 py-2.5 text-xs font-semibold text-white uppercase transition hover:bg-[#a83004]"
            >
              <Download className="h-4 w-4" />
              Download Resume
            </a>
            <Link
              to="/projects"
              className="font-mono-code inline-flex min-h-[44px] items-center gap-2 border border-white/20 bg-[#0a0a0a]/70 px-4 py-2.5 text-xs text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
            >
              Explore Archive
              <ArrowRight className="h-3.5 w-3.5 text-[#E8470A]" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-6 divide-y divide-white/[0.1] border-y border-white/[0.1] bg-[#0a0a0a]/62 px-2 sm:px-5">
          <div className="flex w-full items-center justify-between gap-3 py-3.5">
            <a
              href={gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open Gmail to compose email to ${profile.email}`}
              className="group flex min-w-0 flex-1 items-center gap-3 text-left transition sm:gap-5"
            >
              <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                <span className="font-mono-code text-xs text-[#E8470A]">
                  01
                </span>
                <span className="flex h-8 w-8 items-center justify-center border border-white/15 bg-white/[0.04] sm:h-10 sm:w-10">
                  <SiGmail
                    className="h-4 w-4 text-[#EA4335] sm:h-5 sm:w-5"
                    aria-hidden="true"
                  />
                </span>
              </span>
              <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/88 transition group-hover:translate-x-1.5 group-hover:text-white sm:text-4xl">
                Gmail — {profile.email}
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy ${profile.email}`}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 border border-white/20 bg-white/[0.04] px-3 py-2 font-mono-code text-xs text-[#EAE4D5]/85 uppercase transition hover:border-[#E8470A] hover:text-[#E8470A]"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {[
            {
              num: "02",
              label: `GitHub — ${githubSocial?.handle || "@naresh043"}`,
              href: getSafeHref(
                githubSocial?.url,
                "https://github.com/naresh043"
              ),
              Icon: FaGithub,
              iconColor: "text-[#EAE4D5]",
            },
            {
              num: "03",
              label: `LinkedIn — ${linkedinSocial?.handle || "/in/nareshsanjeev"}`,
              href: getSafeHref(
                linkedinSocial?.url,
                "https://www.linkedin.com/in/nareshsanjeev"
              ),
              Icon: FaLinkedinIn,
              iconColor: "text-[#0A66C2]",
            },
            {
              num: "04",
              label: `Instagram — ${instagramSocial?.handle || "@nareshsanjeev07"}`,
              href: getSafeHref(
                instagramSocial?.url,
                "https://www.instagram.com/nareshsanjeev07"
              ),
              Icon: SiInstagram,
              iconColor: "text-[#E4405F]",
            },
            {
              num: "05",
              label: `X — ${xSocial?.handle || "@nareshsanjeev07"}`,
              href: getSafeHref(xSocial?.url, "https://x.com/nareshsanjeev07"),
              Icon: SiX,
              iconColor: "text-[#EAE4D5]",
            },
          ].map(({ num, label, href, Icon, iconColor }) => (
            <a
              key={num}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between gap-3 py-3.5 transition"
            >
              <div className="flex min-w-0 items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
                <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span className="font-mono-code text-xs text-[#E8470A]">
                    {num}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center border border-white/15 bg-white/[0.04] sm:h-10 sm:w-10">
                    <Icon
                      className={`h-4 w-4 ${iconColor} sm:h-5 sm:w-5`}
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/88 transition group-hover:text-white sm:text-4xl">
                  {label}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#EAE4D5]/55 transition group-hover:text-[#E8470A]" />
            </a>
          ))}

          <Link
            to="/contact"
            className="group flex w-full items-center justify-between gap-3 py-3.5 transition"
          >
            <div className="flex min-w-0 items-center gap-3 transition-transform duration-200 group-hover:translate-x-2 sm:gap-5">
              <span className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3">
                <span className="font-mono-code text-xs text-[#E8470A]">
                  06
                </span>
                <span className="flex h-8 w-8 items-center justify-center border border-[#E8470A]/45 bg-[#E8470A]/12 sm:h-10 sm:w-10">
                  <MessageSquare
                    className="h-4 w-4 text-[#E8470A] sm:h-5 sm:w-5"
                    aria-hidden="true"
                  />
                </span>
              </span>
              <span className="truncate font-display text-xl font-bold text-[#EAE4D5]/88 transition group-hover:text-white sm:text-4xl">
                Direct Message Form
              </span>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#EAE4D5]/55 transition group-hover:text-[#E8470A]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
