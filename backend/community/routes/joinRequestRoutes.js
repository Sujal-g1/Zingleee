import express from "express";
import { protectRoute } from "../../middleware/auth.js";
import { communityPermission } from "../middleware/communityPermission.js";
import {
  requestToJoin,
  cancelJoinRequest,
  getMyJoinRequest,
  getPendingRequests,
  approveJoinRequest,
  rejectJoinRequest,
} from "../controllers/joinRequestController.js";

const router = express.Router();

router.post("/:id/request", protectRoute, requestToJoin);
router.delete("/:id/request", protectRoute, cancelJoinRequest);
router.get("/:id/request", protectRoute, getMyJoinRequest);
router.get("/:id/requests", protectRoute, communityPermission(["member:approve"]), getPendingRequests);
router.patch("/request/:requestId/approve", protectRoute, communityPermission(["member:approve"]), approveJoinRequest);
router.patch("/request/:requestId/reject", protectRoute, communityPermission(["member:reject"]), rejectJoinRequest);

export default router;