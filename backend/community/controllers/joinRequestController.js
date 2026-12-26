import * as joinRequestService from "../services/joinRequestService.js";


export const requestToJoin = async (req, res) => {
  try {
    const result = await joinRequestService.requestToJoin({
      communityId: req.params.id,
      userId: req.user._id,
      message: req.body.message,
    });

    if (result.joined) {
      return res.status(201).json({
        success: true,
        joined: true,
        message: "Joined community successfully.",
        member: result.member,
      });
    }

    return res.status(201).json({
      success: true,
      joined: false,
      message: "Join request sent successfully.",
      request: result.request,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const cancelJoinRequest = async (req, res) => {
  try {
    await joinRequestService.cancelJoinRequest(req.params.id, req.user._id);
    return res.json({ success: true, message: "Join request cancelled." });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getMyJoinRequest = async (req, res) => {
  try {
    const request = await joinRequestService.getMyRequest(req.params.id, req.user._id);
    return res.json({ success: true, request });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getPendingRequests = async (req, res) => {
  try {
    const requests = await joinRequestService.getPendingRequests(req.params.id);
    return res.json({ success: true, requests });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// export const approveJoinRequest = async (req, res) => {
//   try {
//     const request = await joinRequestService.approveJoinRequest(
//       req.params.requestId,
//       req.user._id
//     );
//     return res.json({
//       success: true,
//       message: "User approved successfully.",
//       request,
//     });
//   } catch (error) {
//     return res.status(400).json({ success: false, message: error.message });
//   }
// };

export const rejectJoinRequest = async (req, res) => {
  try {
    const request = await joinRequestService.rejectJoinRequest(
      req.params.requestId,
      req.user._id
    );
    return res.json({
      success: true,
      message: "Join request rejected successfully.",
      request,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

import { io, userSocketMap, emitToUser } from "../../server.js"; // adjust path if needed
import Community from "../models/Community.js";

export const approveJoinRequest = async (req, res) => {
  try {
    const request = await joinRequestService.approveJoinRequest(
      req.params.requestId,
      req.user._id
    );

    const communityId = request.communityId?._id || request.communityId;
    const targetUserId = request.userId?._id || request.userId;

    if (communityId && targetUserId) {
      const community = await Community.findById(communityId).select(
        "_id name icon avatar"
      );

      // Join the approved user's live socket into the community room immediately
      const targetSocketId = userSocketMap[String(targetUserId)];
      if (targetSocketId) {
        io.to(targetSocketId).socketsJoin(`community:${communityId}`);
      }

      // Notify them in real time
      emitToUser(targetUserId, "community:added", {
        community,
        addedBy: { _id: req.user._id, fullName: req.user.fullName },
      });
    }

    return res.json({
      success: true,
      message: "User approved successfully.",
      request,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};