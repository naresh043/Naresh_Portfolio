import { Link } from "react-router-dom";
import { ArrowRight, Github, Linkedin } from "lucide-react";

/**
 * Spatial overview for Stop 05 — Developer Activity.
 * Strictly displays real API data or honest standby status; zero fabricated metrics.
 */
export default function HomeActivity({
  profileData,
  reposData,
  contributionsData,
  linkedInCount = 0,
  apiConfigured = false,
}) {
  const ghProfile = profileData?.profile;
  const repoList = reposData?.repositories || [];
  const hasRealContrib = contributionsData?.available === true;

  const stats = [
    {
      label: "Public Repos",
      value:
        ghProfile?.publicRepos !== undefined
          ? String(ghProfile.publicRepos)
          : repoList.length > 0
            ? String(repoList.length)
            : "Live Sync",
    },
    {
      label: "Followers",
      value:
        ghProfile?.followers !== undefined
          ? String(ghProfile.followers)
          : "On /activity",
    },
    {
      label: "Contributions",
      value: hasRealContrib
        ? String(contributionsData.totalContributions)
        : "GitHub Graph",
    },
    {
      label: "LinkedIn Notes",
      value:
        apiConfigured && linkedInCount > 0 ? String(linkedInCount) : "Curated",
    },
  ];

  return (
    <section
      id="stop-activity"
      className="relative px-4 py-20 sm:px-8 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/60 via-[#0a0a0a]/30 to-[#0a0a0a]/60"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="max-w-2xl border border-white/12 bg-[#0b0b0e]/84 p-6 sm:p-8">
          <p className="font-mono-code text-[11px] tracking-[0.26em] text-[#E8470A] uppercase">
            05 / DEVELOPER ACTIVITY
          </p>
          <h2 className="font-display mt-2 text-4xl font-black text-[#EAE4D5] sm:text-5xl">
            SHIPPING &amp; <span className="text-[#E8470A]">SIGNALS</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#EAE4D5]/75">
            Cached public GitHub repository metrics, contribution calendar, and
            curated LinkedIn engineering milestones.{" "}
            {!hasRealContrib &&
              "Connect the portfolio backend on /activity for live API telemetry — no placeholder numbers are shown here."}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((item) => (
              <div
                key={item.label}
                className="border border-white/10 bg-black/50 p-3.5"
              >
                <p className="font-mono-code text-[10px] tracking-[0.14em] text-[#EAE4D5]/65 uppercase">
                  {item.label}
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-[#EAE4D5]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link
              to="/activity"
              className="font-mono-code inline-flex min-h-[42px] items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase transition hover:bg-[#a83004]"
            >
              Open Full Activity Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href="https://github.com/naresh043"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
            >
              <Github className="h-3.5 w-3.5 text-[#E8470A]" />
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/nareshsanjeev"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[42px] items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs text-[#EAE4D5] uppercase transition hover:border-[#E8470A]"
            >
              <Linkedin className="h-3.5 w-3.5 text-[#E8470A]" />
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
