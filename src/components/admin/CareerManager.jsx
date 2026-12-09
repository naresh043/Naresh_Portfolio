import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { adminApi, formatApiError } from "../../services/api";
import {
  useAboutData,
  useProjects,
  useSkillsData,
} from "../../hooks/usePortfolioData";
import SelectOrCustom from "./SelectOrCustom";

const EXP_TYPE_OPTIONS = [
  "Full-Time",
  "Internship",
  "Remote Internship",
  "Part-Time",
  "Freelance",
  "Contract",
];

const SKILL_CATEGORY_OPTIONS = [
  "Frontend",
  "State",
  "Backend",
  "Database",
  "Security",
  "Tools",
  "Cloud & DevOps",
];

const SKILL_ICON_PRESETS = [
  { label: "React", value: "react", color: "#61DAFB" },
  { label: "Node.js", value: "nodejs", color: "#5FA04E" },
  { label: "Express.js", value: "express", color: "#EAE4D5" },
  { label: "MongoDB", value: "mongodb", color: "#47A248" },
  { label: "JavaScript", value: "javascript", color: "#F7DF1E" },
  { label: "HTML5", value: "html5", color: "#E34F26" },
  { label: "CSS3", value: "css3", color: "#1572B6" },
  { label: "Tailwind CSS", value: "tailwind", color: "#06B6D4" },
  { label: "Redux Toolkit", value: "redux", color: "#764ABC" },
  { label: "Bootstrap", value: "bootstrap", color: "#7952B3" },
  { label: "JWT Auth", value: "jwt", color: "#E8470A" },
  { label: "Bcrypt", value: "bcrypt", color: "#F59E0B" },
  { label: "Git", value: "git", color: "#F05032" },
  { label: "GitHub", value: "github", color: "#EAE4D5" },
  { label: "Postman", value: "postman", color: "#FF6C37" },
];

