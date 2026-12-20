// backend/community/middleware/communityPermission.js
import CommunityMember from "../models/CommunityMember.js";
import { COMMUNITY_PERMISSIONS } from "../config/permissions.js";
import { getCommunityId } from "../utils/getCommunityId.js";

export const communityPermission = (requiredPermissions = []) => {
  return async (req, res, next) => {
    try {
      const communityId = await getCommunityId(req);

      if (!communityId) {
        return res.status(400).json({
          success: false,
          message: "Invalid or missing community reference.",
        });
      }

      const member = await CommunityMember.findOne({
        communityId,
        userId: req.user._id,
      });

      if (!member) {
        return res.status(403).json({
          success: false,
          message: "You are not a member of this community.",
        });
      }

      if (member.status === "banned") {
        return res.status(403).json({
          success: false,
          message: "You are banned from this community.",
        });
      }

      // Auto-lift expired temporary mutes
      if (
        member.status === "muted" &&
        member.mutedUntil &&
        new Date(member.mutedUntil) <= new Date()
      ) {
        member.status = "active";
        member.mutedUntil = null;
        await member.save();
      }

      // Muted members cannot post messages, even if role grants message:send
      if (
        member.status === "muted" &&
        requiredPermissions.includes("message:send")
      ) {
        return res.status(403).json({
          success: false,
          message: "You are currently muted in this community.",
        });
      }

      const rolePermissions = COMMUNITY_PERMISSIONS[member.role] || [];
      const allowed = requiredPermissions.every((perm) =>
        rolePermissions.includes(perm)
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "Insufficient permissions.",
        });
      }

      req.communityId = communityId;
      req.communityMember = member;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
};