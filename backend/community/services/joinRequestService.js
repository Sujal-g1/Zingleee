// backend/community/services/joinRequestService.js
import mongoose from "mongoose";
import Community from "../models/Community.js";
import CommunityMember from "../models/CommunityMember.js";
import CommunityJoinRequest from "../models/CommunityJoinRequest.js";
import { generateUniqueAlias } from "../utils/generateAlias.js";

export const requestToJoin = async ({ communityId, userId, message = "" }) => {
  const community = await Community.findById(communityId);
  if (!community || community.status !== "active") {
    throw new Error("Community not found or inactive.");
  }

  const existingMember = await CommunityMember.findOne({ communityId, userId });
  if (existingMember) {
    if (existingMember.status === "banned") {
      throw new Error("You are banned from this community.");
    }
    throw new Error("You are already a member of this community.");
  }

  if (community.visibility === "private") {
    throw new Error("This community is private and requires an invite.");
  }

  const existingPending = await CommunityJoinRequest.findOne({
    communityId,
    userId,
    status: "pending",
  });
  if (existingPending) {
    throw new Error("Join request already pending.");
  }

  // Public communities can auto-enroll immediately
  if (community.visibility === "public") {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const alias = await generateUniqueAlias(communityId, session);
      const [member] = await CommunityMember.create(
        [
          {
            communityId,
            userId,
            role: "member",
            alias,
            status: "active",
          },
        ],
        { session }
      );

      await Community.findByIdAndUpdate(
        communityId,
        { $inc: { memberCount: 1 } },
        { session }
      );

      await session.commitTransaction();
      return { joined: true, member };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  const request = await CommunityJoinRequest.create({
    communityId,
    userId,
    message: message.trim(),
    status: "pending",
  });

  return { joined: false, request };
};

export const cancelJoinRequest = async (communityId, userId) => {
  const updated = await CommunityJoinRequest.findOneAndUpdate(
    { communityId, userId, status: "pending" },
    { status: "cancelled", reviewedAt: new Date() },
    { new: true }
  );

  if (!updated) {
    throw new Error("No pending request found.");
  }

  return true;
};

export const getMyRequest = async (communityId, userId) => {
  return CommunityJoinRequest.findOne({ communityId, userId }).sort({ createdAt: -1 });
};

export const getPendingRequests = async (communityId) => {
  const community = await Community.findById(communityId).select("isAnonymous");
  const requests = await CommunityJoinRequest.find({
    communityId,
    status: "pending",
  })
    .populate("userId", "fullName username profilePic")
    .sort({ createdAt: 1 });

  if (!community?.isAnonymous) {
    return requests;
  }

  // Hide real user profiles for pending applicants in anonymous communities
  return requests.map((reqDoc) => {
    const obj = reqDoc.toObject();
    obj.applicant = { label: "Anonymous Applicant" };
    delete obj.userId;
    return obj;
  });
};

export const approveJoinRequest = async (requestId, reviewerId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const request = await CommunityJoinRequest.findById(requestId).session(session);
    if (!request) {
      throw new Error("Join request not found.");
    }
    if (request.status !== "pending") {
      throw new Error("Request already processed.");
    }

    const existingMember = await CommunityMember.findOne({
      communityId: request.communityId,
      userId: request.userId,
    }).session(session);

    if (existingMember) {
      if (existingMember.status === "banned") {
        throw new Error("Cannot approve a banned user; unban first.");
      }
      throw new Error("User is already a member.");
    }

    const alias = await generateUniqueAlias(request.communityId, session);

    await CommunityMember.create(
      [
        {
          communityId: request.communityId,
          userId: request.userId,
          role: "member",
          alias,
          status: "active",
        },
      ],
      { session }
    );

    request.status = "approved";
    request.reviewedBy = reviewerId;
    request.reviewedAt = new Date();
    await request.save({ session });

    await Community.findByIdAndUpdate(
      request.communityId,
      { $inc: { memberCount: 1 } },
      { session }
    );

    await session.commitTransaction();
    return request;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const rejectJoinRequest = async (requestId, reviewerId) => {
  const request = await CommunityJoinRequest.findById(requestId);
  if (!request) {
    throw new Error("Join request not found.");
  }
  if (request.status !== "pending") {
    throw new Error("Request already processed.");
  }

  request.status = "rejected";
  request.reviewedBy = reviewerId;
  request.reviewedAt = new Date();
  await request.save();

  return request;
};