// backend/community/services/communityMemberService.js
import mongoose from "mongoose";
import Community from "../models/Community.js";
import CommunityMember from "../models/CommunityMember.js";
import { ROLE_RANK } from "../config/permissions.js";

const formatMember = (memberDoc, isAnonymous) => {
  const m = memberDoc.toObject ? memberDoc.toObject() : memberDoc;
  const base = {
    _id: m._id,
    communityId: m.communityId,
    role: m.role,
    status: m.status,
    mutedUntil: m.mutedUntil,
    alias: m.alias,
    notificationsEnabled: m.notificationsEnabled,
    joinedAt: m.joinedAt,
    lastSeen: m.lastSeen,
  };

  if (isAnonymous) {
    return {
      ...base,
      user: {
        alias: m.alias,
        isAnonymous: true,
      },
    };
  }

  return {
    ...base,
    user: m.userId,
  };
};

export const getMyCommunities = async (userId) => {
  const memberships = await CommunityMember.find({
    userId,
    status: { $in: ["active", "muted"] },
  })
    .populate("communityId")
    .sort({ joinedAt: -1 });

  return memberships
    .filter((m) => m.communityId)
    .map((m) => ({
      ...m.communityId.toObject(),
      myRole: m.role,
      myAlias: m.alias,
      myStatus: m.status,
    }));
};

export const leaveCommunity = async (communityId, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const member = await CommunityMember.findOne({ communityId, userId }).session(session);
    if (!member) {
      throw new Error("You are not a member.");
    }
    if (member.role === "owner") {
      throw new Error("Transfer ownership before leaving the community.");
    }

    const wasCounted = member.status !== "banned";
    await CommunityMember.deleteOne({ _id: member._id }, { session });

    if (wasCounted) {
      await Community.findByIdAndUpdate(
        communityId,
        { $inc: { memberCount: -1 } },
        { session }
      );
    }

    await session.commitTransaction();
    return true;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const getCommunityMembers = async (communityId) => {
  const community = await Community.findById(communityId).select("isAnonymous");
  const members = await CommunityMember.find({
    communityId,
    status: { $ne: "banned" },
  }).populate("userId", "fullName username profilePic");

  members.sort((a, b) => (ROLE_RANK[b.role] || 0) - (ROLE_RANK[a.role] || 0));

  return members.map((m) => formatMember(m, Boolean(community?.isAnonymous)));
};

export const updateMemberRole = async (memberId, currentUserRole, newRole) => {
  if (!["admin", "moderator", "member"].includes(newRole)) {
    throw new Error("Invalid target role.");
  }

  const member = await CommunityMember.findById(memberId);
  if (!member) {
    throw new Error("Member not found.");
  }
  if (member.role === "owner") {
    throw new Error("Owner role cannot be changed.");
  }

  const actorRank = ROLE_RANK[currentUserRole] || 0;
  const targetRank = ROLE_RANK[member.role] || 0;
  const newRank = ROLE_RANK[newRole] || 0;

  if (actorRank <= targetRank || actorRank <= newRank) {
    throw new Error("Insufficient permissions for this role change.");
  }

  member.role = newRole;
  await member.save();
  return member;
};

export const removeMember = async (memberId, currentUserRole, currentUserId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const member = await CommunityMember.findById(memberId).session(session);
    if (!member) {
      throw new Error("Member not found.");
    }
    if (member.userId.toString() === currentUserId.toString()) {
      throw new Error("Use Leave Community to remove yourself.");
    }
    if (member.role === "owner") {
      throw new Error("Owner cannot be removed.");
    }

    if ((ROLE_RANK[currentUserRole] || 0) <= (ROLE_RANK[member.role] || 0)) {
      throw new Error("You cannot remove this member.");
    }

    const wasCounted = member.status !== "banned";
    await CommunityMember.deleteOne({ _id: memberId }, { session });

    if (wasCounted) {
      await Community.findByIdAndUpdate(
        member.communityId,
        { $inc: { memberCount: -1 } },
        { session }
      );
    }

    await session.commitTransaction();
    return true;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const transferOwnership = async (communityId, memberId, currentUserId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const currentOwner = await CommunityMember.findOne({
      communityId,
      userId: currentUserId,
      role: "owner",
    }).session(session);

    if (!currentOwner) {
      throw new Error("Only the owner can transfer ownership.");
    }

    const newOwner = await CommunityMember.findById(memberId).session(session);
    if (!newOwner || newOwner.communityId.toString() !== communityId.toString()) {
      throw new Error("Invalid member.");
    }
    if (newOwner.status === "banned") {
      throw new Error("Cannot transfer ownership to a banned member.");
    }
    if (newOwner.role === "owner") {
      throw new Error("This member is already the owner.");
    }

    currentOwner.role = "admin";
    newOwner.role = "owner";
    newOwner.status = "active";
    newOwner.mutedUntil = null;

    await Promise.all([
      currentOwner.save({ session }),
      newOwner.save({ session }),
      Community.findByIdAndUpdate(communityId, { ownerId: newOwner.userId }, { session }),
    ]);

    await session.commitTransaction();
    return { previousOwner: currentOwner, newOwner };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const searchCommunityMembers = async (communityId, search) => {
  if (!search?.trim()) return [];

  const community = await Community.findById(communityId).select("isAnonymous");
  const term = search.trim();
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");

  const members = await CommunityMember.find({
    communityId,
    status: { $ne: "banned" },
  }).populate("userId", "fullName username profilePic");

  const filtered = members.filter((m) => {
    if (regex.test(m.alias || "")) return true;
    if (!community?.isAnonymous && m.userId) {
      return regex.test(m.userId.fullName || "") || regex.test(m.userId.username || "");
    }
    return false;
  });

  return filtered.map((m) => formatMember(m, Boolean(community?.isAnonymous)));
};

export const getMyMembership = async (communityId, userId) => {
  return CommunityMember.findOne({ communityId, userId }).populate(
    "communityId",
    "name slug icon banner description visibility isAnonymous messageTTL category memberCount"
  );
};