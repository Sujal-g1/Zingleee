import * as communityService from "../services/communityService.js";

export const createCommunity = async (req, res) => {
  try {
    const community = await communityService.createCommunity({
      ...req.body,
      ownerId: req.user._id,
    });
    return res.status(201).json({ success: true, community });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getCommunities = async (req, res) => {
  try {
    const communities = await communityService.getCommunities();
    return res.json({ success: true, communities });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const discoverCommunities = async (req, res) => {
  try {
    const result = await communityService.discoverCommunities(req.query);
    return res.json({ success: true, ...result });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCommunity = async (req, res) => {
  try {
    const community = await communityService.getCommunity(req.params.slug);
    if (!community) {
      return res.status(404).json({ success: false, message: "Community not found." });
    }
    return res.json({ success: true, community });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCommunity = async (req, res) => {
  try {
    const community = await communityService.updateCommunity(req.params.id, req.body);
    return res.json({ success: true, community });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteCommunity = async (req, res) => {
  try {
    await communityService.deleteCommunity(req.params.id);
    return res.json({ success: true, message: "Community deleted successfully." });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getCommunityStats = async (req, res) => {
  try {
    const stats = await communityService.getCommunityStats(req.params.id);
    return res.json({ success: true, stats });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};