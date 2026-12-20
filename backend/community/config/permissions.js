// backend/community/config/permissions.js
export const ROLE_RANK = {
  owner: 4,
  admin: 3,
  moderator: 2,
  member: 1,
};

export const COMMUNITY_PERMISSIONS = {
  owner: [
    "community:update",
    "community:delete",
    "community:transferOwnership",
    "member:view",
    "member:approve",
    "member:reject",
    "member:kick",
    "member:ban",
    "member:unban",
    "member:mute",
    "member:roleUpdate",
    "message:send",
    "message:delete",
    "message:moderate",
  ],
  admin: [
    "member:view",
    "member:approve",
    "member:reject",
    "member:kick",
    "member:ban",
    "member:unban",
    "member:mute",
    "member:roleUpdate",
    "message:send",
    "message:delete",
    "message:moderate",
  ],
  moderator: [
    "member:view",
    "member:mute",
    "member:kick",
    "message:send",
    "message:delete",
    "message:moderate",
  ],
  member: [
    "message:send",
    "message:delete",
  ],
};

export const TTL_OPTIONS_MS = {
  off: null,
  "30m": 30 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "6h": 6 * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
};