import { useContext, useEffect } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { MessageSquare, Users, UserPlus, X } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { ChatContext } from "../../context/ChatContext";
import { CommunityContext } from "../../context/CommunityContext";
import { decryptIncomingMessage } from "../lib/encryptionService";
import { playNotificationSound } from "../lib/notificationSound";

const NotificationCard = ({ t, avatar, title, subtitle, badge, icon, onClick }) => (
  <motion.div
    initial={{ opacity: 0, y: -18, scale: 0.94 }}
    animate={{ opacity: t.visible ? 1 : 0, y: t.visible ? 0 : -14, scale: t.visible ? 1 : 0.94 }}
    transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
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
      maxWidth: 340,
      padding: "12px 14px",
      borderRadius: 16,
      background: "rgba(15, 12, 32, 0.85)",
      backdropFilter: "blur(28px)",
      WebkitBackdropFilter: "blur(28px)",
      border: "1px solid var(--border-color)",
      boxShadow: "0 16px 36px rgba(0, 0, 0, 0.45), 0 0 24px -8px var(--glow)",
      color: "#fff",
      fontFamily: "Outfit, sans-serif",
      cursor: onClick ? "pointer" : "default",
      overflow: "hidden",
      pointerEvents: "auto",
    }}
  >
    {/* Left accent bar */}
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 3,
        background: "linear-gradient(180deg, var(--accent), var(--accent2))",
      }}
    />

    {/* Avatar or Fallback Icon */}
    {avatar ? (
      <img
        src={avatar}
        alt={title}
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          objectFit: "cover",
          border: "1px solid var(--border-color)",
          flexShrink: 0,
        }}
      />
    ) : (
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          background: "linear-gradient(135deg, var(--accent), var(--accent2))",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 6px 16px -4px var(--glow)",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
    )}

    {/* Text */}
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span
          style={{
            fontSize: 13.5,
            fontWeight: 600,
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
              fontSize: 10,
              fontWeight: 600,
              padding: "1px 6px",
              borderRadius: 999,
              background: "var(--glass)",
              border: "1px solid var(--border-color)",
              color: "var(--accent2)",
              flexShrink: 0,
            }}
          >
            {badge}
          </span>
        )}
      </div>

      <p
        style={{
          margin: "2px 0 0",
          fontSize: 12.5,
          color: "rgba(255,255,255,0.68)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {subtitle}
      </p>
    </div>

    {/* Dismiss button */}
    <button
      onClick={(e) => {
        e.stopPropagation();
        toast.dismiss(t.id);
      }}
      aria-label="Dismiss notification"
      style={{
        background: "none",
        border: "none",
        color: "rgba(255,255,255,0.45)",
        cursor: "pointer",
        padding: 4,
        display: "flex",
        alignItems: "center",
        flexShrink: 0,
      }}
    >
      <X size={14} />
    </button>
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

  useEffect(() => {
    if (!socket || !authUser) return;

    const isMuted = () =>
      localStorage.getItem("zingleee_notif_muted") === "true";

    // 1. Direct Messages (with E2EE decryption for preview)
    const handleNewMessage = async (newMessage) => {
      if (isMuted()) return;

      const senderId = String(newMessage.senderId?._id || newMessage.senderId);
      if (senderId === String(authUser._id)) return;

      // Suppress if already viewing this exact DM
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

      playNotificationSound();

      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            avatar={sender?.profilePic}
            title={sender?.fullName || "New Message"}
            subtitle={preview}
            badge="DM"
            icon={<MessageSquare size={18} color="#fff" />}
            onClick={() => {
              if (sender && typeof sender === "object") {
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
      if (isMuted()) return;

      const senderId = String(message.senderId?._id || message.senderId);
      if (senderId === String(authUser._id)) return;

      const commId = String(message.communityId?._id || message.communityId);

      // Suppress if already viewing this exact community
      if (String(selectedCommunity?._id) === commId) return;

      const community = myCommunities.find((c) => String(c._id) === commId);
      const senderName = message.senderId?.fullName || "Someone";
      const preview = message.content
        ? `${senderName}: ${message.content}`
        : `${senderName} sent a media message`;

      playNotificationSound();

      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            avatar={community?.icon || community?.avatar}
            title={community?.name || "Community"}
            subtitle={preview}
            badge="Community"
            icon={<Users size={18} color="#fff" />}
            onClick={() => {
              if (community) {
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
      if (isMuted()) return;
      playNotificationSound();

      const sender = request?.sender;
      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            avatar={sender?.profilePic}
            title={sender?.fullName || "New Friend Request"}
            subtitle="Sent you a friend request"
            badge="Request"
            icon={<UserPlus size={18} color="#fff" />}
          />
        ),
        { duration: 4500, position: "top-right" }
      );
    };

    // 4. Friend Request Accepted
    const handleFriendRequestAccepted = (data) => {
      if (isMuted()) return;
      playNotificationSound();

      toast.custom(
        (t) => (
          <NotificationCard
            t={t}
            avatar={data?.friend?.profilePic}
            title={data?.friend?.fullName || "Friend Request Accepted"}
            subtitle="Accepted your friend request"
            badge="Friend"
            icon={<UserPlus size={18} color="#fff" />}
            onClick={() => {
              if (data?.friend) {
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
    selectCommunity,
    clearSelectedCommunity,
    closeMainView,
    setSelectedUser,
  ]);

  return null;
};

export default InAppNotificationListener;