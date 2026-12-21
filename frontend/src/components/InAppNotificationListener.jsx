import { useContext, useEffect } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { MessageSquare, Users, UserPlus, X } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { ChatContext } from "../../context/ChatContext";
import { CommunityContext } from "../../context/CommunityContext";
import { useTheme } from "../../context/ThemeContext";
import { decryptIncomingMessage } from "../lib/encryptionService";
import { playNotificationSound } from "../lib/notificationSound";
import { useNotifications } from "../../context/NotificationContext";

const NotificationCard = ({
  t,
  theme,
  avatar,
  title,
  subtitle,
  badge,
  icon,
  duration = 4000,
  onClick,
}) => (
  <motion.div
    initial={{ opacity: 0, y: -22, scale: 0.92 }}
    animate={{
      opacity: t.visible ? 1 : 0,
      y: t.visible ? 0 : -16,
      scale: t.visible ? 1 : 0.92,
    }}
    whileHover={onClick ? { y: -2, scale: 1.015 } : undefined}
    whileTap={onClick ? { scale: 0.985 } : undefined}
    transition={{ type: "spring", stiffness: 380, damping: 28 }}
    onClick={() => {
      toast.dismiss(t.id);
      onClick?.();
    }}
    style={{
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: 12,
      width: "100%",
      maxWidth: 344,
      padding: "12px 14px",
      borderRadius: 22,
      background: `linear-gradient(135deg, ${theme.accent}22 0%, rgba(14, 14, 24, 0.52) 55%, ${theme.accent2}16 100%)`,
      backdropFilter: "blur(32px) saturate(180%)",
      WebkitBackdropFilter: "blur(32px) saturate(180%)",
      border: `1px solid ${theme.accent}42`,
      boxShadow: `
        inset 0 1px 1px rgba(255, 255, 255, 0.32),
        inset 0 -1px 1px rgba(255, 255, 255, 0.06),
        inset 0 0 24px ${theme.accent}18,
        0 18px 40px rgba(0, 0, 0, 0.42),
        0 0 26px -8px ${theme.glow}
      `,
      color: "#fff",
      fontFamily: "Outfit, sans-serif",
      cursor: onClick ? "pointer" : "default",
      overflow: "hidden",
      pointerEvents: "auto",
    }}
  >
    {/* Top specular glass reflection */}
    <div
      style={{
        position: "absolute",
        top: 0,
        left: "10%",
        right: "10%",
        height: 1,
        background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.55), ${theme.accent2}aa, transparent)`,
        pointerEvents: "none",
      }}
    />

    {/* Soft refracted orb inside the glass */}
    <div
      style={{
        position: "absolute",
        top: -28,
        left: -18,
        width: 96,
        height: 96,
        borderRadius: "50%",
        background: theme.orb1,
        opacity: 0.24,
        filter: "blur(28px)",
        pointerEvents: "none",
      }}
    />

    {/* Avatar / Icon */}
    <div
      style={{
        position: "relative",
        zIndex: 2,
        width: 42,
        height: 42,
        borderRadius: 14,
        padding: 1.5,
        background: `linear-gradient(135deg, rgba(255,255,255,0.45), ${theme.accent}, ${theme.accent2})`,
        boxShadow: `0 6px 16px -4px ${theme.glow}`,
        flexShrink: 0,
      }}
    >
      {avatar ? (
        <img
          src={avatar}
          alt={title}
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 12.5,
            objectFit: "cover",
            display: "block",
            background: "rgba(0,0,0,0.3)",
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 12.5,
            background: `linear-gradient(135deg, ${theme.accent}cc, ${theme.accent2}99)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </div>
      )}
    </div>

    {/* Text */}
    <div style={{ position: "relative", zIndex: 2, flex: 1, minWidth: 0 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <span
            style={{
              fontSize: 13.5,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              color: "rgba(255,255,255,0.96)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </span>

          {badge && (
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 600,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                padding: "2px 7px",
                borderRadius: 999,
                background: `${theme.accent}28`,
                border: `1px solid ${theme.accent2}44`,
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2)",
                color: "#fff",
                flexShrink: 0,
              }}
            >
              {badge}
            </span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toast.dismiss(t.id);
          }}
          aria-label="Dismiss notification"
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 999,
            color: "rgba(255,255,255,0.65)",
            cursor: "pointer",
            width: 22,
            height: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = `${theme.accent}44`;
            e.currentTarget.style.color = "#fff";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.08)";
            e.currentTarget.style.color = "rgba(255,255,255,0.65)";
          }}
        >
          <X size={12} />
        </button>
      </div>

      <p
        style={{
          margin: "2px 0 0",
          fontSize: 12.5,
          lineHeight: 1.35,
          color: "rgba(255, 255, 255, 0.74)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {subtitle}
      </p>
    </div>

    {/* Subtle liquid progress line */}
    <motion.div
      initial={{ scaleX: 1 }}
      animate={{ scaleX: 0 }}
      transition={{ duration: duration / 1000, ease: "linear" }}
      style={{
        position: "absolute",
        bottom: 0,
        left: 16,
        right: 16,
        height: 2,
        borderRadius: 999,
        transformOrigin: "left",
        background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})`,
        boxShadow: `0 0 8px ${theme.glow}`,
        opacity: 0.9,
      }}
    />
  </motion.div>
);

const InAppNotificationListener = () => {
  const { authUser, socket } = useContext(AuthContext);
  const { selectedUser, setSelectedUser, users } = useContext(ChatContext);
  const {
    selectedCommunity,
    selectCommunity,
    clearSelectedCommunity,
    closeMainView,
    myCommunities,
  } = useContext(CommunityContext);
  const { currentTheme } = useTheme();
  const { addNotification, removeByGroupKey, notifMuted } = useNotifications();

  // Auto-clear pending notifications when opening that DM or Community
  useEffect(() => {
    if (selectedUser?._id) {
      removeByGroupKey(`dm:${selectedUser._id}`);
    }
  }, [selectedUser?._id, removeByGroupKey]);

  useEffect(() => {
    if (selectedCommunity?._id) {
      removeByGroupKey(`comm:${selectedCommunity._id}`);
    }
  }, [selectedCommunity?._id, removeByGroupKey]);

  useEffect(() => {
    if (!socket || !authUser) return;

    // 1. Direct Messages (with E2EE decryption for preview)
    const handleNewMessage = async (newMessage) => {
      const senderId = String(newMessage.senderId?._id || newMessage.senderId);
      if (senderId === String(authUser._id)) return;

      const isViewingThisChat =
        !selectedCommunity && String(selectedUser?._id) === senderId;
      if (isViewingThisChat) return;

      const sender =
        users.find((u) => String(u._id) === senderId) || newMessage.senderId;

      let previewText = newMessage.text;
      if (!previewText && newMessage.cipherText) {
        try {
          const decrypted = await decryptIncomingMessage(
            newMessage,
            authUser._id
          );
          previewText = decrypted.text;
        } catch {
          previewText = "Encrypted message";
        }
      }

      const preview = previewText
        ? previewText
        : newMessage.image
        ? "📷 Sent an image"
        : newMessage.audio
        ? "🎤 Sent a voice message"
        : "Sent a new message";

      addNotification({
        groupKey: `dm:${senderId}`,
        type: "dm",
        title: sender?.fullName || "New Message",
        subtitle: preview,
        avatar: sender?.profilePic,
        badge: "DM",
        payload: sender,
      });

      if (notifMuted) return;

      playNotificationSound();

      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            theme={currentTheme}
            avatar={sender?.profilePic}
            title={sender?.fullName || "New Message"}
            subtitle={preview}
            badge="DM"
            duration={4000}
            icon={<MessageSquare size={18} color="#fff" />}
            onClick={() => {
              if (sender && typeof sender === "object") {
                removeByGroupKey(`dm:${senderId}`);
                clearSelectedCommunity();
                closeMainView();
                setSelectedUser(sender);
              }
            }}
          />
        ),
        { duration: 4000, position: "top-right" }
      );
    };

    // 2. Community Messages
    const handleCommunityMessage = (message) => {
      const senderId = String(message.senderId?._id || message.senderId);
      if (senderId === String(authUser._id)) return;

      const commId = String(message.communityId?._id || message.communityId);
      if (String(selectedCommunity?._id) === commId) return;

      const community = myCommunities.find((c) => String(c._id) === commId);
      const senderName = message.senderId?.fullName || "Someone";
      const preview = message.content
        ? `${senderName}: ${message.content}`
        : `${senderName} sent a media message`;

      addNotification({
        groupKey: `comm:${commId}`,
        type: "community",
        title: community?.name || "Community",
        subtitle: preview,
        avatar: community?.icon || community?.avatar,
        badge: "Community",
        payload: community,
      });

      if (notifMuted) return;

      playNotificationSound();

      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            theme={currentTheme}
            avatar={community?.icon || community?.avatar}
            title={community?.name || "Community"}
            subtitle={preview}
            badge="Community"
            duration={4000}
            icon={<Users size={18} color="#fff" />}
            onClick={() => {
              if (community) {
                removeByGroupKey(`comm:${commId}`);
                closeMainView();
                selectCommunity(community);
              }
            }}
          />
        ),
        { duration: 4000, position: "top-right" }
      );
    };

    // 3. Incoming Friend Request
    const handleNewFriendRequest = (request) => {
      const sender = request?.sender;

      addNotification({
        groupKey: `req:${sender?._id || request?._id || Date.now()}`,
        type: "request",
        title: sender?.fullName || "New Friend Request",
        subtitle: "Sent you a friend request",
        avatar: sender?.profilePic,
        badge: "Request",
        payload: request,
      });

      if (notifMuted) return;

      playNotificationSound();

      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            theme={currentTheme}
            avatar={sender?.profilePic}
            title={sender?.fullName || "New Friend Request"}
            subtitle="Sent you a friend request"
            badge="Request"
            duration={4500}
            icon={<UserPlus size={18} color="#fff" />}
          />
        ),
        { duration: 4500, position: "top-right" }
      );
    };

    // 4. Friend Request Accepted
    const handleFriendRequestAccepted = (data) => {
      const friendId = data?.friend?._id;

      addNotification({
        groupKey: `friend:${friendId || Date.now()}`,
        type: "friend",
        title: data?.friend?.fullName || "Friend Request Accepted",
        subtitle: "Accepted your friend request",
        avatar: data?.friend?.profilePic,
        badge: "Friend",
        payload: data?.friend,
      });

      if (notifMuted) return;

      playNotificationSound();

      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            theme={currentTheme}
            avatar={data?.friend?.profilePic}
            title={data?.friend?.fullName || "Friend Request Accepted"}
            subtitle="Accepted your friend request"
            badge="Friend"
            duration={4500}
            icon={<UserPlus size={18} color="#fff" />}
            onClick={() => {
              if (data?.friend) {
                if (friendId) removeByGroupKey(`friend:${friendId}`);
                clearSelectedCommunity();
                closeMainView();
                setSelectedUser(data.friend);
              }
            }}
          />
        ),
        { duration: 4500, position: "top-right" }
      );
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("community:newMessage", handleCommunityMessage);
    socket.on("newFriendRequest", handleNewFriendRequest);
    socket.on("friendRequestAccepted", handleFriendRequestAccepted);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("community:newMessage", handleCommunityMessage);
      socket.off("newFriendRequest", handleNewFriendRequest);
      socket.off("friendRequestAccepted", handleFriendRequestAccepted);
    };
  }, [
    socket,
    authUser,
    selectedUser,
    selectedCommunity,
    users,
    myCommunities,
    currentTheme,
    notifMuted,
    addNotification,
    removeByGroupKey,
    selectCommunity,
    clearSelectedCommunity,
    closeMainView,
    setSelectedUser,
  ]);

  return null;
};

export default InAppNotificationListener;