import { useContext, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  BellOff,
  MessageSquare,
  Users,
  UserPlus,
  Trash2,
  X,
  CheckCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNotifications } from "../../../context/NotificationContext";
import { ChatContext } from "../../../context/ChatContext";
import { CommunityContext } from "../../../context/CommunityContext";
import { useTheme } from "../../../context/ThemeContext";

const formatRelativeTime = (timestamp) => {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
};

const NotificationCenter = ({
  notifOpen,
  setNotifOpen,
  setMenuOpen,
  setActiveTab,
  setRequestTab,
}) => {
  const {
    notifications,
    unreadCount,
    notifMuted,
    toggleMute,
    removeNotification,
    clearAll,
  } = useNotifications();
  const { setSelectedUser, users } = useContext(ChatContext);
  const {
    selectCommunity,
    clearSelectedCommunity,
    closeMainView,
    myCommunities,
  } = useContext(CommunityContext);
  const { currentTheme } = useTheme();

  const panelRef = useRef(null);
  const [, setTick] = useState(0);
  const [hoveredId, setHoveredId] = useState(null);

  // Refresh relative timestamps every 30s while panel is open
  useEffect(() => {
    if (!notifOpen) return;
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, [notifOpen]);

  // Close on outside click
  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [notifOpen, setNotifOpen]);

  const handleOpenNotification = (item) => {
    removeNotification(item.id);
    setNotifOpen(false);

    if (item.type === "dm" || item.type === "friend") {
      const targetUser =
        users.find((u) => String(u._id) === String(item.payload?._id)) ||
        item.payload;
      if (targetUser) {
        clearSelectedCommunity();
        closeMainView();
        setSelectedUser(targetUser);
        setActiveTab?.("friends");
      }
    } else if (item.type === "community") {
      const targetComm =
        myCommunities.find((c) => String(c._id) === String(item.payload?._id)) ||
        item.payload;
      if (targetComm) {
        closeMainView();
        selectCommunity(targetComm);
        setActiveTab?.("communities");
      }
    } else if (item.type === "request") {
      setActiveTab?.("requests");
      setRequestTab?.("incoming");
    }
  };

  const getTypeIcon = (type) => {
    if (type === "community") return <Users size={15} color="#fff" />;
    if (type === "request" || type === "friend")
      return <UserPlus size={15} color="#fff" />;
    return <MessageSquare size={15} color="#fff" />;
  };

  return (
    <div ref={panelRef} style={{ position: "relative", flexShrink: 0 }}>
      {/* Bell Button */}
      <button
        type="button"
        className="icon-btn"
        onClick={() => {
          setMenuOpen?.(false);
          setNotifOpen((prev) => !prev);
        }}
        aria-label="Notifications"
        style={{
          position: "relative",
          width: 34,
          height: 34,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: notifOpen ? currentTheme.accent2 : "rgba(255,255,255,0.85)",
        }}
      >
        {notifMuted ? <BellOff size={16} /> : <Bell size={16} />}

        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{
              position: "absolute",
              top: -3,
              right: -3,
              minWidth: 17,
              height: 17,
              padding: "0 4px",
              borderRadius: 999,
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              boxShadow: "0 0 10px var(--glow)",
              color: "#fff",
              fontSize: 10,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Outfit, sans-serif",
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </motion.span>
        )}
      </button>

      {/* Mood Halo Island Panel — exact original position */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            style={{
              position: "absolute",
              top: "120%",
              right: -48,
              zIndex: 60,
              width: 304,
              maxHeight: 400,
              display: "flex",
              flexDirection: "column",
              borderRadius: 22,
              background: "rgba(10, 10, 18, 0.93)",
              backdropFilter: "blur(24px) saturate(175%)",
              WebkitBackdropFilter: "blur(24px) saturate(175%)",
              border: "1px solid var(--border-color)",
              boxShadow:
                "inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 24px 54px rgba(0, 0, 0, 0.72), 0 0 26px -10px var(--glow)",
              overflow: "hidden",
              fontFamily: "Outfit, sans-serif",
              color: "#f8fafc",
            }}
          >
            {/* Top specular hairline */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: "14%",
                right: "14%",
                height: 1.5,
                background:
                  "linear-gradient(90deg, transparent, var(--accent), var(--accent2), transparent)",
                pointerEvents: "none",
              }}
            />

            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                background:
                  "linear-gradient(180deg, var(--glass) 0%, transparent 100%)",
                borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: "#fff" }}>
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: 10.5,
                      fontWeight: 700,
                      padding: "1px 7px",
                      borderRadius: 999,
                      background: "var(--glass-hover)",
                      border: "1px solid var(--border-color)",
                      color: "var(--accent2)",
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    toggleMute();
                    toast.success(!notifMuted ? "Alerts muted" : "Alerts unmuted");
                  }}
                  title={notifMuted ? "Unmute alerts" : "Mute alerts"}
                  style={{
                    background: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                    borderRadius: 999,
                    color: notifMuted ? "#f87171" : "#e2e8f0",
                    width: 28,
                    height: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  {notifMuted ? <BellOff size={13} /> : <Bell size={13} />}
                </button>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    title="Clear all"
                    style={{
                      background: "var(--glass)",
                      border: "1px solid var(--border-color)",
                      borderRadius: 999,
                      color: "var(--accent2)",
                      height: 28,
                      padding: "0 10px",
                      fontSize: 11,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={12} />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: 8,
                display: "flex",
                flexDirection: "column",
                gap: 7,
              }}
            >
              {notifications.length === 0 ? (
                <div
                  style={{
                    padding: "32px 16px",
                    textAlign: "center",
                    color: "rgba(255, 255, 255, 0.6)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "var(--glass)",
                      border: "1px solid var(--border-color)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--accent2)",
                    }}
                  >
                    <CheckCheck size={18} />
                  </div>
                  <p style={{ fontSize: 13, margin: 0, fontWeight: 500 }}>
                    You're all caught up
                  </p>
                </div>
              ) : (
                notifications.map((item) => {
                  const isHovered = hoveredId === item.id;
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      onClick={() => handleOpenNotification(item)}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: isHovered ? "9px 11px" : "7px 10px",
                        borderRadius: isHovered ? 18 : 999,
                        background: isHovered
                          ? "var(--glass-hover)"
                          : "rgba(255, 255, 255, 0.04)",
                        border: `1px solid ${
                          isHovered
                            ? "var(--border-color)"
                            : "rgba(255, 255, 255, 0.08)"
                        }`,
                        boxShadow: isHovered
                          ? "0 10px 24px -12px var(--glow)"
                          : "none",
                        cursor: "pointer",
                        transition:
                          "border-radius 0.2s ease, background 0.16s ease, border-color 0.16s ease",
                      }}
                    >
                      {/* Avatar / Icon with mood halo */}
                      <div
                        style={{
                          position: "relative",
                          width: 34,
                          height: 34,
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <motion.span
                          aria-hidden="true"
                          animate={{
                            scale: [1, 1.09, 1],
                            opacity: [0.6, 1, 0.6],
                          }}
                          transition={{
                            duration: 2.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          style={{
                            position: "absolute",
                            inset: 0,
                            borderRadius: "50%",
                            background:
                              "linear-gradient(135deg, var(--accent), var(--accent2))",
                            padding: 1.5,
                          }}
                        >
                          <span
                            style={{
                              display: "block",
                              width: "100%",
                              height: "100%",
                              borderRadius: "50%",
                              background: "rgba(10, 10, 18, 0.96)",
                            }}
                          />
                        </motion.span>

                        {item.avatar ? (
                          <img
                            src={item.avatar}
                            alt={item.title}
                            style={{
                              position: "relative",
                              zIndex: 1,
                              width: 28,
                              height: 28,
                              borderRadius: "50%",
                              objectFit: "cover",
                              background: "#0a0a12",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              position: "relative",
                              zIndex: 1,
                              width: 28,
                              height: 28,
                              borderRadius: "50%",
                              background:
                                "linear-gradient(135deg, var(--accent), var(--accent2))",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {getTypeIcon(item.type)}
                          </div>
                        )}
                      </div>

                      {/* Body */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 6,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                              minWidth: 0,
                            }}
                          >
                            <span
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: "#ffffff",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {item.title}
                            </span>
                            {item.count > 1 && (
                              <span
                                style={{
                                  fontFamily: "monospace",
                                  fontSize: 9.5,
                                  fontWeight: 700,
                                  padding: "1px 6px",
                                  borderRadius: 999,
                                  background: "var(--glass-hover)",
                                  border: "1px solid var(--border-color)",
                                  color: "var(--accent2)",
                                  flexShrink: 0,
                                }}
                              >
                                {item.count}
                              </span>
                            )}
                          </div>

                          <span
                            style={{
                              fontSize: 10.5,
                              color: "rgba(255, 255, 255, 0.55)",
                              flexShrink: 0,
                            }}
                          >
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>

                        <p
                          style={{
                            margin: "2px 0 0",
                            fontSize: 12,
                            color: "rgba(255, 255, 255, 0.76)",
                            whiteSpace: isHovered ? "normal" : "nowrap",
                            overflow: "hidden",
                            textOverflow: isHovered ? "clip" : "ellipsis",
                            wordBreak: isHovered ? "break-word" : "normal",
                          }}
                        >
                          {item.subtitle}
                        </p>
                      </div>

                      {/* Dismiss single */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeNotification(item.id);
                        }}
                        aria-label="Remove"
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: "50%",
                          border: "1px solid rgba(255, 255, 255, 0.12)",
                          background: "rgba(255, 255, 255, 0.05)",
                          color: "rgba(255, 255, 255, 0.65)",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color =
                            "rgba(255, 255, 255, 0.65)")
                        }
                      >
                        <X size={12} />
                      </button>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;