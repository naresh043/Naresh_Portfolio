import { Router } from "express";
import rateLimit from "express-rate-limit";
import { asyncHandler } from "../middleware/errorHandler.js";
import {
  getGitHubActivity,
  getGitHubContributions,
  getGitHubProfile,
  getGitHubRepositories,
  getGitHubSummary,
} from "../services/githubService.js";

const router = Router();

const githubReadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many GitHub activity requests. Please slow down." },
});

router.use(githubReadLimiter);

const VALID_RANGES = new Set(["last12m", "currentYear", "previousYear"]);

function parseRange(raw) {
  const value = String(raw || "last12m");
  return VALID_RANGES.has(value) ? value : "last12m";
}

router.get(
  "/profile",
  asyncHandler(async (_req, res) => {
    const data = await getGitHubProfile();
    res.set("Cache-Control", "public, max-age=300");
    res.json(data);
  })
);

router.get(
  "/repositories",
  asyncHandler(async (req, res) => {
    const includeLanguages = req.query.languages === "true";
    const data = await getGitHubRepositories({
      includeHidden: false,
      includeLanguages,
    });
    res.set("Cache-Control", "public, max-age=300");
    res.json(data);
  })
);

router.get(
  "/contributions",
  asyncHandler(async (req, res) => {
    const range = parseRange(req.query.range);
    const data = await getGitHubContributions(range);
    res.set("Cache-Control", "public, max-age=600");
    res.json(data);
  })
);

router.get(
  "/activity",
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 15;
    const data = await getGitHubActivity({ page, limit });
    res.set("Cache-Control", "public, max-age=180");
    res.json(data);
  })
);

router.get(
  "/summary",
  asyncHandler(async (req, res) => {
    const range = parseRange(req.query.range);
    const data = await getGitHubSummary(range);
    res.set("Cache-Control", "public, max-age=300");
    res.json(data);
  })
);

export default router;