export default function CareerManager() {
  const queryClient = useQueryClient();
  const { experience: fallbackExp, education: fallbackEdu } = useAboutData();
  const { skills: fallbackSkills } = useSkillsData();
  const fallbackProjects = useProjects();

  const { data: dbExperience } = useQuery({
    queryKey: ["admin-experience"],
    queryFn: adminApi.getExperience,
  });
  const { data: dbEducation } = useQuery({
    queryKey: ["admin-education"],
    queryFn: adminApi.getEducation,
  });
  const { data: dbSkills, isLoading: skillsLoading } = useQuery({
    queryKey: ["admin-skills"],
    queryFn: adminApi.getSkills,
  });
  const { data: dbProjects } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: adminApi.getAllProjects,
  });

  const experience = dbExperience ?? fallbackExp;
  const education = dbEducation ?? fallbackEdu;
  const skills = dbSkills ?? fallbackSkills;
  const projects = dbProjects ?? fallbackProjects;

  const [expForm, setExpForm] = useState({
    role: "",
    company: "",
    type: "Full-Time",
    period: "2026 – Present",
    stackCsv: "React, Node.js, MongoDB",
    bulletsText: "",
  });
  const [skillForm, setSkillForm] = useState({
    name: "",
    category: "Backend",
    iconKey: "react",
    color: "#E8470A",
    usedInCsv: "inventory-order-system",
  });
  const [savingExp, setSavingExp] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-experience"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-education"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-skills"] }),
      queryClient.invalidateQueries({ queryKey: ["portfolio-snapshot"] }),
    ]);
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    setSavingExp(true);
    try {
      await adminApi.createExperience({
        role: expForm.role.trim(),
        company: expForm.company.trim(),
        type: expForm.type.trim(),
        period: expForm.period.trim(),
        stack: expForm.stackCsv
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        bullets: expForm.bulletsText
          .split("\n")
          .map((b) => b.trim())
          .filter(Boolean),
        sortOrder: experience.length + 1,
      });
      toast.success("Experience added");
      setExpForm({
        role: "",
        company: "",
        type: "Full-Time",
        period: "2026 – Present",
        stackCsv: "React, Node.js, MongoDB",
        bulletsText: "",
      });
      await refresh();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to add experience"));
    } finally {
      setSavingExp(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    setSavingSkill(true);
    try {
      const created = await adminApi.createSkill({
        name: skillForm.name.trim(),
        category: skillForm.category.trim(),
        iconKey: skillForm.iconKey.trim(),
        color: skillForm.color.trim(),
        usedIn: skillForm.usedInCsv
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sortOrder: skills.length + 1,
      });
      if (!created?._id) {
        throw new Error("Skill was not returned by backend API.");
      }
      toast.success("Skill orb added");
      setSkillForm({
        name: "",
        category: "Backend",
        iconKey: "react",
        color: "#E8470A",
        usedInCsv: "inventory-order-system",
      });
      await refresh();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to add skill"));
    } finally {
      setSavingSkill(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Experience */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
          EXPERIENCE & INTERNSHIPS
        </h2>

        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {experience.map((exp) => (
            <div
              key={exp._id || exp.id}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-display text-xl font-bold text-[#EAE4D5]">
                  {exp.role} — {exp.company}
                </p>
                <p className="font-mono-code text-xs text-[#E8470A]">
                  {exp.period} • {exp.type}
                </p>
              </div>
              {exp._id && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await adminApi.deleteExperience(exp._id);
                      toast.success("Removed experience");
                      await refresh();
                    } catch (err) {
                      toast.error(formatApiError(err, "Failed to remove experience"));
                    }
                  }}
                  className="font-mono-code inline-flex w-fit cursor-pointer items-center gap-1 border border-rose-500/30 px-3 py-1 text-xs text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddExperience} className="studio-panel space-y-3 p-5">
          <h3 className="font-mono-code text-xs font-semibold text-[#E8470A] uppercase">
            Add New Role / Internship
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Role Title"
              value={expForm.role}
              onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              required
              placeholder="Company"
              value={expForm.company}
              onChange={(e) =>
                setExpForm({ ...expForm, company: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <SelectOrCustom
              label="Employment Type"
              value={expForm.type}
              onChange={(val) => setExpForm({ ...expForm, type: val })}
              options={EXP_TYPE_OPTIONS}
              placeholder="e.g. Research Fellowship"
            />
              <div>
                <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                  Period
                </label>
                <input
                  required
                  placeholder="Period (e.g. Jun 2026 – Present)"
                  value={expForm.period}
                  onChange={(e) =>
                    setExpForm({ ...expForm, period: e.target.value })
                  }
                  className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                />
              </div>
            </div>
            <input
              placeholder="Tech Stack (comma-separated, e.g. React, Node.js, MongoDB)"
              value={expForm.stackCsv}
              onChange={(e) =>
                setExpForm({ ...expForm, stackCsv: e.target.value })
              }
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <textarea
            rows={3}
            placeholder="Impact bullets (one per line)"
            value={expForm.bulletsText}
            onChange={(e) =>
              setExpForm({ ...expForm, bulletsText: e.target.value })
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />
          <button
            type="submit"
            disabled={savingExp}
            className="font-mono-code inline-flex items-center gap-2 bg-[#E8470A] px-4 py-2 text-xs font-semibold text-white uppercase"
          >
            {savingExp ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            Add Experience
          </button>
        </form>
      </section>

      {/* Education Summary */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-black text-[#EAE4D5]">
          EDUCATION ({education.length})
        </h2>
        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {education.map((edu) => (
            <div key={edu._id || edu.id} className="p-4">
              <p className="font-display text-xl font-bold text-[#EAE4D5]">
                {edu.degree} — {edu.scoreValue}
              </p>
              <p className="font-mono-code text-xs text-[#EAE4D5]/60">
                {edu.institution} • {edu.year}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Skills Orbs */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-black text-[#EAE4D5]">
          SKILL TRACEABILITY ORBS ({skills.length})
        </h2>
        {skillsLoading && (
          <p className="font-mono-code text-xs text-[#EAE4D5]/60">
            Syncing skill orbs from database...
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <div
              key={s._id || s.name}
              className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.02] px-3 py-1.5 text-xs text-[#EAE4D5]"
            >
              <span>{s.name}</span>
              {s._id && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await adminApi.deleteSkill(s._id);
                      toast.success("Skill removed");
                      await refresh();
                    } catch (err) {
                      toast.error(formatApiError(err, "Failed to remove skill"));
                    }
                  }}
                  aria-label={`Remove ${s.name}`}
                  className="cursor-pointer text-rose-400 hover:text-rose-300"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddSkill} className="studio-panel space-y-4 p-5">
          <h3 className="font-mono-code text-xs font-semibold text-[#E8470A] uppercase">
            Add Skill Orb
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                Skill Name
              </label>
              <input
                required
                placeholder="Name (e.g. Docker)"
                value={skillForm.name}
                onChange={(e) =>
                  setSkillForm({ ...skillForm, name: e.target.value })
                }
                className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
              />
            </div>
            <SelectOrCustom
              label="Category"
              value={skillForm.category}
              onChange={(val) => setSkillForm({ ...skillForm, category: val })}
              options={SKILL_CATEGORY_OPTIONS}
              placeholder="e.g. AI / ML"
            />
            <SelectOrCustom
              label="Icon Preset"
              value={skillForm.iconKey}
              onChange={(val) => {
                const match = SKILL_ICON_PRESETS.find((p) => p.value === val);
                setSkillForm({
                  ...skillForm,
                  iconKey: val,
                  color: match ? match.color : skillForm.color,
                });
              }}
              options={SKILL_ICON_PRESETS.map((p) => ({
                label: p.label,
                value: p.value,
              }))}
              placeholder="Custom iconKey"
            />
            <div>
              <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                Orb Color Hex
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(skillForm.color) ? skillForm.color : "#E8470A"}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, color: e.target.value })
                  }
                  className="h-9 w-11 shrink-0 cursor-pointer border border-white/15 bg-black/40 p-0.5"
                />
                <input
                  placeholder="#E8470A"
                  value={skillForm.color}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, color: e.target.value })
                  }
                  className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono-code block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
              Used In Projects (click to toggle)
            </label>
            <div className="flex flex-wrap gap-2">
              {(projects || []).map((p) => {
                const current = skillForm.usedInCsv
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
                const selected = current.includes(p.slug);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? current.filter((s) => s !== p.slug)
                        : [...current, p.slug];
                      setSkillForm({ ...skillForm, usedInCsv: next.join(", ") });
                    }}
                    className={`font-mono-code border px-2.5 py-1 text-xs transition ${
                      selected
                        ? "border-[#E8470A] bg-[#E8470A]/20 text-[#EAE4D5]"
                        : "border-white/15 bg-black/30 text-[#EAE4D5]/60 hover:border-white/35"
                    }`}
                  >
                    {p.shortTitle || p.title}
                  </button>
                );
              })}
            </div>
            <input
              placeholder="Project Slugs (comma-sep)"
              value={skillForm.usedInCsv}
              onChange={(e) =>
                setSkillForm({ ...skillForm, usedInCsv: e.target.value })
              }
              className="w-full border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#EAE4D5]/80 outline-none focus:border-[#E8470A]"
            />
          </div>
          <button
            type="submit"
            disabled={savingSkill}
            className="font-mono-code inline-flex cursor-pointer items-center gap-2 bg-[#E8470A] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#ff5719] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingSkill ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            Add Skill Orb
          </button>
        </form>
      </section>
    </div>
  );
}
