import express from "express";
import { protectRoute } from "../../middleware/auth.js";
import { communityPermission } from "../middleware/communityPermission.js";
import {
  getMyCommunities,
  leaveCommunity,
  getMyMembership,
  getCommunityMembers,
  searchCommunityMembers,
  updateMemberRole,
  removeMember,
  transferOwnership,
} from "../controllers/communityMemberController.js";

const router = express.Router();

router.get("/my", protectRoute, getMyCommunities);
router.delete("/:id/leave", protectRoute, leaveCommunity);
router.get("/:id/membership", protectRoute, getMyMembership);
router.get("/:id/members", protectRoute, communityPermission(["member:view"]), getCommunityMembers);
router.get("/:id/members/search", protectRoute, communityPermission(["member:view"]), searchCommunityMembers);
router.patch("/member/:memberId/role", protectRoute, communityPermission(["member:roleUpdate"]), updateMemberRole);
router.delete("/member/:memberId", protectRoute, communityPermission(["member:kick"]), removeMember);
router.patch("/:id/transfer-owner", protectRoute, communityPermission(["community:transferOwnership"]), transferOwnership);

export default router;