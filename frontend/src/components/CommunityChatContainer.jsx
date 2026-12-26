import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  Clock,
  Shield,
  Trash2,
  Users,
  Settings,
  Send,
  Lock,
  LogOut,
  Info,
} from "lucide-react";
import toast from "react-hot-toast";
import { useCommunity } from "../../context/CommunityContext";
import { formatMsgTime } from "../lib/utils";
import RainFireflyAnim from "./ChatElements/RainFireflyAnim";

const CommunityChatContainer = () => {
  const {
    selectedCommunity,
    clearSelectedCommunity,
    myMembership,
    communityMessages,
    loadingMessages,
    getCommunityMessages,
    sendCommunityMessage,
    deleteCommunityMessage,
    pendingRequests,
    loadPendingRequests,
    reviewJoinRequest,
    members,
    fetchMembers,
    updateCommunitySettings,
    deleteCommunity,
    leaveCommunity,
  } = useCommunity();

  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [drawerTab, setDrawerTab] = useState(null); // null | "info" | "requests" | "members" | "settings"
  const [settingsForm, setSettingsForm] = useState({
    description: "",
    visibility: "approval",
    messageTTL: "1h",
    isAnonymous: true,
  });
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");
 const [deleting, setDeleting] = useState(false);


  const bottomRef = useRef(null);

  useEffect(() => {
    if (!selectedCommunity) return;
    setSettingsForm({
      description: selectedCommunity.description || "",
      visibility: selectedCommunity.visibility || "approval",
      messageTTL: selectedCommunity.messageTTL || "1h",
      isAnonymous: Boolean(selectedCommunity.isAnonymous),
    });
    setDeleteConfirmInput("");
    setDrawerTab(null);
  }, [selectedCommunity]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [communityMessages]);

  if (!selectedCommunity) return null;

  const requiredName = (selectedCommunity.name || "").trim();
  const isDeleteConfirmed =
    requiredName.length > 0 && deleteConfirmInput.trim() === requiredName;


  const role = myMembership?.role || "member";
  const canModerate = ["owner", "admin", "moderator"].includes(role);
  const canManageRequests = ["owner", "admin"].includes(role);
  const isOwner = role === "owner";
  const isMuted = myMembership?.status === "muted";

  const openDrawer = async (tab) => {
    setDrawerTab(tab);
    if (tab === "requests" && canManageRequests) {
      await loadPendingRequests(selectedCommunity._id);
    }
    if (tab === "members") {
      await fetchMembers(selectedCommunity._id);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || isMuted) return;
    try {
      await sendCommunityMessage(selectedCommunity._id, {
        content: text.trim(),
        messageType: "text",
        replyTo: replyTo?._id || null,
      });
      setText("");
      setReplyTo(null);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await updateCommunitySettings(selectedCommunity._id, settingsForm);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleDeleteCommunity = async () => {
    if (!isDeleteConfirmed || deleting) return;
    try {
      setDeleting(true);
      await deleteCommunity(selectedCommunity._id);
      setDrawerTab(null);
      setDeleteConfirmInput("");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to delete community");
    } finally {
      setDeleting(false);
    }
  };

  return (
<div
  style={{
    display: "flex",
    flexDirection: "column",
    height: "100%",
    position: "relative",
    minWidth: 0,
    overflow: "hidden",
  }}
>
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      zIndex: 0,
      overflow: "hidden",
    }}
  >
    <RainFireflyAnim />
  </div>

  {/* Clean Navbar: title + drawer toggles only */}
  <div
    style={{
      position: "relative",
      zIndex: 1,
      padding: "14px 18px",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      background: "rgba(0,0,0,0.18)",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
      <button type="button" onClick={clearSelectedCommunity} style={iconBtn} title="Back">
        <ChevronLeft size={16} />
      </button>
      <div style={{ minWidth: 0 }}>
        <strong
          style={{
            display: "block",
            fontSize: 15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {selectedCommunity.name}
        </strong>
        <span style={{ fontSize: 11, opacity: 0.65 }}>
          {selectedCommunity.memberCount ?? 0} members
        </span>
      </div>
    </div>

    <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
      <button type="button" onClick={() => openDrawer("info")} style={iconBtn} title="Room Info">
        <Info size={15} />
      </button>
      {canManageRequests && (
        <button type="button" onClick={() => openDrawer("requests")} style={pillBtn}>
          Requests
        </button>
      )}
      <button type="button" onClick={() => openDrawer("members")} style={iconBtn} title="Members">
        <Users size={15} />
      </button>
      {isOwner && (
        <button type="button" onClick={() => openDrawer("settings")} style={iconBtn} title="Settings">
          <Settings size={15} />
        </button>
      )}
    </div>
  </div>

  {/* Messages */}
  <div
    style={{
      position: "relative",
      zIndex: 1,
      flex: 1,
      overflowY: "auto",
      padding: 16,
      display: "flex",
      flexDirection: "column",
      gap: 10,
    }}
  >
    {communityMessages.length >= 30 && (
      <button
        type="button"
        onClick={() =>
          getCommunityMessages(selectedCommunity._id, {
            before: communityMessages[0]?._id,
            append: true,
          })
        }
        disabled={loadingMessages}
        style={{ alignSelf: "center", ...pillBtn }}
      >
        {loadingMessages ? "Loading..." : "Load older messages"}
      </button>
    )}

    {communityMessages.map((msg) => {
      const isMine = msg.sender?.alias === myMembership?.alias;
      return (
        <div
          key={msg._id}
          style={{
            alignSelf: isMine ? "flex-end" : "flex-start",
            maxWidth: "78%",
            padding: "10px 13px",
            borderRadius: 14,
            background: isMine ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent2)" }}>
              {msg.sender?.alias || "Anonymous"}
            </span>
            <span style={{ fontSize: 10, opacity: 0.55 }}>{formatMsgTime(msg.createdAt)}</span>
          </div>

          {msg.replyTo && (
            <div style={{ fontSize: 11, opacity: 0.7, borderLeft: "2px solid var(--accent)", paddingLeft: 6, marginBottom: 6 }}>
              Replying to {msg.replyTo.senderAlias}: {msg.replyTo.isDeleted ? "Deleted message" : msg.replyTo.content}
            </div>
          )}

          {msg.isDeleted ? (
            <p style={{ margin: 0, fontSize: 12, fontStyle: "italic", opacity: 0.55 }}>
              Message removed ({msg.deletedByRole || "deleted"})
            </p>
          ) : (
            <p style={{ margin: 0, fontSize: 13, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{msg.content}</p>
          )}

          {!msg.isDeleted && (
            <div style={{ display: "flex", gap: 10, marginTop: 6, fontSize: 11, opacity: 0.65 }}>
              <button type="button" onClick={() => setReplyTo(msg)} style={linkBtn}>
                Reply
              </button>
              {(isMine || canModerate) && (
                <button
                  type="button"
                  onClick={() => deleteCommunityMessage(selectedCommunity._id, msg._id)}
                  style={{ ...linkBtn, color: "#fda4af" }}
                >
                  <Trash2 size={11} /> Delete
                </button>
              )}
            </div>
          )}
        </div>
      );
    })}
    <div ref={bottomRef} />
  </div>

  {/* Reply banner */}
  {replyTo && (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        padding: "6px 16px",
        background: "rgba(255,255,255,0.05)",
        display: "flex",
        justifyContent: "space-between",
        fontSize: 12,
      }}
    >
      <span>Replying to <strong>{replyTo.senderAlias}</strong></span>
      <button type="button" onClick={() => setReplyTo(null)} style={linkBtn}>Cancel</button>
    </div>
  )}

  {/* Composer */}
  {isMuted ? (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        padding: 14,
        borderTop: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 13,
        opacity: 0.75,
      }}
    >
      <Lock size={15} /> You are muted in this community.
    </div>
  ) : (
    <form
      onSubmit={handleSend}
      style={{
        position: "relative",
        zIndex: 1,
        padding: 12,
        borderTop: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        gap: 8,
      }}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Post as ${myMembership?.alias || "member"}...`}
        style={{
          flex: 1,
          padding: "10px 14px",
          borderRadius: 12,
          border: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(0,0,0,0.25)",
          color: "white",
          outline: "none",
        }}
      />
      <button
        type="submit"
        style={{
          padding: "0 16px",
          borderRadius: 12,
          border: "none",
          background: "var(--accent)",
          color: "white",
          display: "flex",
          alignItems: "center",
          gap: 6,
          cursor: "pointer",
        }}
      >
        <Send size={15} />
      </button>
    </form>
  )}

      {/* Right Sidebar Drawer */}
      <AnimatePresence>
        {drawerTab && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "min(360px, 90%)",
              height: "100%",
              background: "rgba(15,15,24,0.97)",
              borderLeft: "1px solid rgba(255,255,255,0.1)",
              padding: 16,
              zIndex: 30,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ textTransform: "capitalize" }}>
                {drawerTab === "info" ? "Community Info" : drawerTab}
              </strong>
              <button onClick={() => setDrawerTab(null)} style={iconBtn}>✕</button>
            </div>

            {drawerTab === "info" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={infoCard}>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>Your Identity</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>
                    {myMembership?.alias || "Member"} • <span style={{ textTransform: "capitalize" }}>{role}</span>
                  </div>
                </div>

                <div style={infoCard}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600 }}>
                    <Shield size={14} /> Anonymous Mode
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>
                    {selectedCommunity.isAnonymous ? "Enabled (real profiles hidden)" : "Disabled (public profiles)"}
                  </div>
                </div>

                <div style={infoCard}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600 }}>
                    <Clock size={14} /> Message Auto-Delete (TTL)
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>
                    {selectedCommunity.messageTTL === "off"
                      ? "Off (messages stay until deleted)"
                      : `Auto-deletes after ${selectedCommunity.messageTTL}`}
                  </div>
                </div>

                <div style={infoCard}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Visibility & Category</div>
                  <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4, textTransform: "capitalize" }}>
                    {selectedCommunity.visibility} • {selectedCommunity.category || "Other"}
                  </div>
                </div>

                {selectedCommunity.description && (
                  <p style={{ margin: 0, fontSize: 12, opacity: 0.75, lineHeight: 1.5 }}>
                    {selectedCommunity.description}
                  </p>
                )}

                {!isOwner && (
                  <button
                    onClick={() => leaveCommunity(selectedCommunity._id)}
                    style={{ ...pillBtn, justifyContent: "center", color: "#fda4af", marginTop: 4 }}
                  >
                    <LogOut size={13} /> Leave Community
                  </button>
                )}
              </div>
            )}

            {drawerTab === "requests" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {pendingRequests.length === 0 ? (
                  <p style={{ fontSize: 12, opacity: 0.6 }}>No pending requests.</p>
                ) : (
                  pendingRequests.map((req) => (
                    <div key={req._id} style={{ padding: 10, borderRadius: 10, background: "rgba(255,255,255,0.04)" }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        {req.applicant?.label || req.userId?.username || "Applicant"}
                      </div>
                      {req.message && <p style={{ fontSize: 11, opacity: 0.75, margin: "4px 0 8px" }}>{req.message}</p>}
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => reviewJoinRequest(req._id, "approve", selectedCommunity._id)} style={pillBtn}>
                          Approve
                        </button>
                        <button onClick={() => reviewJoinRequest(req._id, "reject", selectedCommunity._id)} style={pillBtn}>
                          Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {drawerTab === "members" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {members.map((m) => (
                  <div
                    key={m._id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 10px",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.04)",
                      fontSize: 12,
                    }}
                  >
                    <span>{m.alias || m.user?.username}</span>
                    <span style={pill}>{m.role}</span>
                  </div>
                ))}
                {!isOwner && (
                  <button
                    onClick={() => leaveCommunity(selectedCommunity._id)}
                    style={{ ...pillBtn, marginTop: 12, justifyContent: "center", color: "#fda4af" }}
                  >
                    <LogOut size={13} /> Leave Community
                  </button>
                )}
              </div>
            )}

{drawerTab === "settings" && isOwner && (
  <>
    <form onSubmit={handleSaveSettings} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <textarea
        rows={3}
        value={settingsForm.description}
        onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
        style={drawerInput}
      />
      <select
        value={settingsForm.visibility}
        onChange={(e) => setSettingsForm({ ...settingsForm, visibility: e.target.value })}
        style={drawerInput}
      >
        <option value="approval">approval</option>
        <option value="public">public</option>
        <option value="private">private</option>
      </select>
      <select
        value={settingsForm.messageTTL}
        onChange={(e) => setSettingsForm({ ...settingsForm, messageTTL: e.target.value })}
        style={drawerInput}
      >
        {["off", "30m", "1h", "6h", "24h", "7d"].map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
      <label style={{ display: "flex", gap: 6, fontSize: 12 }}>
        <input
          type="checkbox"
          checked={settingsForm.isAnonymous}
          onChange={(e) => setSettingsForm({ ...settingsForm, isAnonymous: e.target.checked })}
        />
        Anonymous mode
      </label>
      <button type="submit" style={{ ...pillBtn, background: "var(--accent)", justifyContent: "center" }}>
        Save Settings
      </button>
    </form>

    <div
  style={{
    marginTop: 14,
    paddingTop: 14,
    borderTop: "1px solid rgba(255,255,255,0.1)",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  }}
>
  <span style={{ fontSize: 11, fontWeight: 600, color: "#fda4af" }}>Danger Zone</span>
  <p style={{ margin: 0, fontSize: 11, opacity: 0.78, lineHeight: 1.4 }}>
    This permanently deletes the room, members, join requests, and messages. Type{" "}
    <strong style={{ color: "white" }}>{selectedCommunity.name}</strong> to confirm.
  </p>
  <input
    type="text"
    value={deleteConfirmInput}
    onChange={(e) => setDeleteConfirmInput(e.target.value)}
    placeholder={selectedCommunity.name}
    aria-label="Confirm community name to delete"
    style={{
      ...drawerInput,
      borderColor: isDeleteConfirmed
        ? "rgba(244,63,94,0.65)"
        : "rgba(255,255,255,0.12)",
    }}
  />
  <button
    type="button"
    disabled={!isDeleteConfirmed || deleting}
    onClick={handleDeleteCommunity}
    style={{
      ...pillBtn,
      justifyContent: "center",
      background: isDeleteConfirmed ? "rgba(244,63,94,0.28)" : "rgba(255,255,255,0.04)",
      borderColor: isDeleteConfirmed ? "rgba(244,63,94,0.55)" : "rgba(255,255,255,0.1)",
      color: isDeleteConfirmed ? "#fda4af" : "rgba(255,255,255,0.35)",
      cursor: isDeleteConfirmed && !deleting ? "pointer" : "not-allowed",
    }}
  >
    <Trash2 size={13} />
    {deleting ? "Deleting..." : "Delete Community"}
  </button>
</div>
  </>
)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const iconBtn = {
  width: 34,
  height: 34,
  borderRadius: "50%",
  border: "1px solid rgba(255,255,255,0.1)",
  background: "rgba(255,255,255,0.06)",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};

const infoCard = {
  padding: 12,
  borderRadius: 12,
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
};

const pill = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  fontSize: 10,
  padding: "2px 7px",
  borderRadius: 999,
  background: "rgba(255,255,255,0.08)",
};

const pillBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  padding: "6px 10px",
  borderRadius: 9,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.08)",
  color: "white",
  fontSize: 11,
  cursor: "pointer",
};

const linkBtn = {
  background: "none",
  border: "none",
  color: "inherit",
  padding: 0,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
};

const drawerInput = {
  padding: 8,
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(0,0,0,0.3)",
  color: "white",
  fontSize: 12,
};

export default CommunityChatContainer;