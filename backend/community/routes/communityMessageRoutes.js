import express from "express";
import { protectRoute } from "../../middleware/auth.js";
import { communityPermission } from "../middleware/communityPermission.js";
import {
  sendCommunityMessage,
  getCommunityMessages,
  getCommunityMessage,
  deleteCommunityMessage,
} from "../controllers/communityMessageController.js";

const router = express.Router();

router.post("/:id/messages", protectRoute, communityPermission(["message:send"]), sendCommunityMessage);
router.get("/:id/messages", protectRoute, getCommunityMessages);
router.get("/:id/messages/:messageId", protectRoute, getCommunityMessage);
router.delete("/:id/messages/:messageId", protectRoute, communityPermission(["message:delete"]), deleteCommunityMessage);

export default router;