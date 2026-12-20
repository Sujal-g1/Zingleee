import express from "express";
import { protectRoute } from "../../middleware/auth.js";
import { communityPermission } from "../middleware/communityPermission.js";
import { validateCommunity } from "../validators/communityValidator.js";
import {
  createCommunity,
  getCommunities,
  discoverCommunities,
  getCommunity,
  updateCommunity,
  deleteCommunity,
  getCommunityStats,
} from "../controllers/communityController.js";

const router = express.Router();

router.post("/", protectRoute, validateCommunity, createCommunity);
router.get("/", protectRoute, getCommunities);
router.get("/discover", protectRoute, discoverCommunities);

// Keep /:id/... routes above /:slug so Express doesn't treat them as slugs
router.get("/:id/stats", protectRoute, communityPermission(["member:view"]), getCommunityStats);
router.patch("/:id", protectRoute, communityPermission(["community:update"]), validateCommunity, updateCommunity);
router.delete("/:id", protectRoute, communityPermission(["community:delete"]), deleteCommunity);

router.get("/:slug", protectRoute, getCommunity);

export default router;