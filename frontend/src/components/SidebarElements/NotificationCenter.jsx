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
    if (type === "community") return <Users size={16} color="#fff" />;
    if (type === "request" || type === "friend")
      return <UserPlus size={16} color="#fff" />;
    return <MessageSquare size={16} color="#fff" />;
  };

  return (
    <div ref={panelRef} style={{ position: "relative", flexShrink: 0 }}>
      {/* Bell Button */}
      <button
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
              background: `linear-gradient(135deg, ${currentTheme.accent}, ${currentTheme.accent2})`,
              boxShadow: `0 0 10px ${currentTheme.glow}`,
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

      {/* High-Contrast Smoked Glass Panel */}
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
              right: -38,
              zIndex: 60,
              width: 304,
              maxHeight: 400,
              display: "flex",
              flexDirection: "column",
              borderRadius: 18,
              background: "rgba(13, 13, 22, 0.94)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: `1px solid ${currentTheme.accent}45`,
              boxShadow: `
                inset 0 1px 0 rgba(255, 255, 255, 0.12),
                0 24px 54px rgba(0, 0, 0, 0.72),
                0 0 24px -10px ${currentTheme.glow}
              `,
              overflow: "hidden",
              fontFamily: "Outfit, sans-serif",
              color: "#f8fafc",
            }}
          >
            {/* Subtle Top Accent Line */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 2,
                background: `linear-gradient(90deg, transparent, ${currentTheme.accent}, ${currentTheme.accent2}, transparent)`,
                pointerEvents: "none",
              }}
            />

            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "13px 14px 11px",
                background: `linear-gradient(180deg, ${currentTheme.accent}18 0%, transparent 100%)`,
                borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: "1px 7px",
                      borderRadius: 999,
                      background: `${currentTheme.accent}33`,
                      border: `1px solid ${currentTheme.accent}55`,
                      color: currentTheme.accent2,
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  onClick={() => {
                    toggleMute();
                    toast.success(
                      !notifMuted ? "Alerts muted" : "Alerts enabled"
                    );
                  }}
                  title={notifMuted ? "Unmute alerts" : "Mute alerts"}
                  style={{
                    background: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                    borderRadius: 8,
                    color: notifMuted ? "#f87171" : "#e2e8f0",
                    width: 28,
                    height: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  {notifMuted ? <BellOff size={14} /> : <Bell size={14} />}
                </button>

                {unreadCount > 0 && (
                  <button
                    onClick={clearAll}
                    title="Clear all"
                    style={{
                      background: "rgba(255, 255, 255, 0.08)",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                      borderRadius: 8,
                      color: "#e2e8f0",
                      height: 28,
                      padding: "0 9px",
                      fontSize: 11.5,
                      fontWeight: 500,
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
                gap: 6,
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
                      borderRadius: 12,
                      background: `${currentTheme.accent}22`,
                      border: `1px solid ${currentTheme.accent}44`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: currentTheme.accent2,
                    }}
                  >
                    <CheckCheck size={19} />
                  </div>
                  <p style={{ fontSize: 13, margin: 0, fontWeight: 500 }}>
                    You're all caught up
                  </p>
                </div>
              ) : (
                notifications.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    onClick={() => handleOpenNotification(item)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 11,
                      padding: "10px 11px",
                      borderRadius: 13,
                      background: "rgba(255, 255, 255, 0.055)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      cursor: "pointer",
                      transition: "background 0.15s ease, border-color 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = `${currentTheme.accent}24`;
                      e.currentTarget.style.borderColor = `${currentTheme.accent}55`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.055)";
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                    }}
                  >
                    {/* Avatar / Icon */}
                    {item.avatar ? (
                      <img
                        src={item.avatar}
                        alt={item.title}
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 11,
                          objectFit: "cover",
                          border: `1px solid ${currentTheme.accent}55`,
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 11,
                          background: `linear-gradient(135deg, ${currentTheme.accent}, ${currentTheme.accent2})`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {getTypeIcon(item.type)}
                      </div>
                    )}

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
                              fontSize: 13.5,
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
                                fontSize: 10,
                                fontWeight: 700,
                                padding: "1px 6px",
                                borderRadius: 999,
                                background: currentTheme.accent,
                                color: "#fff",
                                flexShrink: 0,
                              }}
                            >
                              {item.count}
                            </span>
                          )}
                        </div>

                        <span
                          style={{
                            fontSize: 11,
                            color: "rgba(255, 255, 255, 0.55)",
                            flexShrink: 0,
                          }}
                        >
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>

                      <p
                        style={{
                          margin: "3px 0 0",
                          fontSize: 12.5,
                          color: "rgba(255, 255, 255, 0.78)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {item.subtitle}
                      </p>
                    </div>

                    {/* Dismiss single */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeNotification(item.id);
                      }}
                      aria-label="Remove"
                      style={{
                        background: "none",
                        border: "none",
                        color: "rgba(255, 255, 255, 0.45)",
                        cursor: "pointer",
                        padding: 4,
                        display: "flex",
                        alignItems: "center",
                        flexShrink: 0,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = "rgba(255, 255, 255, 0.45)")
                      }
                    >
                      <X size={14} />
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;