import React, { useEffect, useState } from "react";
import { Plus, Shield, Clock, Lock, Globe, Users, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { useCommunity } from "../../../context/CommunityContext";

const CATEGORIES = ["Other", "Technology", "Programming", "AI", "Gaming", "Education", "Movies", "Music"];
const TTL_OPTIONS = ["off", "30m", "1h", "6h", "24h", "7d"];

const CommunityContainer = () => {
  const {
    myCommunities,
    discoverList,
    selectedCommunity,
    myRequestMap,
    loadingList,
    getMyCommunities,
    discoverCommunities,
    selectCommunity,
    createCommunity,
    requestToJoin,
    cancelJoinRequest,
  } = useCommunity();

  const [subTab, setSubTab] = useState("mine"); // "mine" | "discover"
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [requestMsg, setRequestMsg] = useState("");
  const [requestingId, setRequestingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    visibility: "approval",
    isAnonymous: true,
    category: "Other",
    messageTTL: "1h",
  });

  useEffect(() => {
    getMyCommunities();
    discoverCommunities();
  }, [getMyCommunities, discoverCommunities]);

  useEffect(() => {
    if (subTab === "discover") {
      discoverCommunities({ search, category, sort: "active" });
    }
  }, [subTab, search, category, discoverCommunities]);

  const myIds = new Set(myCommunities.map((c) => c._id));

  const handleCreate = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 3) {
      return toast.error("Name must be at least 3 characters");
    }
    try {
      await createCommunity(form);
      setForm({
        name: "",
        description: "",
        visibility: "approval",
        isAnonymous: true,
        category: "Other",
        messageTTL: "1h",
      });
      setShowCreate(false);
      setSubTab("mine");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Top controls */}
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {["mine", "discover"].map((tab) => (
          <button
            key={tab}
            onClick={() => setSubTab(tab)}
            style={{
              flex: 1,
              padding: "6px 8px",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.08)",
              background: subTab === tab ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.03)",
              color: "white",
              fontSize: 12,
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {tab === "mine" ? `My (${myCommunities.length})` : "Discover"}
          </button>
        ))}
        <button
          onClick={() => setShowCreate((v) => !v)}
          title="Create community"
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            border: "none",
            background: "var(--accent)",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          {showCreate ? <X size={15} /> : <Plus size={15} />}
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          style={{
            padding: 10,
            borderRadius: 12,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid var(--border-color)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <input
            placeholder="Community name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={inputStyle}
          />
          <textarea
            placeholder="Short description..."
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ ...inputStyle, resize: "none" }}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <select
              value={form.visibility}
              onChange={(e) => setForm({ ...form, visibility: e.target.value })}
              style={inputStyle}
            >
              <option value="approval">Approval</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
            <select
              value={form.messageTTL}
              onChange={(e) => setForm({ ...form, messageTTL: e.target.value })}
              style={inputStyle}
            >
              {TTL_OPTIONS.map((ttl) => (
                <option key={ttl} value={ttl}>
                  TTL: {ttl}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              style={{ ...inputStyle, width: "55%" }}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "rgba(255,255,255,0.8)" }}>
              <input
                type="checkbox"
                checked={form.isAnonymous}
                onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
              />
              Anon
            </label>
          </div>
          <button
            type="submit"
            style={{
              padding: "7px 10px",
              borderRadius: 8,
              border: "none",
              background: "var(--accent)",
              color: "white",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Create Community
          </button>
        </form>
      )}

      {/* Mine list */}
      {subTab === "mine" ? (
        loadingList ? (
          <p style={{ fontSize: 12, opacity: 0.6, padding: 12, textAlign: "center" }}>Loading...</p>
        ) : myCommunities.length === 0 ? (
          <div style={{ textAlign: "center", padding: 18, opacity: 0.7, fontSize: 12 }}>
            No communities yet. Create one or switch to Discover.
          </div>
        ) : (
          myCommunities.map((comm) => {
            const active = selectedCommunity?._id === comm._id;
            return (
              <button
                key={comm._id}
                onClick={() => selectCommunity(comm)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: 10,
                  borderRadius: 12,
                  border: active ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.06)",
                  background: active ? "var(--glass-hover)" : "rgba(255,255,255,0.03)",
                  color: "white",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                  <span style={{ fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {comm.name}
                  </span>
                  <span style={badgeStyle}>{comm.myRole || "member"}</span>
                </div>
                <div style={{ display: "flex", gap: 8, fontSize: 11, opacity: 0.7, flexWrap: "wrap" }}>
                  {comm.isAnonymous && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                      <Shield size={11} /> {comm.myAlias || "Anon"}
                    </span>
                  )}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                    <Clock size={11} /> {comm.messageTTL}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                    <Users size={11} /> {comm.memberCount}
                  </span>
                </div>
              </button>
            );
          })
        )
      ) : (
        /* Discover list */
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <input
            placeholder="Search communities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={inputStyle}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {discoverList.map((comm) => {
            const isMember = myIds.has(comm._id);
            const req = myRequestMap[comm._id];
            const isPending = req?.status === "pending";

            return (
              <div
                key={comm._id}
                style={{
                  padding: 10,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 13 }}>{comm.name}</strong>
                  <span style={badgeStyle}>
                    {comm.visibility === "private" ? <Lock size={10} /> : <Globe size={10} />} {comm.visibility}
                  </span>
                </div>
                {comm.description && (
                  <p style={{ fontSize: 11, opacity: 0.7, margin: 0 }}>{comm.description}</p>
                )}

                {isMember ? (
                  <button onClick={() => selectCommunity(comm)} style={actionBtn("var(--accent)")}>
                    <Check size={12} /> Open
                  </button>
                ) : comm.visibility === "private" ? (
                  <span style={{ fontSize: 11, opacity: 0.6 }}>Invite only</span>
                ) : isPending ? (
                  <button onClick={() => cancelJoinRequest(comm._id)} style={actionBtn("rgba(255,255,255,0.12)")}>
                    Pending (Cancel)
                  </button>
                ) : requestingId === comm._id ? (
                  <div style={{ display: "flex", gap: 4 }}>
                    <input
                      placeholder="Optional note..."
                      value={requestMsg}
                      onChange={(e) => setRequestMsg(e.target.value)}
                      style={{ ...inputStyle, flex: 1, padding: "4px 6px", fontSize: 11 }}
                    />
                    <button
                      onClick={async () => {
                        try {
                          await requestToJoin(comm._id, requestMsg);
                          setRequestingId(null);
                          setRequestMsg("");
                        } catch (err) {
                          toast.error(err.response?.data?.message || err.message);
                        }
                      }}
                      style={actionBtn("var(--accent)")}
                    >
                      Send
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setRequestingId(comm._id)} style={actionBtn("var(--accent)")}>
                    {comm.visibility === "public" ? "Join" : "Request to Join"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const inputStyle = {
  width: "100%",
  padding: "6px 8px",
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.1)",
  background: "rgba(0,0,0,0.28)",
  color: "white",
  fontSize: 12,
  outline: "none",
};

const badgeStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  fontSize: 10,
  padding: "2px 6px",
  borderRadius: 999,
  background: "rgba(255,255,255,0.08)",
  textTransform: "capitalize",
};

const actionBtn = (bg) => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 4,
  padding: "5px 8px",
  borderRadius: 8,
  border: "none",
  background: bg,
  color: "white",
  fontSize: 11,
  fontWeight: 600,
  cursor: "pointer",
});

export default CommunityContainer;