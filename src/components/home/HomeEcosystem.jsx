import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CATEGORY_COLORS } from "../scene/sceneConstants";
import { setFocusedSkillCategory } from "../scene/ScrollStore";

export default function HomeEcosystem({ skills = [], projects = [] }) {
  const [selectedCat, setSelectedCat] = useState("All");
  const [selectedSkill, setSelectedSkill] = useState(null);

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    skills.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [skills]);

  const visibleSkills = useMemo(() => {
    if (selectedCat === "All") return skills;
    return skills.filter((s) => s.category === selectedCat);
  }, [skills, selectedCat]);

  const linkedProjects = useMemo(() => {
    if (!selectedSkill) return [];
    const used = selectedSkill.usedIn || [];
    return projects.filter((p) => used.includes(p.slug) || used.includes(p.id));
  }, [selectedSkill, projects]);

  const handleCategoryChange = (cat) => {
    setSelectedCat(cat);
    setSelectedSkill(null);
    setFocusedSkillCategory(cat);
  };

  return (
    <section
      id="stop-skills"
      className="relative px-4 py-20 sm:px-8 lg:py-32"
    >
      {/* Keep left open for 3D concentric TechEcosystem ring lattice */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/60 via-[#0a0a0a]/30 to-[#0a0a0a]/60 lg:bg-gradient-to-l lg:from-[#0a0a0a]/90 lg:via-[#0a0a0a]/48 lg:to-transparent"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-12 xl:pr-12">
        <div className="hidden lg:col-span-5 lg:block" aria-hidden="true" />

        <div className="border border-white/12 bg-[#0b0b0e]/82 p-6 sm:p-8 lg:col-span-7">
          <p className="font-mono-code text-[11px] tracking-[0.26em] text-[#E8470A] uppercase">
            03 / TECHNICAL ECOSYSTEM • {skills.length} TECHNOLOGIES
          </p>
          <h2 className="font-display mt-2 text-4xl font-black text-[#EAE4D5] sm:text-5xl">
            INTERACTIVE STACK <span className="text-[#E8470A]">LATTICE</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#EAE4D5]/75">
            Filter categories to illuminate nodes in the 3D ecosystem and trace
            which real shipped projects use each technology.
          </p>

          {/* Category Filter Pills */}
          <div
            role="group"
            aria-label="Filter technical ecosystem"
            className="mt-5 flex flex-wrap gap-1.5"
          >
            {categories.map((cat) => {
              const active = selectedCat === cat;
              const accent = CATEGORY_COLORS[cat] || "#E8470A";
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(cat)}
                  className="font-mono-code min-h-[38px] border px-3 py-1 text-[10px] font-semibold tracking-wider uppercase transition"
                  style={
                    active
                      ? {
                          borderColor: accent,
                          backgroundColor: `${accent}24`,
                          color: "#ffffff",
                        }
                      : {
                          borderColor: "rgba(255,255,255,0.16)",
                          backgroundColor: "rgba(0,0,0,0.45)",
                          color: "rgba(234,228,213,0.78)",
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Skill Nodes Grid */}
          <div className="mt-5 flex flex-wrap gap-2">
            {visibleSkills.map((skill) => {
              const isSelected = selectedSkill?.name === skill.name;
              const catColor =
                CATEGORY_COLORS[skill.category] || skill.color || "#EAE4D5";
              return (
                <button
                  key={skill._id || skill.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedSkill(isSelected ? null : skill)
                  }
                  onMouseEnter={() =>
                    setFocusedSkillCategory(skill.category || "All")
                  }
                  onMouseLeave={() => setFocusedSkillCategory(selectedCat)}
                  className={`font-mono-code inline-flex min-h-[38px] items-center gap-2 border px-3 py-1.5 text-[11px] transition ${
                    isSelected
                      ? "border-[#E8470A] bg-[#E8470A]/18 text-white"
                      : "border-white/12 bg-black/50 text-[#EAE4D5]/85 hover:border-white/40"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: catColor }}
                  />
                  {skill.name}
                </button>
              );
            })}
          </div>

          {/* Project Traceability Readout */}
          {selectedSkill && (
            <div className="mt-5 border border-[#E8470A]/45 bg-[#E8470A]/10 p-4">
              <p className="font-mono-code text-[10px] tracking-[0.2em] text-[#E8470A] uppercase">
                {selectedSkill.name} {"//"} {linkedProjects.length} LINKED
                PROJECT(S)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {linkedProjects.length > 0 ? (
                  linkedProjects.map((p) => (
                    <Link
                      key={p.id}
                      to={`/projects/${p.slug}`}
                      className="font-mono-code inline-flex min-h-[36px] items-center gap-1 border border-[#E8470A]/50 bg-[#0a0a0a] px-3 py-1 text-[11px] text-[#EAE4D5] uppercase transition hover:bg-[#c83a06] hover:text-white"
                    >
                      {p.shortTitle}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ))
                ) : (
                  <span className="font-mono-code text-xs text-[#EAE4D5]/70">
                    Core workflow capability across portfolio systems.
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
            <Link
              to="/skills"
              className="font-mono-code inline-flex items-center gap-2 text-xs text-[#E8470A] uppercase hover:underline"
            >
              Open Interactive Skills & Architecture Lab
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
