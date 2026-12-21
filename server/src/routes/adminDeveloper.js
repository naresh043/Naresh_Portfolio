import { Router } from "express";
import mongoose from "mongoose";
import rateLimit from "express-rate-limit";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { GitHubConfig, FeaturedRepo } from "../models/GitHub.js";
import {
  featuredReposUpdateSchema,
  linkedinReorderSchema,
  linkedinUpdatePatchSchema,
  linkedinUpdateSchema,
} from "../validators/schemas.js";
import {
  getConfiguredUsername,
  getGitHubCacheStats,
  getGitHubRepositories,
  invalidateGitHubCache,
  loadFeaturedRepoRecords,
} from "../services/githubService.js";
import {
  createLinkedInUpdate,
  deleteLinkedInUpdate,
  getAllLinkedInUpdates,
  reorderLinkedInUpdates,
  updateLinkedInUpdate,
} from "../services/linkedinService.js";

const router = Router();

// Protect every admin route strictly server-side
router.use(verifyAdmin);

const refreshLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Cache refresh rate limit reached. Please wait a minute." },
});

// Prevent browsers/proxies/SWs from caching authenticated admin responses
router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// ---------------------------------------------------------------------------
// GitHub Management
// ---------------------------------------------------------------------------
router.get(
  "/github/featured",
  asyncHandler(async (_req, res) => {
    const username = await getConfiguredUsername();
    const featuredRecords = await loadFeaturedRepoRecords();
    const cacheInfo = getGitHubCacheStats();

    let availableRepos = [];
    let unavailableFeatured = featuredRecords;
    let githubError = null;

    try {
      const repoData = await getGitHubRepositories({
        includeHidden: true,
        includeLanguages: false,
      });
      availableRepos = repoData.repositories;
      unavailableFeatured = repoData.unavailableFeatured || [];
    } catch (err) {
      githubError = err?.message || "Could not load repositories from GitHub";
    }

    res.json({
      username,
      featuredRepos: featuredRecords,
      availableRepos,
      unavailableFeatured,
      githubError,
      tokenConfigured: cacheInfo.tokenConfigured,
      rateLimit: cacheInfo.rateLimit,
      cacheStats: {
        size: cacheInfo.cache.size,
        maxEntries: cacheInfo.cache.maxEntries,
        entries: cacheInfo.cache.entries,
      },
    });
  })
);

router.put(
  "/github/featured",
  validateBody(featuredReposUpdateSchema),
  asyncHandler(async (req, res) => {
    const { username, repos } = req.validated;

    let activeUsername = await getConfiguredUsername();
    if (username && username !== activeUsername) {
      await GitHubConfig.findOneAndUpdate(
        { singletonKey: "primary" },
        { $set: { singletonKey: "primary", username } },
        { upsert: true, new: true }
      );
      activeUsername = username;
      invalidateGitHubCache();
    }

    const normalizedDocs = repos.map((repo, index) => {
      const owner = repo.owner || activeUsername;
      return {
        owner,
        repoName: repo.repoName,
        repoKey: `${owner}/${repo.repoName}`.toLowerCase(),
        githubRepoId: repo.githubRepoId ?? null,
        isFeatured: Boolean(repo.isFeatured),
        isVisible: repo.isVisible !== false,
        displayOrder: Number.isInteger(repo.displayOrder)
          ? repo.displayOrder
          : index,
        customLabel: repo.customLabel || "",
        customDescription: repo.customDescription || "",
      };
    });

    const keepKeys = normalizedDocs.map((d) => d.repoKey);

    if (keepKeys.length > 0) {
      await FeaturedRepo.deleteMany({ repoKey: { $nin: keepKeys } });
      await FeaturedRepo.bulkWrite(
        normalizedDocs.map((doc) => ({
          updateOne: {
            filter: { repoKey: doc.repoKey },
            update: { $set: doc },
            upsert: true,
          },
        }))
      );
    } else {
      await FeaturedRepo.deleteMany({});
    }

    const saved = await FeaturedRepo.find()
      .select("-__v")
      .sort({ displayOrder: 1, repoName: 1 })
      .lean();

    res.json({
      username: activeUsername,
      featuredRepos: saved,
    });
  })
);

router.post(
  "/github/refresh",
  refreshLimiter,
  asyncHandler(async (_req, res) => {
    const cleared = invalidateGitHubCache();
    res.json({
      ok: true,
      ...cleared,
    });
  })
);

// ---------------------------------------------------------------------------
// LinkedIn Curated Updates CRUD
// ---------------------------------------------------------------------------
router.get(
  "/linkedin/updates",
  asyncHandler(async (_req, res) => {
    const updates = await getAllLinkedInUpdates();
    res.json({ updates });
  })
);

router.post(
  "/linkedin/updates",
  validateBody(linkedinUpdateSchema),
  asyncHandler(async (req, res) => {
    const update = await createLinkedInUpdate(req.validated);
    res.status(201).json({ update });
  })
);

router.put(
  "/linkedin/updates/reorder",
  validateBody(linkedinReorderSchema),
  asyncHandler(async (req, res) => {
    const invalid = req.validated.items.find(
      (item) => !mongoose.isValidObjectId(item.id)
    );
    if (invalid) {
      return res
        .status(400)
        .json({ message: "Invalid update identifier in reorder payload" });
    }
    const updates = await reorderLinkedInUpdates(req.validated.items);
    return res.json({ updates });
  })
);

router.patch(
  "/linkedin/updates/:id",
  validateObjectId("id"),
  validateBody(linkedinUpdatePatchSchema),
  asyncHandler(async (req, res) => {
    const update = await updateLinkedInUpdate(req.params.id, req.validated);
    if (!update) {
      return res.status(404).json({ message: "LinkedIn update not found" });
    }
    return res.json({ update });
  })
);

router.delete(
  "/linkedin/updates/:id",
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const deleted = await deleteLinkedInUpdate(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "LinkedIn update not found" });
    }
    return res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
