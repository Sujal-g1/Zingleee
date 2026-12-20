import * as communityMessageService from "../services/communityMessageService.js";
import { io } from "../../server.js";

export const sendCommunityMessage = async (req, res) => {
  try {
    const message = await communityMessageService.sendCommunityMessage({
      communityId: req.params.id,
      userId: req.user._id,
      content: req.body.content,
      messageType: req.body.messageType,
      mediaUrl: req.body.mediaUrl,
      replyTo: req.body.replyTo,
    });

    io.to(`community:${req.params.id}`).emit("community:newMessage", message);

    return res.status(201).json({ success: true, message });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getCommunityMessages = async (req, res) => {
  try {
    const messages = await communityMessageService.getCommunityMessages({
      communityId: req.params.id,
      userId: req.user._id,
      limit: req.query.limit,
      before: req.query.before,
    });
    return res.json({ success: true, messages });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getCommunityMessage = async (req, res) => {
  try {
    const message = await communityMessageService.getCommunityMessage({
      communityId: req.params.id,
      userId: req.user._id,
      messageId: req.params.messageId,
    });
    return res.json({ success: true, message });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteCommunityMessage = async (req, res) => {
  try {
    const deletedMessage = await communityMessageService.deleteCommunityMessage({
      communityId: req.params.id,
      userId: req.user._id,
      messageId: req.params.messageId,
    });

    io.to(`community:${req.params.id}`).emit("community:messageDeleted", deletedMessage);

    return res.json({
      success: true,
      message: "Community message deleted successfully.",
      deletedMessage,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};