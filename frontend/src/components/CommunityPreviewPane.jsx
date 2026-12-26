import React, { useState } from "react";
import { ChevronLeft, Users, Activity, Clock, Shield, Lock, Globe, Send } from "lucide-react";
import toast from "react-hot-toast";
import { useCommunity } from "../../context/CommunityContext";

const CommunityPreviewPane = () => {
  const {
    previewCommunity,
    myCommunities,
    myRequestMap,
    closeMainView,
    selectCommunity,
    requestToJoin,
    cancelJoinRequest,
  } = useCommunity();

  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  if (!previewCommunity) return null;

  const isMember = myCommunities.some((c) => c._id === previewCommunity._id);
  const pendingReq = myRequestMap[previewCommunity._id];
  const isPending = pendingReq?.status === "pending";

  const handleRequest = async () => {
    try {
      setBusy(true);
      const res = await requestToJoin(previewCommunity._id, note);
      setNote("");
      if (res?.joined) {
        await selectCommunity(previewCommunity);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to submit request");
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    try {
      setBusy(true);
      await cancelJoinRequest(previewCommunity._id);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to cancel request");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "clamp(16px, 3vw, 32px)" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={closeMainView} style={backBtn} title="Back">
            <ChevronLeft size={17} />
          </button>
          <span style={{ fontSize: 13, opacity: 0.7 }}>Community Overview</span>
        </div>

        <div
          style={{
            padding: 24,
            borderRadius: 22,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h1 style={{ margin: 0, fontFamily: "Syne, sans-serif", fontSize: 26 }}>
                {previewCommunity.name}
              </h1>
              <p style={{ margin: "6px 0 0", fontSize: 14, opacity: 0.78, lineHeight: 1.5 }}>
                {previewCommunity.description || "No description provided yet."}
              </p>
            </div>
            <span style={pill}>
              {previewCommunity.visibility === "private" ? <Lock size={12} /> : <Globe size={12} />}
              {previewCommunity.visibility}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
            <StatCard icon={<Users size={16} />} label="Members" value={previewCommunity.memberCount ?? 0} />
            <StatCard icon={<Activity size={16} />} label="Online Now" value={previewCommunity.onlineCount ?? 0} />
            <StatCard icon={<Activity size={16} />} label="Activity Score" value={previewCommunity.activityScore ?? 0} />
            <StatCard
              icon={<Clock size={16} />}
              label="Message TTL"
              value={previewCommunity.messageTTL === "off" ? "Off" : previewCommunity.messageTTL || "1h"}
            />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12 }}>
            <span style={pill}>Category: {previewCommunity.category || "Other"}</span>
            <span style={pill}>
              <Shield size={12} />
              {previewCommunity.isAnonymous ? "Anonymous Aliases On" : "Public Profiles"}
            </span>
            <span style={pill}>{previewCommunity.language || "English"} • {previewCommunity.country || "Global"}</span>
            {(previewCommunity.tags || []).map((tag) => (
              <span key={tag} style={{ ...pill, opacity: 0.75 }}>#{tag}</span>
            ))}
          </div>

          <div style={{ paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            {isMember ? (
              <button onClick={() => selectCommunity(previewCommunity)} style={ctaBtn("var(--accent)")}>
                Open Community Chat
              </button>
            ) : previewCommunity.visibility === "private" ? (
              <p style={{ margin: 0, fontSize: 13, opacity: 0.7 }}>
                This community is private. Invite-only access is required.
              </p>
            ) : isPending ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, opacity: 0.85 }}>Join request pending admin approval.</span>
                <button disabled={busy} onClick={handleCancel} style={ctaBtn("rgba(255,255,255,0.14)")}>
                  {busy ? "Cancelling..." : "Cancel Request"}
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {previewCommunity.visibility === "approval" && (
                  <input
                    placeholder="Optional note for admins (why do you want to join?)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    style={noteInput}
                  />
                )}
                <button disabled={busy} onClick={handleRequest} style={ctaBtn("var(--accent)")}>
                  <Send size={14} />
                  {busy
                    ? "Submitting..."
                    : previewCommunity.visibility === "public"
                    ? "Join Community"
                    : "Request to Join"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div
    style={{
      padding: 14,
      borderRadius: 14,
      background: "rgba(0,0,0,0.22)",
      border: "1px solid rgba(255,255,255,0.06)",
      display: "flex",
      flexDirection: "column",
      gap: 4,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, opacity: 0.65 }}>
      {icon} {label}
    </div>
    <div style={{ fontSize: 18, fontWeight: 700 }}>{value}</div>
  </div>
);

const backBtn = {
  width: 38,
  height: 38,
  borderRadius: "50%",
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.06)",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};

const pill = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  padding: "5px 10px",
  borderRadius: 999,
  background: "rgba(255,255,255,0.08)",
  fontSize: 12,
  textTransform: "capitalize",
};

const noteInput = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(0,0,0,0.28)",
  color: "white",
  fontSize: 13,
  outline: "none",
};

const ctaBtn = (bg) => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  padding: "10px 18px",
  borderRadius: 12,
  border: "none",
  background: bg,
  color: "white",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
});

export default CommunityPreviewPane;