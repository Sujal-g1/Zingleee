// backend/community/models/CommunityMember.js
import mongoose from "mongoose";

const communityMemberSchema = new mongoose.Schema(
  {
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["owner", "admin", "moderator", "member"],
      default: "member",
    },
    // Community-scoped anonymous identity shown to other members
    alias: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    notificationsEnabled: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["active", "muted", "banned"],
      default: "active",
    },
    mutedUntil: { type: Date, default: null },
    lastSeen: { type: Date, default: Date.now },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One membership record per user per community (keeps bans enforceable)
communityMemberSchema.index({ communityId: 1, userId: 1 }, { unique: true });
// Prevent two members in the same room from sharing the same alias
communityMemberSchema.index({ communityId: 1, alias: 1 }, { unique: true });
communityMemberSchema.index({ communityId: 1, role: 1 });

export default mongoose.models.CommunityMember ||
  mongoose.model("CommunityMember", communityMemberSchema);