// backend/community/models/Community.js
import mongoose from "mongoose";

const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: 500,
    },
    icon: {
      type: String,
      default: "",
    },
    banner: {
      type: String,
      default: "",
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    visibility: {
      type: String,
      enum: ["public", "approval", "private"],
      default: "approval",
    },
    // Controls whether real user profiles are hidden behind aliases
    isAnonymous: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      enum: [
        "Technology",
        "Programming",
        "AI",
        "Finance",
        "Gaming",
        "Education",
        "Health",
        "Movies",
        "Music",
        "Sports",
        "Business",
        "Travel",
        "Other",
      ],
      default: "Other",
      index: true,
    },
    tags: [{ type: String, trim: true }],
    language: { type: String, default: "English" },
    country: { type: String, default: "Global" },

    memberCount: { type: Number, default: 1, min: 0 },
    onlineCount: { type: Number, default: 0, min: 0 },
    activityScore: { type: Number, default: 0, min: 0 },

    messageTTL: {
      type: String,
      enum: ["off", "30m", "1h", "6h", "24h", "7d"],
      default: "1h",
    },
    maxOnlineUsers: { type: Number, default: 500 },
    status: {
      type: String,
      enum: ["active", "archived", "suspended"],
      default: "active",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Community ||
  mongoose.model("Community", communitySchema);