import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { AuthContext } from "./AuthContext";
import { ChatContext } from "./ChatContext";

export const CommunityContext = createContext();

export const CommunityProvider = ({ children }) => {
  const { axios, socket, authUser } = useContext(AuthContext);
  const { setSelectedUser } = useContext(ChatContext);

  const [myCommunities, setMyCommunities] = useState([]);
  const [discoverList, setDiscoverList] = useState([]);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [myMembership, setMyMembership] = useState(null);
  const [communityMessages, setCommunityMessages] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [myRequestMap, setMyRequestMap] = useState({});
  const [members, setMembers] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [mainView, setMainView] = useState("chat"); // "chat" | "create" | "preview"
  const [previewCommunity, setPreviewCommunity] = useState(null);

  const activeRoomRef = useRef(null);

  const getMyCommunities = useCallback(async () => {
    if (!authUser) return;
    try {
      setLoadingList(true);
      const { data } = await axios.get("/api/community/my");
      if (data.success) setMyCommunities(data.communities || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load communities");
    } finally {
      setLoadingList(false);
    }
  }, [axios, authUser]);

  const discoverCommunities = useCallback(
    async ({ search = "", category = "All", sort = "active", page = 1 } = {}) => {
      try {
        const { data } = await axios.get("/api/community/discover", {
          params: { search, category, sort, page, limit: 20 },
        });
        if (data.success) setDiscoverList(data.communities || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to discover communities");
      }
    },
    [axios]
  );

  const getCommunityMessages = useCallback(
    async (communityId, { before = null, append = false } = {}) => {
      if (!communityId) return;
      try {
        setLoadingMessages(true);
        const { data } = await axios.get(`/api/community/${communityId}/messages`, {
          params: { limit: 30, ...(before ? { before } : {}) },
        });
        if (data.success) {
          setCommunityMessages((prev) => (append ? [...data.messages, ...prev] : data.messages || []));
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load messages");
      } finally {
        setLoadingMessages(false);
      }
    },
    [axios]
  );

  const fetchMembershipAndMeta = useCallback(
    async (communityId) => {
      if (!communityId) return;
      try {
        const [memRes, reqRes] = await Promise.all([
          axios.get(`/api/community/${communityId}/membership`),
          axios.get(`/api/community/${communityId}/request`),
        ]);
        if (memRes.data.success) setMyMembership(memRes.data.member || null);
        if (reqRes.data.success) {
          setMyRequestMap((prev) => ({ ...prev, [communityId]: reqRes.data.request || null }));
        }
      } catch {
        setMyMembership(null);
      }
    },
    [axios]
  );

  const selectCommunity = useCallback(
    async (community) => {
      setSelectedUser(null);
      setSelectedCommunity(community);
      setCommunityMessages([]);
      setPendingRequests([]);
      setMembers([]);
      setPreviewCommunity(null);

      if (!community?._id) return;

      await fetchMembershipAndMeta(community._id);
      await getCommunityMessages(community._id);
    },
    [fetchMembershipAndMeta, getCommunityMessages, setSelectedUser]
  );

  const clearSelectedCommunity = useCallback(() => {
    activeRoomRef.current = null;
    setSelectedCommunity(null);
    setMyMembership(null);
    setCommunityMessages([]);
    setPendingRequests([]);
  }, []);

  const createCommunity = async (payload) => {
    const { data } = await axios.post("/api/community", payload);
    if (data.success) {
      toast.success("Community created");
      await getMyCommunities();
      await selectCommunity(data.community);
      setPreviewCommunity(null);
      setMainView("chat");
      return data.community;
    }
    throw new Error(data.message || "Failed to create community");
  };

  const requestToJoin = async (communityId, message = "") => {
    const { data } = await axios.post(`/api/community/${communityId}/request`, { message });
    if (data.success) {
      toast.success(data.message);
      await Promise.all([getMyCommunities(), discoverCommunities(), fetchMembershipAndMeta(communityId)]);
      return data;
    }
    throw new Error(data.message);
  };

  const cancelJoinRequest = async (communityId) => {
    const { data } = await axios.delete(`/api/community/${communityId}/request`);
    if (data.success) {
      toast.success("Request cancelled");
      setMyRequestMap((prev) => ({ ...prev, [communityId]: null }));
    }
  };

  const loadPendingRequests = async (communityId) => {
    try {
      const { data } = await axios.get(`/api/community/${communityId}/requests`);
      if (data.success) setPendingRequests(data.requests || []);
    } catch {
      setPendingRequests([]);
    }
  };

  const reviewJoinRequest = async (requestId, action, communityId) => {
    const { data } = await axios.patch(`/api/community/request/${requestId}/${action}`);
    if (data.success) {
      toast.success(data.message);
      setPendingRequests((prev) => prev.filter((r) => r._id !== requestId));
      if (communityId) {
        await fetchMembers(communityId);
      }
    }
  };

  const fetchMembers = async (communityId) => {
    try {
      const { data } = await axios.get(`/api/community/${communityId}/members`);
      if (data.success) setMembers(data.members || []);
    } catch {
      setMembers([]);
    }
  };

  const sendCommunityMessage = async (communityId, payload) => {
    const { data } = await axios.post(`/api/community/${communityId}/messages`, payload);
    if (data.success) {
      setCommunityMessages((prev) =>
        prev.some((m) => m._id === data.message._id) ? prev : [...prev, data.message]
      );
      return data.message;
    }
    throw new Error(data.message);
  };

  const deleteCommunityMessage = async (communityId, messageId) => {
    const { data } = await axios.delete(`/api/community/${communityId}/messages/${messageId}`);
    if (data.success) {
      setCommunityMessages((prev) =>
        prev.map((m) =>
          m._id === messageId
            ? { ...m, isDeleted: true, content: "", mediaUrl: "", deletedByRole: data.deletedMessage?.deletedByRole || "self" }
            : m
        )
      );
    }
  };

  const updateCommunitySettings = async (communityId, updates) => {
    const { data } = await axios.patch(`/api/community/${communityId}`, updates);
    if (data.success) {
      toast.success("Community updated");
      setSelectedCommunity(data.community);
      await getMyCommunities();
      return data.community;
    }
  };

  const leaveCommunity = async (communityId) => {
    const { data } = await axios.delete(`/api/community/${communityId}/leave`);
    if (data.success) {
      toast.success("Left community");
      socket?.emit("community:leave", { communityId });
      await getMyCommunities();
      if (selectedCommunity?._id === communityId) clearSelectedCommunity();
    }
  };

  const openCreateView = useCallback(() => {
    setSelectedUser(null);
    setSelectedCommunity(null);
    setPreviewCommunity(null);
    setMainView("create");
  }, [setSelectedUser]);

  const openCommunityPreview = useCallback(
    async (community) => {
      setSelectedUser(null);
      setSelectedCommunity(null);
      setPreviewCommunity(community);
      setMainView("preview");

      if (community?._id) {
        await fetchMembershipAndMeta(community._id);
      }
    },
    [fetchMembershipAndMeta, setSelectedUser]
  );

  const closeMainView = useCallback(() => {
    setMainView("chat");
    setPreviewCommunity(null);
  }, []);

  const deleteCommunity = async (communityId) => {
    const { data } = await axios.delete(`/api/community/${communityId}`);
    if (data.success) {
      toast.success("Community deleted");
      socket?.emit("community:leave", { communityId });
      setMyCommunities((prev) => prev.filter((c) => c._id !== communityId));
      setDiscoverList((prev) => prev.filter((c) => c._id !== communityId));
      if (selectedCommunity?._id === communityId) {
        clearSelectedCommunity();
      }
      if (previewCommunity?._id === communityId) {
        closeMainView();
      }
    }
  };

  // Ensure active community room is joined without detaching from other communities
  useEffect(() => {
    if (!socket) return;
    const communityId = selectedCommunity?._id;

    if (
      communityId &&
      myMembership &&
      ["active", "muted"].includes(myMembership.status) &&
      activeRoomRef.current !== communityId
    ) {
      socket.emit("community:join", { communityId });
      activeRoomRef.current = communityId;
    }
  }, [socket, selectedCommunity?._id, myMembership]);

  // Sync newly approved/added communities and subscribe immediately
  useEffect(() => {
    if (!socket) return;

    const onCommunityAdded = ({ community }) => {
      if (!community?._id) return;

      setMyCommunities((prev) =>
        prev.some((c) => String(c._id) === String(community._id))
          ? prev
          : [community, ...prev]
      );

      socket.emit("community:join", { communityId: community._id });
    };

    socket.on("community:added", onCommunityAdded);
    return () => socket.off("community:added", onCommunityAdded);
  }, [socket]);

  // Listen for real-time community messages & deletions
  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (msg) => {
      const msgCommId = msg.communityId?._id || msg.communityId;
      if (String(msgCommId) !== String(selectedCommunity?._id)) return;
      setCommunityMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
    };

    const onMessageDeleted = (deleted) => {
      const delCommId = deleted.communityId?._id || deleted.communityId;
      if (String(delCommId) !== String(selectedCommunity?._id)) return;
      setCommunityMessages((prev) =>
        prev.map((m) =>
          m._id === deleted._id
            ? { ...m, isDeleted: true, content: "", mediaUrl: "", deletedByRole: deleted.deletedByRole }
            : m
        )
      );
    };

    socket.on("community:newMessage", onNewMessage);
    socket.on("community:messageDeleted", onMessageDeleted);

    return () => {
      socket.off("community:newMessage", onNewMessage);
      socket.off("community:messageDeleted", onMessageDeleted);
    };
  }, [socket, selectedCommunity?._id]);

  return (
    <CommunityContext.Provider
      value={{
        myCommunities,
        discoverList,
        selectedCommunity,
        myMembership,
        communityMessages,
        pendingRequests,
        myRequestMap,
        members,
        loadingList,
        loadingMessages,
        mainView,
        previewCommunity,
        getMyCommunities,
        discoverCommunities,
        selectCommunity,
        clearSelectedCommunity,
        createCommunity,
        requestToJoin,
        cancelJoinRequest,
        loadPendingRequests,
        reviewJoinRequest,
        fetchMembers,
        sendCommunityMessage,
        deleteCommunityMessage,
        getCommunityMessages,
        updateCommunitySettings,
        leaveCommunity,
        openCreateView,
        openCommunityPreview,
        closeMainView,
        deleteCommunity,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
};

export const useCommunity = () => useContext(CommunityContext);