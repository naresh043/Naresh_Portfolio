import { Router } from "express";
import { Project } from "../models/Project.js";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { projectSchema } from "../validators/schemas.js";
import { deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const projects = await Project.find({ published: true })
      .select("-imagePublicId -gallery.publicId -__v")
      .sort({ sortOrder: 1, order: 1 })
      .lean();
    res.json({ projects });
  })
);

router.get(
  "/admin/all",
  verifyAdmin,
  asyncHandler(async (_req, res) => {
    const projects = await Project.find()
      .sort({ sortOrder: 1, order: 1 })
      .lean();
    res.json({ projects });
  })
);

router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const project = await Project.findOne({
      slug: req.params.slug,
      published: true,
    })
      .select("-imagePublicId -gallery.publicId -__v")
      .lean();
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    return res.json({ project });
  })
);

router.post(
  "/",
  verifyAdmin,
  validateBody(projectSchema),
  asyncHandler(async (req, res) => {
    const project = await Project.create(req.validated);
    res.status(201).json({ project });
  })
);

router.put(
  "/:id",
  verifyAdmin,
  validateObjectId("id"),
  validateBody(projectSchema),
  asyncHandler(async (req, res) => {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (
      existing.imagePublicId &&
      req.validated.imagePublicId !== existing.imagePublicId
    ) {
      await deleteFromCloudinary(existing.imagePublicId, "image");
    }

    const nextGalleryIds = new Set(
      (req.validated.gallery || []).map((g) => g.publicId).filter(Boolean)
    );
    for (const oldItem of existing.gallery || []) {
      if (oldItem.publicId && !nextGalleryIds.has(oldItem.publicId)) {
        await deleteFromCloudinary(oldItem.publicId, "image");
      }
    }

    Object.assign(existing, req.validated);
    await existing.save();
    return res.json({ project: existing });
  })
);

router.delete(
  "/:id",
  verifyAdmin,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    if (project.imagePublicId) {
      await deleteFromCloudinary(project.imagePublicId, "image");
    }
    for (const item of project.gallery || []) {
      if (item.publicId) {
        await deleteFromCloudinary(item.publicId, "image");
      }
    }
    return res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
