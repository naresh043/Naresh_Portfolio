import { Router } from "express";
import { Profile } from "../models/Profile.js";
import { Experience, Education } from "../models/Career.js";
import { Skill, ArchitectureLayer } from "../models/Skill.js";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { deleteFromCloudinary } from "../utils/cloudinaryUpload.js";
import {
  architectureLayerSchema,
  educationSchema,
  experienceSchema,
  profileSchema,
  skillSchema,
} from "../validators/schemas.js";

const router = Router();

// Profile
router.get(
  "/profile",
  asyncHandler(async (_req, res) => {
    const profile = await Profile.findOne({ singletonKey: "primary" }).lean();
    res.json({ profile });
  })
);

router.put(
  "/profile",
  verifyAdmin,
  validateBody(profileSchema),
  asyncHandler(async (req, res) => {
    const existing = await Profile.findOne({ singletonKey: "primary" }).lean();
    if (
      existing?.avatarPublicId &&
      req.validated.avatarPublicId !== existing.avatarPublicId
    ) {
      await deleteFromCloudinary(existing.avatarPublicId, "image");
    }
    if (
      existing?.resumePublicId &&
      req.validated.resumePublicId !== existing.resumePublicId
    ) {
      await deleteFromCloudinary(existing.resumePublicId, "raw");
    }

    const profile = await Profile.findOneAndUpdate(
      { singletonKey: "primary" },
      { ...req.validated, singletonKey: "primary" },
      { new: true, upsert: true }
    );
    res.json({ profile });
  })
);

// Experience
router.get(
  "/experience",
  asyncHandler(async (_req, res) => {
    const experience = await Experience.find().sort({ sortOrder: 1 }).lean();
    res.json({ experience });
  })
);

router.post(
  "/experience",
  verifyAdmin,
  validateBody(experienceSchema),
  asyncHandler(async (req, res) => {
    const item = await Experience.create(req.validated);
    res.status(201).json({ experience: item });
  })
);

router.put(
  "/experience/:id",
  verifyAdmin,
  validateObjectId("id"),
  validateBody(experienceSchema),
  asyncHandler(async (req, res) => {
    const item = await Experience.findByIdAndUpdate(
      req.params.id,
      req.validated,
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Experience not found" });
    return res.json({ experience: item });
  })
);

router.delete(
  "/experience/:id",
  verifyAdmin,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const item = await Experience.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Experience not found" });
    return res.json({ deleted: true, id: req.params.id });
  })
);

// Education
router.get(
  "/education",
  asyncHandler(async (_req, res) => {
    const education = await Education.find().sort({ sortOrder: 1 }).lean();
    res.json({ education });
  })
);

router.post(
  "/education",
  verifyAdmin,
  validateBody(educationSchema),
  asyncHandler(async (req, res) => {
    const item = await Education.create(req.validated);
    res.status(201).json({ education: item });
  })
);

router.put(
  "/education/:id",
  verifyAdmin,
  validateObjectId("id"),
  validateBody(educationSchema),
  asyncHandler(async (req, res) => {
    const item = await Education.findByIdAndUpdate(
      req.params.id,
      req.validated,
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Education not found" });
    return res.json({ education: item });
  })
);

router.delete(
  "/education/:id",
  verifyAdmin,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const item = await Education.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Education not found" });
    return res.json({ deleted: true, id: req.params.id });
  })
);

// Skills
router.get(
  "/skills",
  asyncHandler(async (_req, res) => {
    const [skills, architectureFlow] = await Promise.all([
      Skill.find().sort({ sortOrder: 1 }).lean(),
      ArchitectureLayer.find().sort({ sortOrder: 1, step: 1 }).lean(),
    ]);
    res.json({ skills, architectureFlow });
  })
);

router.post(
  "/skills",
  verifyAdmin,
  validateBody(skillSchema),
  asyncHandler(async (req, res) => {
    const skill = await Skill.create(req.validated);
    res.status(201).json({ skill });
  })
);

router.put(
  "/skills/:id",
  verifyAdmin,
  validateObjectId("id"),
  validateBody(skillSchema),
  asyncHandler(async (req, res) => {
    const skill = await Skill.findByIdAndUpdate(req.params.id, req.validated, {
      new: true,
    });
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    return res.json({ skill });
  })
);

router.delete(
  "/skills/:id",
  verifyAdmin,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    return res.json({ deleted: true, id: req.params.id });
  })
);

// Architecture Layers
router.post(
  "/architecture",
  verifyAdmin,
  validateBody(architectureLayerSchema),
  asyncHandler(async (req, res) => {
    const layer = await ArchitectureLayer.create(req.validated);
    res.status(201).json({ layer });
  })
);

router.put(
  "/architecture/:id",
  verifyAdmin,
  validateObjectId("id"),
  validateBody(architectureLayerSchema),
  asyncHandler(async (req, res) => {
    const layer = await ArchitectureLayer.findByIdAndUpdate(
      req.params.id,
      req.validated,
      { new: true }
    );
    if (!layer) return res.status(404).json({ message: "Layer not found" });
    return res.json({ layer });
  })
);

router.delete(
  "/architecture/:id",
  verifyAdmin,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const layer = await ArchitectureLayer.findByIdAndDelete(req.params.id);
    if (!layer) return res.status(404).json({ message: "Layer not found" });
    return res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
