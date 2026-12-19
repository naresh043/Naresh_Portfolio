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
      Profile.findOne({ singletonKey: "primary" })
        .select("-avatarPublicId -resumePublicId -__v")
        .lean(),
      Project.find({ published: true })
        .select("-imagePublicId -gallery.publicId -__v")
        .sort({ sortOrder: 1, order: 1 })
        .lean(),
      Certificate.find({ published: true })
        .select("-imagePublicId -__v")
        .sort({ sortOrder: 1, date: -1 })
        .lean(),
      Skill.find().select("-__v").sort({ sortOrder: 1 }).lean(),
      ArchitectureLayer.find()
        .select("-__v")
        .sort({ sortOrder: 1, step: 1 })
        .lean(),
      Experience.find().select("-__v").sort({ sortOrder: 1 }).lean(),
      Education.find().select("-__v").sort({ sortOrder: 1 }).lean(),
      Post.find({ published: true })
        .select("-__v")
        .sort({ sortOrder: 1, date: -1 })
        .lean(),
      Analytics.find()
        .select("metricKey count -_id")
        .sort({ count: -1 })
        .limit(200)
        .lean(),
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
