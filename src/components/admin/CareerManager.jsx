import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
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

const EDU_ICON_OPTIONS = [
  { label: "University (B.Tech)", value: "university" },
  { label: "Diploma / Graduation", value: "graduation" },
  { label: "School (SSC)", value: "school" },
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

const EMPTY_EXP = {
  role: "",
  company: "",
  type: "Full-Time",
  period: "2026 – Present",
  stackCsv: "React, Node.js, MongoDB",
  bulletsText: "",
  sortOrder: null,
};

const EMPTY_EDU = {
  degree: "",
  institution: "",
  location: "",
  board: "",
  scoreValue: "",
  year: "2026",
  iconType: "university",
  sortOrder: null,
};

const EMPTY_SKILL = {
  name: "",
  category: "Backend",
  iconKey: "react",
  color: "#E8470A",
  usedInCsv: "inventory-order-system",
  sortOrder: null,
};

const EMPTY_LAYER = {
  step: "05",
  layer: "",
  accent: "#E8470A",
  title: "",
  description: "",
  patternsCsv: "",
  sortOrder: null,
};

export default function CareerManager() {
  const queryClient = useQueryClient();
  const { experience: fallbackExp, education: fallbackEdu } = useAboutData();
  const { skills: fallbackSkills, architectureFlow: fallbackArch } =
    useSkillsData();
  const fallbackProjects = useProjects();

  const {
    data: dbExperience,
    isError: errExp,
    refetch: refetchExp,
  } = useQuery({
    queryKey: ["admin-experience"],
    queryFn: adminApi.getExperience,
  });
  const {
    data: dbEducation,
    isError: errEdu,
    refetch: refetchEdu,
  } = useQuery({
    queryKey: ["admin-education"],
    queryFn: adminApi.getEducation,
  });
  const {
    data: dbSkillsData,
    isLoading: skillsLoading,
    isError: errSkills,
    refetch: refetchSkills,
  } = useQuery({
    queryKey: ["admin-skills"],
    queryFn: adminApi.getSkills,
  });
  const { data: dbProjects } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: adminApi.getAllProjects,
  });

  const hasCareerError = errExp || errEdu || errSkills;
  const retryCareer = () => {
    refetchExp();
    refetchEdu();
    refetchSkills();
  };

  const experience = dbExperience ?? fallbackExp;
  const education = dbEducation ?? fallbackEdu;
  const skills = dbSkillsData?.skills ?? fallbackSkills;
  const architectureFlow = dbSkillsData?.architectureFlow ?? fallbackArch;
  const projects = dbProjects ?? fallbackProjects;

  const [editingExpId, setEditingExpId] = useState(null);
  const [expForm, setExpForm] = useState(EMPTY_EXP);
  const [savingExp, setSavingExp] = useState(false);

  const [editingEduId, setEditingEduId] = useState(null);
  const [eduForm, setEduForm] = useState(EMPTY_EDU);
  const [savingEdu, setSavingEdu] = useState(false);

  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL);
  const [savingSkill, setSavingSkill] = useState(false);

  const [editingLayerId, setEditingLayerId] = useState(null);
  const [layerForm, setLayerForm] = useState(EMPTY_LAYER);
  const [savingLayer, setSavingLayer] = useState(false);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-experience"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-education"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-skills"] }),
      queryClient.invalidateQueries({ queryKey: ["portfolio-snapshot"] }),
    ]);
  };

  const splitCsv = (val) =>
    String(val || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSaveExperience = async (e) => {
    e.preventDefault();
    setSavingExp(true);
    const payload = {
      role: expForm.role.trim(),
      company: expForm.company.trim(),
      type: expForm.type.trim(),
      period: expForm.period.trim(),
      stack: splitCsv(expForm.stackCsv),
      bullets: expForm.bulletsText
        .split("\n")
        .map((b) => b.trim())
        .filter(Boolean),
      sortOrder:
        typeof expForm.sortOrder === "number"
          ? expForm.sortOrder
          : experience.length + 1,
    };

    try {
      if (editingExpId) {
        await adminApi.updateExperience(editingExpId, payload);
        toast.success("Experience updated");
      } else {
        await adminApi.createExperience(payload);
        toast.success("Experience added");
      }
      setEditingExpId(null);
      setExpForm(EMPTY_EXP);
      await refresh();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save experience"));
    } finally {
      setSavingExp(false);
    }
  };

  const handleSaveEducation = async (e) => {
    e.preventDefault();
    setSavingEdu(true);
    const payload = {
      degree: eduForm.degree.trim(),
      institution: eduForm.institution.trim(),
      location: eduForm.location.trim(),
      board: eduForm.board.trim(),
      scoreValue: eduForm.scoreValue.trim(),
      year: eduForm.year.trim(),
      iconType: eduForm.iconType,
      sortOrder:
        typeof eduForm.sortOrder === "number"
          ? eduForm.sortOrder
          : education.length + 1,
    };

    try {
      if (editingEduId) {
        await adminApi.updateEducation(editingEduId, payload);
        toast.success("Education updated");
      } else {
        await adminApi.createEducation(payload);
        toast.success("Education added");
      }
      setEditingEduId(null);
      setEduForm(EMPTY_EDU);
      await refresh();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save education"));
    } finally {
      setSavingEdu(false);
    }
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    setSavingSkill(true);
    const payload = {
      name: skillForm.name.trim(),
      category: skillForm.category.trim(),
      iconKey: skillForm.iconKey.trim(),
      color: skillForm.color.trim(),
      usedIn: splitCsv(skillForm.usedInCsv),
      sortOrder:
        typeof skillForm.sortOrder === "number"
          ? skillForm.sortOrder
          : skills.length + 1,
    };

    try {
      if (editingSkillId) {
        await adminApi.updateSkill(editingSkillId, payload);
        toast.success("Skill orb updated");
      } else {
        const created = await adminApi.createSkill(payload);
        if (!created?._id) {
          throw new Error("Skill was not returned by backend API.");
        }
        toast.success("Skill orb added");
      }
      setEditingSkillId(null);
      setSkillForm(EMPTY_SKILL);
      await refresh();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save skill"));
    } finally {
      setSavingSkill(false);
    }
  };

  const handleSaveLayer = async (e) => {
    e.preventDefault();
    setSavingLayer(true);
    const payload = {
      step: layerForm.step.trim(),
      layer: layerForm.layer.trim(),
      accent: layerForm.accent.trim(),
      title: layerForm.title.trim(),
      description: layerForm.description.trim(),
      patterns: splitCsv(layerForm.patternsCsv),
      sortOrder:
        typeof layerForm.sortOrder === "number"
          ? layerForm.sortOrder
          : Number(layerForm.step) || architectureFlow.length + 1,
    };

    try {
      if (editingLayerId) {
        await adminApi.updateArchitectureLayer(editingLayerId, payload);
        toast.success("Architecture layer updated");
      } else {
        await adminApi.createArchitectureLayer(payload);
        toast.success("Architecture layer added");
      }
      setEditingLayerId(null);
      setLayerForm(EMPTY_LAYER);
      await refresh();
    } catch (err) {
      toast.error(formatApiError(err, "Failed to save architecture layer"));
    } finally {
      setSavingLayer(false);
    }
  };

  return (
    <div className="space-y-10">
      {hasCareerError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200"
        >
          <span>
            Some career records failed to load from the API. Showing fallback
            preview data — retry before editing.
          </span>
          <button
            type="button"
            onClick={retryCareer}
            className="font-mono-code bg-[#c83a06] px-3 py-1.5 text-[11px] font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Experience */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-black text-[#EAE4D5]">
          EXPERIENCE &amp; INTERNSHIPS
        </h2>

        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {experience.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#EAE4D5]/60">
              No experience entries yet. Add one below.
            </p>
          ) : (
            experience.map((exp) => (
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
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExpId(exp._id);
                        setExpForm({
                          role: exp.role || "",
                          company: exp.company || "",
                          type: exp.type || "Full-Time",
                          period: exp.period || "",
                          stackCsv: (exp.stack || []).join(", "),
                          bulletsText: (exp.bullets || []).join("\n"),
                          sortOrder:
                            typeof exp.sortOrder === "number"
                              ? exp.sortOrder
                              : null,
                        });
                      }}
                      className="font-mono-code inline-flex items-center gap-1 border border-white/15 px-3 py-1 text-xs text-[#EAE4D5] hover:border-[#E8470A]"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !window.confirm(
                            `Delete experience "${exp.role} — ${exp.company}"?`
                          )
                        ) {
                          return;
                        }
                        try {
                          await adminApi.deleteExperience(exp._id);
                          toast.success("Removed experience");
                          await refresh();
                        } catch (err) {
                          toast.error(
                            formatApiError(err, "Failed to remove experience")
                          );
                        }
                      }}
                      className="font-mono-code inline-flex items-center gap-1 border border-rose-500/30 px-3 py-1 text-xs text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSaveExperience}
          className="studio-panel space-y-3 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-mono-code text-xs font-semibold text-[#E8470A] uppercase">
              {editingExpId
                ? "Edit Role / Internship"
                : "Add New Role / Internship"}
            </h3>
            {editingExpId && (
              <button
                type="button"
                onClick={() => {
                  setEditingExpId(null);
                  setExpForm(EMPTY_EXP);
                }}
                className="font-mono-code text-[11px] text-[#EAE4D5]/60 uppercase hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              aria-label="Role Title"
              placeholder="Role Title"
              value={expForm.role}
              onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
            />
            <input
              required
              aria-label="Company"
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
            aria-label="Experience Tech Stack"
            placeholder="Tech Stack (comma-separated, e.g. React, Node.js, MongoDB)"
            value={expForm.stackCsv}
            onChange={(e) =>
              setExpForm({ ...expForm, stackCsv: e.target.value })
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5] outline-none focus:border-[#E8470A]"
          />
          <textarea
            rows={3}
            aria-label="Impact bullets"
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
            className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            {savingExp ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editingExpId ? "Save Role" : "Add Experience"}
          </button>
        </form>
      </section>

      {/* Education CRUD */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-black text-[#EAE4D5]">
          EDUCATION ({education.length})
        </h2>
        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {education.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#EAE4D5]/60">
              No education entries yet. Add one below.
            </p>
          ) : (
            education.map((edu) => (
              <div
                key={edu._id || edu.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-display text-xl font-bold text-[#EAE4D5]">
                    {edu.degree} — {edu.scoreValue}
                  </p>
                  <p className="font-mono-code text-xs text-[#EAE4D5]/60">
                    {edu.institution} • {edu.year}
                  </p>
                </div>
                {edu._id && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEduId(edu._id);
                        setEduForm({
                          degree: edu.degree || "",
                          institution: edu.institution || "",
                          location: edu.location || "",
                          board: edu.board || "",
                          scoreValue: edu.scoreValue || "",
                          year: edu.year || "",
                          iconType: edu.iconType || "university",
                          sortOrder:
                            typeof edu.sortOrder === "number"
                              ? edu.sortOrder
                              : null,
                        });
                      }}
                      className="font-mono-code inline-flex items-center gap-1 border border-white/15 px-3 py-1 text-xs text-[#EAE4D5] hover:border-[#E8470A]"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !window.confirm(
                            `Delete education "${edu.degree} — ${edu.institution}"?`
                          )
                        ) {
                          return;
                        }
                        try {
                          await adminApi.deleteEducation(edu._id);
                          toast.success("Education removed");
                          await refresh();
                        } catch (err) {
                          toast.error(formatApiError(err, "Delete failed"));
                        }
                      }}
                      className="font-mono-code inline-flex items-center gap-1 border border-rose-500/30 px-3 py-1 text-xs text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSaveEducation}
          className="studio-panel space-y-3 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-mono-code text-xs font-semibold text-[#E8470A] uppercase">
              {editingEduId ? "Edit Education" : "Add Education"}
            </h3>
            {editingEduId && (
              <button
                type="button"
                onClick={() => {
                  setEditingEduId(null);
                  setEduForm(EMPTY_EDU);
                }}
                className="font-mono-code text-[11px] text-[#EAE4D5]/60 uppercase hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              aria-label="Degree or Certificate"
              placeholder="Degree / Certificate"
              value={eduForm.degree}
              onChange={(e) =>
                setEduForm({ ...eduForm, degree: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
            <input
              required
              aria-label="Institution"
              placeholder="Institution"
              value={eduForm.institution}
              onChange={(e) =>
                setEduForm({ ...eduForm, institution: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
            <input
              aria-label="Location"
              placeholder="Location"
              value={eduForm.location}
              onChange={(e) =>
                setEduForm({ ...eduForm, location: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
            <input
              aria-label="University or Board"
              placeholder="University / Board"
              value={eduForm.board}
              onChange={(e) =>
                setEduForm({ ...eduForm, board: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
            <input
              required
              aria-label="Score"
              placeholder="Score (e.g. 7.95 CGPA)"
              value={eduForm.scoreValue}
              onChange={(e) =>
                setEduForm({ ...eduForm, scoreValue: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                aria-label="Year"
                placeholder="Year"
                value={eduForm.year}
                onChange={(e) =>
                  setEduForm({ ...eduForm, year: e.target.value })
                }
                className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
              />
              <select
                aria-label="Education icon type"
                value={eduForm.iconType}
                onChange={(e) =>
                  setEduForm({ ...eduForm, iconType: e.target.value })
                }
                className="border border-white/15 bg-[#0e0f12] px-3 py-2 text-sm text-[#EAE4D5]"
              >
                {EDU_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingEdu}
            className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            {savingEdu ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editingEduId ? "Save Education" : "Add Education"}
          </button>
        </form>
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
          {skills.length === 0 ? (
            <p className="w-full border border-white/10 bg-white/[0.02] p-4 text-center text-xs text-[#EAE4D5]/60">
              No skills yet. Add a skill orb below.
            </p>
          ) : (
            skills.map((s) => (
              <div
                key={s._id || s.name}
                className="font-mono-code inline-flex items-center gap-2 border border-white/15 bg-white/[0.02] px-3 py-1.5 text-xs text-[#EAE4D5]"
              >
                <span>{s.name}</span>
                {s._id && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSkillId(s._id);
                        setSkillForm({
                          name: s.name || "",
                          category: s.category || "Backend",
                          iconKey: s.iconKey || "react",
                          color: s.color || "#E8470A",
                          usedInCsv: (s.usedIn || []).join(", "),
                          sortOrder:
                            typeof s.sortOrder === "number"
                              ? s.sortOrder
                              : null,
                        });
                      }}
                      aria-label={`Edit ${s.name}`}
                      className="text-[#E8470A] hover:text-white"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete skill "${s.name}"?`)) {
                          return;
                        }
                        try {
                          await adminApi.deleteSkill(s._id);
                          toast.success("Skill removed");
                          await refresh();
                        } catch (err) {
                          toast.error(
                            formatApiError(err, "Failed to remove skill")
                          );
                        }
                      }}
                      aria-label={`Remove ${s.name}`}
                      className="text-rose-400 hover:text-rose-300"
                    >
                      ×
                    </button>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSaveSkill} className="studio-panel space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-mono-code text-xs font-semibold text-[#E8470A] uppercase">
              {editingSkillId ? "Edit Skill Orb" : "Add Skill Orb"}
            </h3>
            {editingSkillId && (
              <button
                type="button"
                onClick={() => {
                  setEditingSkillId(null);
                  setSkillForm(EMPTY_SKILL);
                }}
                className="font-mono-code text-[11px] text-[#EAE4D5]/60 uppercase hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#EAE4D5]/60">
                Skill Name
              </label>
              <input
                required
                aria-label="Skill Name"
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
                  aria-label="Pick orb color"
                  value={
                    /^#[0-9A-Fa-f]{6}$/.test(skillForm.color)
                      ? skillForm.color
                      : "#E8470A"
                  }
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, color: e.target.value })
                  }
                  className="h-9 w-11 shrink-0 border border-white/15 bg-black/40 p-0.5"
                />
                <input
                  aria-label="Orb color hex code"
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
                const current = splitCsv(skillForm.usedInCsv);
                const selected = current.includes(p.slug);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? current.filter((s) => s !== p.slug)
                        : [...current, p.slug];
                      setSkillForm({
                        ...skillForm,
                        usedInCsv: next.join(", "),
                      });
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
              aria-label="Used in project slugs"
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
            className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004] disabled:opacity-50"
          >
            {savingSkill ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editingSkillId ? "Save Skill Orb" : "Add Skill Orb"}
          </button>
        </form>
      </section>

      {/* Architecture Layers */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-black text-[#EAE4D5]">
          ARCHITECTURE FLOW LAYERS ({architectureFlow.length})
        </h2>
        <div className="divide-y divide-white/10 border border-white/10 bg-white/[0.02]">
          {architectureFlow.length === 0 ? (
            <p className="p-6 text-center text-xs text-[#EAE4D5]/60">
              No architecture layers yet. Add one below.
            </p>
          ) : (
            architectureFlow.map((layer) => (
              <div
                key={layer._id || layer.step}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p
                    className="font-mono-code text-xs"
                    style={{ color: layer.accent }}
                  >
                    {layer.step} {"//"} {layer.layer}
                  </p>
                  <p className="font-display text-xl font-bold text-[#EAE4D5]">
                    {layer.title}
                  </p>
                </div>
                {layer._id && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLayerId(layer._id);
                        setLayerForm({
                          step: layer.step || "01",
                          layer: layer.layer || "",
                          accent: layer.accent || "#E8470A",
                          title: layer.title || "",
                          description: layer.description || "",
                          patternsCsv: (layer.patterns || []).join(", "),
                          sortOrder:
                            typeof layer.sortOrder === "number"
                              ? layer.sortOrder
                              : null,
                        });
                      }}
                      className="font-mono-code inline-flex items-center gap-1 border border-white/15 px-3 py-1 text-xs text-[#EAE4D5] hover:border-[#E8470A]"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !window.confirm(
                            `Delete architecture layer "${layer.step} — ${layer.title}"?`
                          )
                        ) {
                          return;
                        }
                        try {
                          await adminApi.deleteArchitectureLayer(layer._id);
                          toast.success("Layer deleted");
                          await refresh();
                        } catch (err) {
                          toast.error(formatApiError(err, "Delete failed"));
                        }
                      }}
                      className="font-mono-code inline-flex items-center gap-1 border border-rose-500/30 px-3 py-1 text-xs text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSaveLayer} className="studio-panel space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-mono-code text-xs font-semibold text-[#E8470A] uppercase">
              {editingLayerId
                ? "Edit Architecture Layer"
                : "Add Architecture Layer"}
            </h3>
            {editingLayerId && (
              <button
                type="button"
                onClick={() => {
                  setEditingLayerId(null);
                  setLayerForm(EMPTY_LAYER);
                }}
                className="font-mono-code text-[11px] text-[#EAE4D5]/60 uppercase hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              aria-label="Architecture step number"
              placeholder="Step (e.g. 05)"
              value={layerForm.step}
              onChange={(e) =>
                setLayerForm({ ...layerForm, step: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
            <input
              required
              aria-label="Architecture layer name"
              placeholder="Layer Name (e.g. Edge CDN)"
              value={layerForm.layer}
              onChange={(e) =>
                setLayerForm({ ...layerForm, layer: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
            <input
              aria-label="Architecture accent hex color"
              placeholder="Accent Hex (#E8470A)"
              value={layerForm.accent}
              onChange={(e) =>
                setLayerForm({ ...layerForm, accent: e.target.value })
              }
              className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
            />
          </div>
          <input
            required
            aria-label="Architecture layer title"
            placeholder="Title"
            value={layerForm.title}
            onChange={(e) =>
              setLayerForm({ ...layerForm, title: e.target.value })
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
          />
          <textarea
            required
            rows={2}
            aria-label="Architecture layer description"
            placeholder="Description"
            value={layerForm.description}
            onChange={(e) =>
              setLayerForm({ ...layerForm, description: e.target.value })
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
          />
          <input
            aria-label="Architecture patterns comma-separated"
            placeholder="Patterns (comma-separated, e.g. Caching, Rate Limit)"
            value={layerForm.patternsCsv}
            onChange={(e) =>
              setLayerForm({ ...layerForm, patternsCsv: e.target.value })
            }
            className="w-full border border-white/15 bg-black/40 px-3 py-2 text-sm text-[#EAE4D5]"
          />
          <button
            type="submit"
            disabled={savingLayer}
            className="font-mono-code inline-flex items-center gap-2 bg-[#c83a06] px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
          >
            {savingLayer ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editingLayerId ? "Save Layer" : "Add Layer"}
          </button>
        </form>
      </section>
    </div>
  );
}
