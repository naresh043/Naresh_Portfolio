import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { getPublishedLinkedInUpdates } from "../services/linkedinService.js";
import { LINKEDIN_CATEGORIES } from "../models/LinkedInUpdate.js";

const router = Router();

router.get(
  "/updates",
  asyncHandler(async (req, res) => {
    const requestedCategory =
      typeof req.query.category === "string" ? req.query.category.trim() : "";
    const category = LINKEDIN_CATEGORIES.includes(requestedCategory)
      ? requestedCategory
      : undefined;

    const updates = await getPublishedLinkedInUpdates({ category });
    res.set("Cache-Control", "public, max-age=60");
    res.json({
      source: "admin-curated",
      updates,
      categories: LINKEDIN_CATEGORIES,
      fetchedAt: new Date().toISOString(),
    });
  })
);

export default router;
