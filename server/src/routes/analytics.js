import { Router } from "express";
import rateLimit from "express-rate-limit";
import { Analytics } from "../models/Analytics.js";
import { ContactMessage } from "../models/ContactMessage.js";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { analyticsHitSchema } from "../validators/schemas.js";

const router = Router();

const hitLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

const countsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post(
  "/hit",
  hitLimiter,
  validateBody(analyticsHitSchema),
  asyncHandler(async (req, res) => {
    const { entityType, entitySlug } = req.validated;
    const slug = entitySlug || (entityType === "resume" ? "pdf" : "unknown");
    const metricKey = `${entityType}:${slug}`;

    const doc = await Analytics.findOneAndUpdate(
      { metricKey },
      {
        $inc: { count: 1 },
        $set: { entityType, entitySlug: slug, lastAt: new Date() },
      },
      { upsert: true, new: true }
    ).lean();

    res.json({ metricKey, count: doc.count });
  })
);

router.get(
  "/counts",
  countsLimiter,
  asyncHandler(async (_req, res) => {
    const rows = await Analytics.find()
      .select("metricKey count -_id")
      .sort({ count: -1 })
      .limit(200)
      .lean();
    const counts = Object.fromEntries(rows.map((r) => [r.metricKey, r.count]));
    res.json({ counts });
  })
);

router.get(
  "/summary",
  verifyAdmin,
  asyncHandler(async (_req, res) => {
    const [rows, unreadMessages, totalMessages] = await Promise.all([
      Analytics.find().sort({ count: -1 }).lean(),
      ContactMessage.countDocuments({ status: "new" }),
      ContactMessage.countDocuments(),
    ]);

    const resumeRow = rows.find((r) => r.metricKey === "resume:pdf");
    const projectViews = rows.filter((r) => r.entityType === "project");
    const postViews = rows.filter((r) => r.entityType === "post");

    res.json({
      resumeDownloads: resumeRow?.count || 0,
      totalProjectViews: projectViews.reduce((sum, r) => sum + r.count, 0),
      totalPostViews: postViews.reduce((sum, r) => sum + r.count, 0),
      projectViews,
      postViews,
      unreadMessages,
      totalMessages,
    });
  })
);

export default router;
