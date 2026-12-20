// backend/community/utils/getCommunityId.js
import mongoose from "mongoose";
import CommunityJoinRequest from "../models/CommunityJoinRequest.js";
import CommunityMember from "../models/CommunityMember.js";
import CommunityMessage from "../models/CommunityMessage.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getCommunityId = async (req) => {
  if (req.params.id) {
    return isValidId(req.params.id) ? req.params.id : null;
  }

  if (req.params.requestId && isValidId(req.params.requestId)) {
    const request = await CommunityJoinRequest.findById(req.params.requestId)
      .select("communityId")
      .lean();
    return request?.communityId ?? null;
  }

  if (req.params.memberId && isValidId(req.params.memberId)) {
    const member = await CommunityMember.findById(req.params.memberId)
      .select("communityId")
      .lean();
    return member?.communityId ?? null;
  }

  if (req.params.messageId && isValidId(req.params.messageId)) {
    const message = await CommunityMessage.findById(req.params.messageId)
      .select("communityId")
      .lean();
    return message?.communityId ?? null;
  }

  return null;
};