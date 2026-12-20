// backend/community/utils/generateAlias.js
import crypto from "crypto";
import CommunityMember from "../models/CommunityMember.js";

const ADJECTIVES = [
  "Silent", "Shadow", "Cosmic", "Hidden", "Swift",
  "Quiet", "Mystic", "Silver", "Velvet", "Echo",
  "Neon", "Lunar", "Amber", "Frost", "Ember",
];

const NOUNS = [
  "Fox", "Wolf", "Owl", "Hawk", "Raven",
  "Panda", "Tiger", "Spark", "Drift", "Cloud",
  "Pulse", "Comet", "Nova", "Cipher", "Ghost",
];

export const generateUniqueAlias = async (communityId, session = null) => {
  for (let i = 0; i < 10; i++) {
    const adj = ADJECTIVES[crypto.randomInt(ADJECTIVES.length)];
    const noun = NOUNS[crypto.randomInt(NOUNS.length)];
    const num = crypto.randomInt(100, 999);
    const alias = `${adj}${noun}${num}`;

    const query = CommunityMember.exists({ communityId, alias });
    if (session) query.session(session);
    if (!(await query)) return alias;
  }

  return `Anon${crypto.randomBytes(3).toString("hex")}`;
};