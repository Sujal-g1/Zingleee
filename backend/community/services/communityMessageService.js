// backend/community/services/communityMessageService.js
import Community from "../models/Community.js";
import CommunityMember from "../models/CommunityMember.js";
import CommunityMessage from "../models/CommunityMessage.js";
import { COMMUNITY_PERMISSIONS, ROLE_RANK, TTL_OPTIONS_MS } from "../config/permissions.js";

const calculateExpiresAt = (messageTTL) => {
  const ms = TTL_OPTIONS_MS[messageTTL];
  if (ms === undefined) return new Date(Date.now() + TTL_OPTIONS_MS["1h"]);
  if (ms === null) return null;
  return new Date(Date.now() + ms);
};

const getMemberForMessaging = async (communityId, userId) => {
  const member = await CommunityMember.findOne({ communityId, userId });
  if (!member || member.status === "banned") {
    throw new Error("You do not have access to this community.");
  }

  if (
    member.status === "muted" &&
    member.mutedUntil &&
    new Date(member.mutedUntil) <= new Date()
  ) {
    member.status = "active";
    member.mutedUntil = null;
    await member.save();
  }

  return member;
};

const formatMessage = (msgDoc, isAnonymous) => {
  const m = msgDoc.toObject ? msgDoc.toObject() : msgDoc;
  return {
    _id: m._id,
    communityId: m.communityId,
    content: m.isDeleted ? "" : m.content,
    messageType: m.messageType,
    mediaUrl: m.isDeleted ? "" : m.mediaUrl,
    replyTo: m.replyTo,
    isDeleted: m.isDeleted,
    deletedByRole: m.deletedByRole,
    expiresAt: m.expiresAt,
    createdAt: m.createdAt,
    sender: isAnonymous
      ? { alias: m.senderAlias, isAnonymous: true }
      : {
          alias: m.senderAlias,
          isAnonymous: false,
          user: m.senderId,
        },
  };
};

export const sendCommunityMessage = async ({
  communityId,
  userId,
  content = "",
  messageType = "text",
  mediaUrl = "",
  replyTo = null,
}) => {
  const community = await Community.findById(communityId);
  if (!community || community.status !== "active") {
    throw new Error("Community not found or inactive.");
  }

  const member = await getMemberForMessaging(communityId, userId);
  if (member.status === "muted") {
    throw new Error("You are currently muted in this community.");
  }

  if (messageType === "text" && !content.trim()) {
    throw new Error("Message content is required.");
  }

  if (replyTo) {
    const replyTarget = await CommunityMessage.findOne({ _id: replyTo, communityId });
    if (!replyTarget) {
      throw new Error("Reply message not found in this community.");
    }
  }

  const message = await CommunityMessage.create({
    communityId,
    senderId: userId,
    senderAlias: member.alias,
    content: content.trim(),
    messageType,
    mediaUrl,
    replyTo,
    expiresAt: calculateExpiresAt(community.messageTTL),
  });

  const populated = await CommunityMessage.findById(message._id)
    .populate("senderId", "fullName username profilePic")
    .populate("replyTo", "senderAlias content messageType isDeleted");

  return formatMessage(populated, community.isAnonymous);
};

export const getCommunityMessages = async ({
  communityId,
  userId,
  limit = 30,
  before = null,
}) => {
  const community = await Community.findById(communityId).select("isAnonymous status");
  if (!community || community.status !== "active") {
    throw new Error("Community not found or inactive.");
  }

  await getMemberForMessaging(communityId, userId);

  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 30));
  const query = {
    communityId,
    isDeleted: false,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  };

  if (before) {
    query._id = { $lt: before };
  }

  const messages = await CommunityMessage.find(query)
    .populate("senderId", "fullName username profilePic")
    .populate("replyTo", "senderAlias content messageType isDeleted")
    .sort({ createdAt: -1 })
    .limit(safeLimit);

  return messages
    .reverse()
    .map((msg) => formatMessage(msg, Boolean(community.isAnonymous)));
};

export const getCommunityMessage = async ({ communityId, userId, messageId }) => {
  const community = await Community.findById(communityId).select("isAnonymous");
  if (!community) throw new Error("Community not found.");

  await getMemberForMessaging(communityId, userId);

  const message = await CommunityMessage.findOne({
    _id: messageId,
    communityId,
    isDeleted: false,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  })
    .populate("senderId", "fullName username profilePic")
    .populate("replyTo", "senderAlias content messageType isDeleted");

  if (!message) throw new Error("Community message not found.");
  return formatMessage(message, Boolean(community.isAnonymous));
};

export const deleteCommunityMessage = async ({ communityId, userId, messageId }) => {
  const message = await CommunityMessage.findOne({ _id: messageId, communityId });
  if (!message) throw new Error("Community message not found.");

  const member = await getMemberForMessaging(communityId, userId);
  const isSender = message.senderId.toString() === userId.toString();

  if (!isSender) {
    const perms = COMMUNITY_PERMISSIONS[member.role] || [];
    if (!perms.includes("message:moderate")) {
      throw new Error("You do not have permission to delete this message.");
    }
  }

  message.isDeleted = true;
  message.deletedByRole = isSender ? "self" : member.role;
  message.content = "";
  message.mediaUrl = "";
  // Expire soft-deleted tombstones promptly
  message.expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await message.save();

  return {
    _id: message._id,
    communityId: message.communityId,
    isDeleted: true,
    deletedByRole: message.deletedByRole,
    roleRank: ROLE_RANK[member.role] || 1,
  };
};