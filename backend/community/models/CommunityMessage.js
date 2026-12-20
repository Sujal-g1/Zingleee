// backend/community/models/CommunityMessage.js
import mongoose from "mongoose";

const communityMessageSchema = new mongoose.Schema(
  {
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Community",
      required: true,
      index: true,
    },
    // Stored server-side for moderation/bans; NEVER exposed in anonymous projections
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    senderAlias: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    content: {
      type: String,
      default: "",
      trim: true,
      maxlength: 5000,
    },
    messageType: {
      type: String,
      enum: ["text", "image", "audio", "file", "system"],
      default: "text",
    },
    mediaUrl: {
      type: String,
      default: "",
    },
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommunityMessage",
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedByRole: {
      type: String,
      enum: [null, "self", "moderator", "admin", "owner"],
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

communityMessageSchema.index({ communityId: 1, createdAt: -1 });
communityMessageSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: { expiresAt: { $type: "date" } },
  }
);

export default mongoose.models.CommunityMessage ||
  mongoose.model("CommunityMessage", communityMessageSchema);