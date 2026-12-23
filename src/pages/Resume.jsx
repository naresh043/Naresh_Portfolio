import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Download,
  ExternalLink,
  Printer,
  Copy,
  Github,
  Linkedin,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import {
  ScrollReveal,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import { RESUME_SKILLS } from "../data/skills";
import {
  useAboutData,
  useProjects,
  useSkillsData,
} from "../hooks/usePortfolioData";
import { getSafeHref } from "../utils/safeUrl";
import { trackSessionHit } from "../utils/analytics";
import { copyToClipboard } from "../utils/clipboard";

export default function Resume() {
  const { profile, experience, education } = useAboutData();
  const { skills } = useSkillsData();
  const projects = useProjects();
  const safeResumeUrl = getSafeHref(profile.resumeUrl, "/nareshresume.pdf");
  const isRemotePdf = /^https?:\/\//i.test(safeResumeUrl);
  const githubUrl = getSafeHref(
    (profile.socialLinks || []).find((s) => s.id === "github")?.url,
    "https://github.com/naresh043"
  );
  const linkedinUrl = getSafeHref(
    (profile.socialLinks || []).find((s) => s.id === "linkedin")?.url,
    "https://www.linkedin.com/in/nareshsanjeev"
  );
  const resumeSkills = Array.from(
    new Set([...RESUME_SKILLS, ...(skills || []).map((s) => s.name)])
  );

  const handleCopyEmail = () => copyToClipboard(profile.email, "Email");

  return (
    <>
      <PageMeta
        title="Resume & CV — MERN Stack Developer"
        description="Executive CV & downloadable PDF resume of Naresh Sanjeev (Sanjeevappa Gari Naresh) — Software Engineer & MERN Stack Developer in Bengaluru, India."
        path="/resume"
        keywords="Naresh Sanjeev Resume, Sanjeevappa Gari Naresh CV, MERN Stack Developer Resume, Bengaluru React Developer Resume"
        schema={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: `${SITE_URL}/resume`,
          mainEntity: {
            "@type": "Person",
            name: "Naresh Sanjeev",
            alternateName: "Sanjeevappa Gari Naresh",
            jobTitle: "MERN Stack Developer",
            url: SITE_URL,
          },
        }}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
        <div className="no-print">
          <EditorialPageHeader
            eyebrow="EXECUTIVE CV // PRINT & PDF"
            title="RESUME &"
            accentWord="CV"
            subtitle="Compact recruiter overview paired with the full downloadable PDF."
            watermark="CV"
            rightSlot={
              <div className="flex flex-wrap gap-2">
                <a
                  href={safeResumeUrl}
                  download="Naresh_Sanjeev_Resume.pdf"
                  onClick={() => {
                    trackSessionHit("resume", "pdf");
                    toast.success("Downloading Resume PDF...");
                  }}
                  className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#a83004]"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>

                <a
                  href={safeResumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-xs tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
                >
                  <ExternalLink className="h-4 w-4 text-[#E8470A]" />
                  Open PDF
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-xs tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
                >
                  <Printer className="h-4 w-4 text-[#E8470A]" />
                  Print
                </button>
              </div>
            }
          />
        </div>

        {/* Compact One-Page Executive Snapshot (no redundant essays) */}
        <ScrollReveal className="mt-8 w-full">
          <SpotlightCard className="studio-panel print-card space-y-6 p-6 sm:p-9">
            {/* Contact Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
              <div>
                <h2 className="font-display text-3xl font-black text-[#EAE4D5] sm:text-4xl">
                  {profile.fullName}
                </h2>
                <p className="font-mono-code mt-1 text-xs font-semibold tracking-[0.2em] text-[#E8470A] uppercase">
                  FRONTEND / {profile.role}
                </p>
              </div>

              <div className="flex flex-col gap-1 font-mono-code text-xs text-[#EAE4D5]/75">
                {profile.location && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#E8470A]" />
                    {profile.location}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={`Copy email address ${profile.email}`}
                  className="no-print inline-flex items-center gap-2 text-left transition hover:text-[#E8470A]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#E8470A]" />
                  {profile.email}
                  <Copy className="h-3 w-3 opacity-60" />
                </button>
                <span className="hidden items-center gap-2 print:inline-flex">
                  <Mail className="h-3.5 w-3.5 text-[#E8470A]" />
                  {profile.email}
                </span>
                {profile.phone && (
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#E8470A]" />
                    {profile.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Snapshot Grid: Experience + Education */}
            {(experience.length > 0 || education.length > 0) && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {experience.length > 0 && (
                  <div className="border border-white/10 bg-white/[0.02] p-4">
                    <p className="font-mono-code text-[10px] tracking-[0.2em] text-[#E8470A] uppercase">
                      EXPERIENCE ({experience.length})
                    </p>
                    <div className="mt-2 space-y-3">
                      {experience.map((item) => (
                        <div key={item._id || item.id}>
                          <p className="font-display text-xl font-bold text-[#EAE4D5]">
                            {item.role} — {item.company}
                          </p>
                          <p className="font-mono-code text-xs text-[#EAE4D5]/65">
                            {item.period}
                            {item.type ? ` • ${item.type}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {education.length > 0 && (
                  <div className="border border-white/10 bg-white/[0.02] p-4">
                    <p className="font-mono-code text-[10px] tracking-[0.2em] text-[#E8470A] uppercase">
                      EDUCATION
                    </p>
                    <div className="mt-2 space-y-3">
                      {education.slice(0, 2).map((edu) => (
                        <div key={edu._id || edu.id}>
                          <p className="font-display text-xl font-bold text-[#EAE4D5]">
                            {edu.degree} — {edu.scoreValue}
                          </p>
                          <p className="font-mono-code text-xs text-[#EAE4D5]/65">
                            {edu.institution}
                            {edu.year ? ` • ${edu.year}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Compact Projects Index */}
            <div>
              <p className="font-mono-code mb-2 text-[10px] tracking-[0.2em] text-[#E8470A] uppercase">
                SHIPPED PROJECTS ({projects.length})
              </p>
              <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <Link
                        to={`/projects/${proj.slug}`}
                        className="font-semibold text-[#EAE4D5] transition hover:text-[#E8470A]"
                      >
                        {proj.title}
                      </Link>
                      <span className="font-mono-code ml-2 text-[11px] text-[#EAE4D5]/65">
                        ({proj.period})
                      </span>
                    </div>
                    <div className="no-print flex items-center gap-3 font-mono-code text-[11px]">
                      <Link
                        to={`/projects/${proj.slug}`}
                        className="text-[#EAE4D5]/75 hover:text-[#E8470A]"
                      >
                        Case Study →
                      </Link>
                      {getSafeHref(proj.liveUrl) && (
                        <a
                          href={getSafeHref(proj.liveUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#E8470A] hover:underline"
                        >
                          Live ↗
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact Keywords */}
            <div className="flex flex-wrap items-center gap-1.5">
              {resumeSkills.map((skill) => (
                <span
                  key={skill}
                  className="font-mono-code border border-white/10 bg-white/[0.02] px-2.5 py-0.5 text-[11px] text-[#EAE4D5]/80"
                >
                  {skill}
                </span>
              ))}
            </div>

            {/* Profile Links */}
            <div className="no-print flex flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-5">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.02] px-4 py-2 text-xs text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
              >
                <Github className="h-4 w-4 text-[#E8470A]" />
                GitHub
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.02] px-4 py-2 text-xs text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
              >
                <Linkedin className="h-4 w-4 text-[#E8470A]" />
                LinkedIn
              </a>
            </div>
          </SpotlightCard>
        </ScrollReveal>

        {/* PDF Preview */}
        <ScrollReveal className="no-print mt-8">
          <div className="hidden overflow-hidden border border-white/15 bg-[#050505] md:block">
            <iframe
              src={
                isRemotePdf
                  ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(safeResumeUrl)}`
                  : safeResumeUrl
              }
              title="Naresh Sanjeev Resume PDF"
              className="h-[82vh] w-full border-0"
            />
            <div className="flex items-center justify-between border-t border-white/10 bg-[#0b0b0b] px-4 py-2 font-mono-code text-[11px] text-[#EAE4D5]/65">
              <span>
                {isRemotePdf
                  ? "Remote Cloud PDF Preview"
                  : "Inline PDF Preview — if blank in your browser, open directly."}
              </span>
              <a
                href={safeResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E8470A] hover:underline"
              >
                Open Direct PDF ↗
              </a>
            </div>
          </div>

          <div className="studio-panel p-5 text-center md:hidden">
            <p className="text-sm text-[#EAE4D5]/75">
              Mobile browsers often restrict inline PDF previews. Open or
              download the PDF directly below:
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={safeResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-code inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#c83a06] px-4 py-3 text-xs font-semibold text-white uppercase transition hover:bg-[#a83004]"
              >
                <ExternalLink className="h-4 w-4" />
                Open PDF in Browser
              </a>
              <a
                href={safeResumeUrl}
                download="Naresh_Sanjeev_Resume.pdf"
                onClick={() => trackSessionHit("resume", "pdf")}
                className="font-mono-code inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-3 text-xs text-[#EAE4D5] uppercase"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </>
  );
}
