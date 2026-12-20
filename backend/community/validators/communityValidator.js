// backend/community/validators/communityValidator.js
import { TTL_OPTIONS_MS } from "../config/permissions.js";

const VALID_VISIBILITIES = new Set(["public", "approval", "private"]);
const VALID_CATEGORIES = new Set([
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
]);

export const validateCommunity = (req, res, next) => {
  const isUpdate = req.method === "PATCH";
  const {
    name,
    description,
    visibility,
    category,
    messageTTL,
    isAnonymous,
  } = req.body;

  if (!isUpdate || name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Community name must contain at least 3 characters.",
      });
    }
    if (name.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: "Community name cannot exceed 80 characters.",
      });
    }
  }

  if (description !== undefined) {
    if (typeof description !== "string" || description.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Description must be 500 characters or fewer.",
      });
    }
  }

  if (visibility !== undefined && !VALID_VISIBILITIES.has(visibility)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visibility setting.",
    });
  }

  if (category !== undefined && !VALID_CATEGORIES.has(category)) {
    return res.status(400).json({
      success: false,
      message: "Invalid community category.",
    });
  }

  if (messageTTL !== undefined && !(messageTTL in TTL_OPTIONS_MS)) {
    return res.status(400).json({
      success: false,
      message: "Invalid messageTTL option.",
    });
  }

  if (isAnonymous !== undefined && typeof isAnonymous !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "isAnonymous must be a boolean.",
    });
  }

  next();
};