// backend/community/services/communityService.js
import mongoose from "mongoose";
import Community from "../models/Community.js";
import CommunityMember from "../models/CommunityMember.js";
import CommunityJoinRequest from "../models/CommunityJoinRequest.js";
import CommunityMessage from "../models/CommunityMessage.js";
import { generateSlug } from "../utils/generateSlug.js";
import { generateUniqueAlias } from "../utils/generateAlias.js";

export const createCommunity = async ({
  name,
  description = "",
  ownerId,
  visibility = "approval",
  isAnonymous = true,
  category = "Other",
  tags = [],
  language = "English",
  country = "Global",
  messageTTL = "1h",
}) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const slug = await generateSlug(name);

    const [community] = await Community.create(
      [
        {
          name: name.trim(),
          description: description.trim(),
          slug,
          ownerId,
          visibility,
          isAnonymous,
          category,
          tags,
          language,
          country,
          messageTTL,
          memberCount: 1,
        },
      ],
      { session }
    );

    const alias = await generateUniqueAlias(community._id, session);

    await CommunityMember.create(
      [
        {
          communityId: community._id,
          userId: ownerId,
          role: "owner",
          alias,
          status: "active",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return community;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const getCommunities = async () => {
  return Community.find({ status: "active" }).sort({ memberCount: -1 });
};

export const discoverCommunities = async ({
  page = 1,
  limit = 20,
  search = "",
  category = "",
  sort = "active",
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));

  const query = {
    status: "active",
    visibility: { $in: ["public", "approval"] },
  };

  if (search?.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.name = { $regex: escaped, $options: "i" };
  }

  if (category && category !== "All") {
    query.category = category;
  }

  const sortMap = {
    members: { memberCount: -1 },
    new: { createdAt: -1 },
    active: { activityScore: -1, createdAt: -1 },
  };

  const sortQuery = sortMap[sort] || sortMap.active;

  const [communities, total] = await Promise.all([
    Community.find(query)
      .sort(sortQuery)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Community.countDocuments(query),
  ]);

  return {
    communities,
    total,
    page: safePage,
    pages: Math.max(1, Math.ceil(total / safeLimit)),
  };
};

export const getCommunity = async (slug) => {
  return Community.findOne({ slug, status: { $ne: "suspended" } });
};

export const updateCommunity = async (communityId, updates = {}) => {
  const allowedFields = [
    "name",
    "description",
    "banner",
    "icon",
    "category",
    "tags",
    "language",
    "country",
    "visibility",
    "isAnonymous",
    "messageTTL",
    "maxOnlineUsers",
  ];

  const filteredUpdates = {};
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      filteredUpdates[field] =
        typeof updates[field] === "string" ? updates[field].trim() : updates[field];
    }
  }

  return Community.findByIdAndUpdate(communityId, filteredUpdates, {
    new: true,
    runValidators: true,
  });
};

export const deleteCommunity = async (communityId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const deleted = await Community.findByIdAndDelete(communityId, { session });
    if (!deleted) {
      throw new Error("Community not found.");
    }

    await Promise.all([
      CommunityMember.deleteMany({ communityId }, { session }),
      CommunityJoinRequest.deleteMany({ communityId }, { session }),
      CommunityMessage.deleteMany({ communityId }, { session }),
    ]);

    await session.commitTransaction();
    return true;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const getCommunityStats = async (communityId) => {
  const community = await Community.findById(communityId).select(
    "name memberCount onlineCount activityScore isAnonymous messageTTL visibility"
  );

  if (!community) {
    throw new Error("Community not found.");
  }

  const [pendingRequests, adminCount, moderatorCount] = await Promise.all([
    CommunityJoinRequest.countDocuments({ communityId, status: "pending" }),
    CommunityMember.countDocuments({ communityId, role: "admin", status: { $ne: "banned" } }),
    CommunityMember.countDocuments({ communityId, role: "moderator", status: { $ne: "banned" } }),
  ]);

  return {
    communityId: community._id,
    name: community.name,
    visibility: community.visibility,
    isAnonymous: community.isAnonymous,
    messageTTL: community.messageTTL,
    memberCount: community.memberCount,
    onlineCount: community.onlineCount,
    pendingRequests,
    adminCount,
    moderatorCount,
    activityScore: community.activityScore,
  };
};