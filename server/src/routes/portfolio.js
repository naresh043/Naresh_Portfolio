import { Router } from "express";
import { Profile } from "../models/Profile.js";
import { Project } from "../models/Project.js";
import { Certificate } from "../models/Certificate.js";
import { Skill, ArchitectureLayer } from "../models/Skill.js";
import { Experience, Education } from "../models/Career.js";
import { Post } from "../models/Post.js";
import { Analytics } from "../models/Analytics.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [
      profile,
      projects,
      certificates,
      skills,
      architectureFlow,
      experience,
      education,
      posts,
      analyticsRows,
    ] = await Promise.all([
      Profile.findOne({ singletonKey: "primary" }).lean(),
      Project.find({ published: true }).sort({ sortOrder: 1, order: 1 }).lean(),
      Certificate.find({ published: true })
        .sort({ sortOrder: 1, date: -1 })
        .lean(),
      Skill.find().sort({ sortOrder: 1 }).lean(),
      ArchitectureLayer.find().sort({ sortOrder: 1, step: 1 }).lean(),
      Experience.find().sort({ sortOrder: 1 }).lean(),
      Education.find().sort({ sortOrder: 1 }).lean(),
      Post.find({ published: true }).sort({ sortOrder: 1, date: -1 }).lean(),
      Analytics.find().lean(),
    ]);

    const analyticsCounts = Object.fromEntries(
      analyticsRows.map((row) => [row.metricKey, row.count])
    );

    res.json({
      profile,
      projects,
      certificates,
      skills,
      architectureFlow,
      experience,
      education,
      posts,
      analyticsCounts,
    });
  })
);

export default router;
