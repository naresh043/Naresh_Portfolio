import { Router } from "express";
import { verifyAdmin } from "../middleware/auth.js";
import { uploadSingleFile } from "../middleware/upload.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { uploadBufferToCloudinary } from "../utils/cloudinaryUpload.js";
import { detectFileSignature } from "../utils/fileSignature.js";

const router = Router();

const ALLOWED_FOLDERS = new Set([
  "projects",
  "certificates",
  "resume",
  "avatar",
  "linkedin",
  "general",
]);

router.post(
  "/",
  verifyAdmin,
  (req, res, next) => {
    uploadSingleFile(req, res, (err) => {
      if (err) {
        return res.status(err.statusCode || 400).json({ message: err.message });
      }
      return next();
    });
  },
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const detectedMime = detectFileSignature(req.file.buffer);
    if (!detectedMime || detectedMime !== req.file.mimetype) {
      req.file.buffer.fill(0);
      return res.status(400).json({
        message:
          "File content does not match a supported format (JPG, PNG, WebP, or PDF).",
      });
    }

    const requested = String(req.query.folder || req.body?.folder || "general");
    const subfolder = ALLOWED_FOLDERS.has(requested) ? requested : "general";
    const isPdf = detectedMime === "application/pdf";

    let result;
    try {
      result = await uploadBufferToCloudinary(req.file.buffer, {
        folder: `naresh_portfolio/${subfolder}`,
        resourceType: isPdf ? "raw" : "image",
      });
    } finally {
      req.file.buffer.fill(0);
    }

    return res.status(201).json({
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      bytes: result.bytes,
    });
  })
);

export default router;
