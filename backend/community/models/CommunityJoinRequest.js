// backend/community/models/CommunityJoinRequest.js
import mongoose from "mongoose";

const communityJoinRequestSchema = new mongoose.Schema(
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
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    message: {
      type: String,
      default: "",
      maxlength: 300,
      trim: true,
    },
    requestSource: {
      type: String,
      enum: ["manual", "invite", "link"],
      default: "manual",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

communityJoinRequestSchema.index(
  { communityId: 1, userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  }
);
communityJoinRequestSchema.index({ communityId: 1, status: 1, createdAt: 1 });

export default mongoose.models.CommunityJoinRequest ||
  mongoose.model("CommunityJoinRequest", communityJoinRequestSchema);