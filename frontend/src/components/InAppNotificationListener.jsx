import { useContext, useEffect } from "react";
import { MessageSquare, Users, UserPlus } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { ChatContext } from "../../context/ChatContext";
import { CommunityContext } from "../../context/CommunityContext";
import { useNotifications } from "../../context/NotificationContext";
import { decryptIncomingMessage } from "../lib/encryptionService";
import { playNotificationSound } from "../lib/notificationSound";
import { resolveUserAvatar } from "../lib/avatars";
import { showAlertCard } from "../lib/glassToast";
import assets from "../assets/assets";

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
      removeByGroupKey(`comm-added:${selectedCommunity._id}`);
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

      const rawSender =
        users.find((u) => String(u._id) === senderId) || newMessage.senderId;
      const sender = typeof rawSender === "object" ? rawSender : null;
      const senderAvatar = resolveUserAvatar(sender, assets.avatar_icon);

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
        ? "Sent an image"
        : newMessage.audio
        ? "Sent a voice message"
        : "Sent a new message";

      addNotification({
        groupKey: `dm:${senderId}`,
        type: "dm",
        title: sender?.fullName || "New Message",
        subtitle: preview,
        avatar: senderAvatar,
        badge: "DM",
        payload: sender || { _id: senderId },
      });

      if (notifMuted) return;

      playNotificationSound();

      showAlertCard({
        avatar: senderAvatar,
        title: sender?.fullName || "New Message",
        subtitle: preview,
        badge: "DM",
        duration: 4000,
        icon: <MessageSquare size={17} />,
        onClick: () => {
          if (sender) {
            removeByGroupKey(`dm:${senderId}`);
            clearSelectedCommunity();
            closeMainView();
            setSelectedUser(sender);
          }
        },
      });
    };

    // 2. Community Messages
    const handleCommunityMessage = (message) => {
      const senderId = String(message.senderId?._id || message.senderId);
      if (senderId === String(authUser._id)) return;

      const commId = String(message.communityId?._id || message.communityId);
      if (String(selectedCommunity?._id) === commId) return;

      const embeddedComm =
        typeof message.communityId === "object" ? message.communityId : null;
      const community =
        myCommunities.find((c) => String(c._id) === commId) ||
        embeddedComm || { _id: commId, name: "Community" };

      const senderName = message.senderId?.fullName || "Someone";
      const preview = message.content
        ? `${senderName}: ${message.content}`
        : `${senderName} sent a media message`;
      const commAvatar = community?.icon || community?.avatar || null;

      addNotification({
        groupKey: `comm:${commId}`,
        type: "community",
        title: community?.name || "Community",
        subtitle: preview,
        avatar: commAvatar,
        badge: "Community",
        payload: community,
      });

      if (notifMuted) return;

      playNotificationSound();

      showAlertCard({
        avatar: commAvatar,
        title: community?.name || "Community",
        subtitle: preview,
        badge: "Community",
        duration: 4000,
        icon: <Users size={17} />,
        onClick: () => {
          removeByGroupKey(`comm:${commId}`);
          closeMainView();
          selectCommunity(community);
        },
      });
    };

    // 2b. Added / Approved into a Community
    const handleCommunityAdded = (data) => {
      const community = data?.community;
      const commId = community?._id;
      if (!commId) return;

      const commAvatar = community?.icon || community?.avatar || null;
      const subtitle = data?.addedBy?.fullName
        ? `${data.addedBy.fullName} approved your request`
        : "You were added to this community";

      addNotification({
        groupKey: `comm-added:${commId}`,
        type: "community",
        title: community?.name || "Community",
        subtitle,
        avatar: commAvatar,
        badge: "Joined",
        payload: community,
      });

      if (notifMuted) return;

      playNotificationSound();

      showAlertCard({
        avatar: commAvatar,
        title: community?.name || "Community",
        subtitle,
        badge: "Joined",
        duration: 4500,
        icon: <Users size={17} />,
        onClick: () => {
          removeByGroupKey(`comm-added:${commId}`);
          closeMainView();
          selectCommunity(community);
        },
      });
    };

    // 3. Incoming Friend Request
    const handleNewFriendRequest = (request) => {
      const sender = request?.sender;
      const senderAvatar = resolveUserAvatar(sender, assets.avatar_icon);

      addNotification({
        groupKey: `req:${sender?._id || request?._id || Date.now()}`,
        type: "request",
        title: sender?.fullName || "New Friend Request",
        subtitle: "Sent you a friend request",
        avatar: senderAvatar,
        badge: "Request",
        payload: request,
      });

      if (notifMuted) return;

      playNotificationSound();

      showAlertCard({
        avatar: senderAvatar,
        title: sender?.fullName || "New Friend Request",
        subtitle: "Sent you a friend request",
        badge: "Request",
        duration: 4500,
        icon: <UserPlus size={17} />,
      });
    };

    // 4. Friend Request Accepted
    const handleFriendRequestAccepted = (data) => {
      const friend = data?.friend;
      const friendId = friend?._id;
      const friendAvatar = resolveUserAvatar(friend, assets.avatar_icon);

      addNotification({
        groupKey: `friend:${friendId || Date.now()}`,
        type: "friend",
        title: friend?.fullName || "Friend Request Accepted",
        subtitle: "Accepted your friend request",
        avatar: friendAvatar,
        badge: "Friend",
        payload: friend,
      });

      if (notifMuted) return;

      playNotificationSound();

      showAlertCard({
        avatar: friendAvatar,
        title: friend?.fullName || "Friend Request Accepted",
        subtitle: "Accepted your friend request",
        badge: "Friend",
        duration: 4500,
        icon: <UserPlus size={17} />,
        onClick: () => {
          if (friend) {
            if (friendId) removeByGroupKey(`friend:${friendId}`);
            clearSelectedCommunity();
            closeMainView();
            setSelectedUser(friend);
          }
        },
      });
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("community:newMessage", handleCommunityMessage);
    socket.on("community:added", handleCommunityAdded);
    socket.on("newFriendRequest", handleNewFriendRequest);
    socket.on("friendRequestAccepted", handleFriendRequestAccepted);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("community:newMessage", handleCommunityMessage);
      socket.off("community:added", handleCommunityAdded);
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