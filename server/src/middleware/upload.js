import multer from "multer";

const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const storage = multer.memoryStorage();

export const uploadSingleFile = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max (PDFs & high-res screenshots)
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      const err = new Error(
        "Unsupported file type. Allowed: JPG, PNG, WebP, or PDF."
      );
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
}).single("file");
