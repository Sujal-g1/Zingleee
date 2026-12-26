import React, { useState } from "react";
import { ChevronLeft, Shield, Clock, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useCommunity } from "../../context/CommunityContext";

const CATEGORIES = [
  "Other",
  "Technology",
  "Programming",
  "AI",
  "Finance",
  "Gaming",
  "Education",
  "Health",
  "Movies",
  "Music",
  "Sports",
  "Business",
  "Travel",
];

const TTL_OPTIONS = [
  { value: "off", label: "Off (Permanent)" },
  { value: "30m", label: "30 minutes" },
  { value: "1h", label: "1 hour" },
  { value: "6h", label: "6 hours" },
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
];

const CommunityCreatePane = () => {
  const { createCommunity, closeMainView } = useCommunity();

  const [form, setForm] = useState({
    name: "",
    description: "",
    visibility: "approval",
    isAnonymous: true,
    category: "Other",
    messageTTL: "1h",
    language: "English",
    country: "India",
    tagsInput: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 3) {
      return toast.error("Community name must be at least 3 characters.");
    }

    const tags = form.tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);

    try {
      setSubmitting(true);
      await createCommunity({
        name: form.name.trim(),
        description: form.description.trim(),
        visibility: form.visibility,
        isAnonymous: form.isAnonymous,
        category: form.category,
        messageTTL: form.messageTTL,
        language: form.language.trim() || "English",
        country: form.country.trim() || "Global",
        tags,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "clamp(16px, 3vw, 32px)" }}>
      <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={closeMainView} style={backBtn} title="Back">
            <ChevronLeft size={17} />
          </button>
          <div>
            <h2 style={{ margin: 0, fontFamily: "Syne, sans-serif", fontSize: 22 }}>
              Create a Community
            </h2>
            <p style={{ margin: "2px 0 0", fontSize: 13, opacity: 0.65 }}>
              Set privacy rules, anonymous aliases, and auto-delete retention.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: 24,
            borderRadius: 20,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Name</label>
            <input
              required
              placeholder="e.g., Midnight Confessions"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={fieldStyle}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Description</label>
            <textarea
              rows={3}
              placeholder="What is this space for, and how should members interact?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ ...fieldStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={labelStyle}>Access & Visibility</label>
              <select
                value={form.visibility}
                onChange={(e) => setForm({ ...form, visibility: e.target.value })}
                style={fieldStyle}
              >
                <option value="approval">Approval (Admin reviews requests)</option>
                <option value="public">Public (Instant join)</option>
                <option value="private">Private (Invite only)</option>
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={labelStyle}>Message Auto-Delete (TTL)</label>
              <select
                value={form.messageTTL}
                onChange={(e) => setForm({ ...form, messageTTL: e.target.value })}
                style={fieldStyle}
              >
                {TTL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={labelStyle}>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                style={fieldStyle}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={labelStyle}>Tags (comma-separated)</label>
              <input
                placeholder="confessions, late-night, india"
                value={form.tagsInput}
                onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
                style={fieldStyle}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={labelStyle}>Region</label>
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                style={fieldStyle}
              />
            </div>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: 14,
              borderRadius: 14,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Shield size={18} style={{ color: "var(--accent2)" }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Anonymous Identity Mode</div>
                <div style={{ fontSize: 12, opacity: 0.65 }}>
                  Hide real names and avatars behind community-scoped aliases.
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.isAnonymous}
              onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
            />
          </label>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
            <button type="button" onClick={closeMainView} style={secondaryBtn}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} style={primaryBtn}>
              <Sparkles size={15} />
              {submitting ? "Creating..." : "Create Community"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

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

const labelStyle = { fontSize: 12, fontWeight: 600, opacity: 0.85 };
const fieldStyle = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(0,0,0,0.28)",
  color: "white",
  fontSize: 13,
  outline: "none",
};
const secondaryBtn = {
  padding: "10px 16px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.06)",
  color: "white",
  fontSize: 13,
  cursor: "pointer",
};
const primaryBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "10px 18px",
  borderRadius: 12,
  border: "none",
  background: "var(--accent)",
  color: "white",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

export default CommunityCreatePane;