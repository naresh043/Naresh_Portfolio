import { Router } from "express";
import rateLimit from "express-rate-limit";
import { Post } from "../models/Post.js";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { postSchema, voteSchema } from "../validators/schemas.js";

const router = Router();

const voteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { message: "Too many reactions. Please slow down." },
});

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const posts = await Post.find({ published: true })
      .sort({ sortOrder: 1, date: -1 })
      .lean();
    res.json({ posts });
  })
);

router.get(
  "/admin/all",
  verifyAdmin,
  asyncHandler(async (_req, res) => {
    const posts = await Post.find().sort({ sortOrder: 1, date: -1 }).lean();
    res.json({ posts });
  })
);

router.post(
  "/:id/vote",
  voteLimiter,
  validateBody(voteSchema),
  asyncHandler(async (req, res) => {
    const field =
      req.validated.type === "agree" ? "agreeCount" : "disagreeCount";
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { [field]: 1 } },
      { new: true }
    );
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.json({
      id: post._id,
      agreeCount: post.agreeCount,
      disagreeCount: post.disagreeCount,
    });
  })
);

router.post(
  "/",
  verifyAdmin,
  validateBody(postSchema),
  asyncHandler(async (req, res) => {
    const post = await Post.create(req.validated);
    res.status(201).json({ post });
  })
);

router.put(
  "/:id",
  verifyAdmin,
  validateBody(postSchema),
  asyncHandler(async (req, res) => {
    const post = await Post.findByIdAndUpdate(req.params.id, req.validated, {
      new: true,
    });
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.json({ post });
  })
);

router.delete(
  "/:id",
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
