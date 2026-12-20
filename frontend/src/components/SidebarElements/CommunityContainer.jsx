import React, { useEffect, useState } from "react";
import { Plus, Shield, Clock, Lock, Globe, Users, Check, X, Search } from "lucide-react";
import { useCommunity } from "../../../context/CommunityContext";
import { COMMUNITY_CATEGORIES } from "../../lib/communityCategories";

const CommunityContainer = () => {
  const {
    myCommunities,
    discoverList,
    selectedCommunity,
    previewCommunity,
    mainView,
    myRequestMap,
    loadingList,
    getMyCommunities,
    discoverCommunities,
    selectCommunity,
    openCreateView,
    openCommunityPreview,
    closeMainView,
  } = useCommunity();

  const [subTab, setSubTab] = useState("mine"); // "mine" | "discover"
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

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
  const isCreating = mainView === "create";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      {/* Top segmented switcher + create button */}
      <div
        style={{
          display: "flex",
          gap: 6,
          alignItems: "center",
          minWidth: 0,
          padding: 3,
          borderRadius: 11,
          background: "var(--glass)",
          border: "1px solid var(--border-color)",
        }}
      >
        {[
          { id: "mine", label: `My (${myCommunities.length})` },
          { id: "discover", label: "Discover" },
        ].map((tab) => {
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              style={{
                flex: 1,
                minWidth: 0,
                padding: "7px 8px",
                borderRadius: 8,
                border: "none",
                background: isActive ? "var(--glass-hover)" : "transparent",
                color: isActive ? "white" : "rgba(255,255,255,0.7)",
                fontSize: 12,
                fontWeight: isActive ? 600 : 500,
                cursor: "pointer",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                transition: "background 0.15s ease, color 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => (isCreating ? closeMainView() : openCreateView())}
          title={isCreating ? "Close create screen" : "Create community"}
          style={{
            width: 30,
            height: 30,
            flexShrink: 0,
            borderRadius: 8,
            border: isCreating ? "1px solid var(--border-color)" : "none",
            background: isCreating ? "var(--glass-hover)" : "var(--accent)",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: isCreating ? "none" : "0 0 12px var(--glow)",
          }}
        >
          {isCreating ? <X size={15} /> : <Plus size={15} />}
        </button>
      </div>

      {/* Mine list */}
      {subTab === "mine" ? (
        loadingList ? (
          <p style={{ fontSize: 12, opacity: 0.65, padding: 14, textAlign: "center", margin: 0 }}>
            Loading communities...
          </p>
        ) : myCommunities.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "22px 14px",
              borderRadius: 14,
              background: "var(--glass)",
              border: "1px dashed var(--border-color)",
              fontSize: 12,
              opacity: 0.8,
              lineHeight: 1.5,
            }}
          >
            No communities yet. Tap <strong>+</strong> to create one or switch to <strong>Discover</strong>.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 7, minWidth: 0 }}>
            {myCommunities.map((comm) => {
              const active = selectedCommunity?._id === comm._id && mainView === "chat";
              return (
                <button
                  key={comm._id}
                  type="button"
                  onClick={() => selectCommunity(comm)}
                  style={{
                    width: "100%",
                    minWidth: 0,
                    boxSizing: "border-box",
                    textAlign: "left",
                    padding: 10,
                    borderRadius: 13,
                    border: active ? "1px solid var(--accent)" : "1px solid var(--border-color)",
                    background: active ? "var(--glass-hover)" : "var(--glass)",
                    color: "white",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div style={avatarBadge}>{(comm.name || "C").slice(0, 1).toUpperCase()}</div>
                  <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, minWidth: 0 }}>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: 13,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {comm.name}
                      </span>
                      <span style={{ ...badgeStyle, flexShrink: 0 }}>{comm.myRole || "member"}</span>
                    </div>

                    <div style={{ display: "flex", gap: 8, fontSize: 11, opacity: 0.78, flexWrap: "wrap", minWidth: 0 }}>
                      {comm.isAnonymous && (
                        <span style={metaItem}>
                          <Shield size={11} style={{ flexShrink: 0 }} /> {comm.myAlias || "Anon"}
                        </span>
                      )}
                      <span style={metaItem}>
                        <Clock size={11} /> {comm.messageTTL}
                      </span>
                      <span style={metaItem}>
                        <Users size={11} /> {comm.memberCount}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )
      ) : (
        /* Discover tab */
        <div style={{ display: "flex", flexDirection: "column", gap: 9, minWidth: 0 }}>
          {/* Themed sticky search + category filter */}
          <div
            style={{
              position: "sticky",
              top: 0,
              zIndex: 5,
              display: "flex",
              flexDirection: "column",
              gap: 6,
              padding: 8,
              borderRadius: 12,
              background: "var(--glass-hover)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              border: "1px solid var(--border-color)",
            }}
          >
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <Search
                size={13}
                style={{
                  position: "absolute",
                  left: 9,
                  color: "var(--accent2)",
                  opacity: 0.85,
                  pointerEvents: "none",
                }}
              />
              <input
                placeholder="Search communities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ ...inputStyle, paddingLeft: 28 }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  title="Clear search"
                  style={{
                    position: "absolute",
                    right: 6,
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.75)",
                    cursor: "pointer",
                    display: "flex",
                    padding: 2,
                  }}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              <option value="All">All Categories</option>
              {COMMUNITY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {discoverList.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "20px 12px",
                borderRadius: 12,
                background: "var(--glass)",
                border: "1px solid var(--border-color)",
                fontSize: 12,
                opacity: 0.75,
              }}
            >
              No matching communities found.
            </div>
          ) : (
            discoverList.map((comm) => {
              const isMember = myIds.has(comm._id);
              const isPending = myRequestMap[comm._id]?.status === "pending";
              const isPreviewing = mainView === "preview" && previewCommunity?._id === comm._id;

              return (
                <div
                  key={comm._id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openCommunityPreview(comm)}
                  onKeyDown={(e) => e.key === "Enter" && openCommunityPreview(comm)}
                  style={{
                    width: "100%",
                    minWidth: 0,
                    boxSizing: "border-box",
                    padding: 11,
                    borderRadius: 13,
                    background: isPreviewing ? "var(--glass-hover)" : "var(--glass)",
                    border: isPreviewing ? "1px solid var(--accent)" : "1px solid var(--border-color)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 7,
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
                    <div style={{ ...avatarBadge, width: 30, height: 30, fontSize: 12 }}>
                      {(comm.name || "C").slice(0, 1).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                        <strong
                          style={{
                            fontSize: 13,
                            minWidth: 0,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {comm.name}
                        </strong>
                        <span style={{ ...badgeStyle, flexShrink: 0 }}>
                          {comm.visibility === "private" ? <Lock size={10} /> : <Globe size={10} />}
                          {comm.visibility}
                        </span>
                      </div>
                      <div style={{ fontSize: 10, color: "var(--accent2)", opacity: 0.85, marginTop: 1 }}>
                        {comm.category || "Other"}
                      </div>
                    </div>
                  </div>

                  {comm.description && (
                    <p
                      style={{
                        fontSize: 11.5,
                        opacity: 0.78,
                        margin: 0,
                        lineHeight: 1.4,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {comm.description}
                    </p>
                  )}

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      paddingTop: 5,
                      borderTop: "1px solid var(--border-color)",
                      fontSize: 11,
                      opacity: 0.9,
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, opacity: 0.8 }}>
                      <Users size={11} /> {comm.memberCount ?? 0}
                    </span>

                    {isMember ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectCommunity(comm);
                        }}
                        style={actionBtn("var(--accent)")}
                      >
                        <Check size={12} /> Open
                      </button>
                    ) : (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: isPending ? "rgba(255,255,255,0.65)" : "var(--accent2)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {isPending ? "Pending" : "View details →"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

const avatarBadge = {
  width: 34,
  height: 34,
  borderRadius: 10,
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
  fontSize: 13,
  background: "linear-gradient(135deg, var(--accent), var(--accent2))",
  color: "white",
  boxShadow: "0 0 12px var(--glow)",
};

const metaItem = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  maxWidth: "100%",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const inputStyle = {
  width: "100%",
  maxWidth: "100%",
  boxSizing: "border-box",
  padding: "7px 10px",
  borderRadius: 9,
  border: "1px solid var(--border-color)",
  background: "var(--glass)",
  color: "white",
  fontSize: 12,
  outline: "none",
};

const badgeStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  fontSize: 10,
  padding: "2px 7px",
  borderRadius: 999,
  background: "var(--glass-hover)",
  border: "1px solid var(--border-color)",
  textTransform: "capitalize",
  whiteSpace: "nowrap",
};

const actionBtn = (bg) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  padding: "4px 9px",
  borderRadius: 8,
  border: "none",
  background: bg,
  color: "white",
  fontSize: 11,
  fontWeight: 600,
  cursor: "pointer",
  flexShrink: 0,
});

export default CommunityContainer;