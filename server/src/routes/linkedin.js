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
    // Ensure Admin publish/unpublish/edit/delete changes reflect immediately online
    res.set("Cache-Control", "no-cache");
    res.json({
      source: "admin-curated",
      updates,
      categories: LINKEDIN_CATEGORIES,
      fetchedAt: new Date().toISOString(),
    });
  })
);

export default router;
