import { Router } from "express";
import { Certificate } from "../models/Certificate.js";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { certificateSchema } from "../validators/schemas.js";
import { deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const certificates = await Certificate.find({ published: true })
      .select("-imagePublicId -__v")
      .sort({ sortOrder: 1, date: -1 })
      .lean();
    res.json({ certificates });
  })
);

router.get(
  "/admin/all",
  verifyAdmin,
  asyncHandler(async (_req, res) => {
    const certificates = await Certificate.find()
      .sort({ sortOrder: 1, date: -1 })
      .lean();
    res.json({ certificates });
  })
);

router.post(
  "/",
  verifyAdmin,
  validateBody(certificateSchema),
  asyncHandler(async (req, res) => {
    const certificate = await Certificate.create(req.validated);
    res.status(201).json({ certificate });
  })
);

router.put(
  "/:id",
  verifyAdmin,
  validateObjectId("id"),
  validateBody(certificateSchema),
  asyncHandler(async (req, res) => {
    const existing = await Certificate.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Certificate not found" });
    }

    if (
      existing.imagePublicId &&
      req.validated.imagePublicId !== existing.imagePublicId
    ) {
      await deleteFromCloudinary(existing.imagePublicId, "image");
    }

    Object.assign(existing, req.validated);
    await existing.save();
    return res.json({ certificate: existing });
  })
);

router.delete(
  "/:id",
  verifyAdmin,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const cert = await Certificate.findByIdAndDelete(req.params.id);
    if (!cert) {
      return res.status(404).json({ message: "Certificate not found" });
    }
    if (cert.imagePublicId) {
      await deleteFromCloudinary(cert.imagePublicId, "image");
    }
    return res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
