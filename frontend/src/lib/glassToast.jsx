import React, { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  AlertCircle,
  Info,
  Loader2,
  X,
  CornerUpLeft,
} from "lucide-react";

const VARIANT_META = {
  success: {
    Icon: CheckCircle2,
    tag: "OK",
    halo: "linear-gradient(135deg, var(--accent), var(--accent2))",
    glow: "var(--glow)",
    border: "var(--border-color)",
    tone: "var(--accent2)",
    defaultDuration: 3200,
  },
  error: {
    Icon: AlertCircle,
    tag: "ERR",
    halo: "linear-gradient(135deg, var(--accent2), var(--accent))",
    glow: "var(--glow)",
    border: "var(--border-color)",
    tone: "var(--accent2)",
    defaultDuration: 4200,
  },
  loading: {
    Icon: Loader2,
    tag: "SYNC",
    halo: "linear-gradient(135deg, var(--accent), var(--accent2))",
    glow: "var(--glow)",
    border: "var(--border-color)",
    tone: "var(--accent2)",
    defaultDuration: Infinity,
  },
  info: {
    Icon: Info,
    tag: "LIVE",
    halo: "linear-gradient(135deg, var(--accent), var(--accent2))",
    glow: "var(--glow)",
    border: "var(--border-color)",
    tone: "var(--accent2)",
    defaultDuration: 3400,
  },
};

export const MoodHaloIslandCard = ({
  t,
  variant = "info",
  title,
  message,
  avatar,
  mood,
  badge,
  icon,
  duration = 3500,
  onClick,
}) => {
  const [expanded, setExpanded] = useState(false);
  const meta = VARIANT_META[variant] || VARIANT_META.info;
  const Icon = meta.Icon;
  const haloTag = mood || badge || meta.tag;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24, y: -6, scale: 0.92, width: 244 }}
      animate={{
        opacity: t.visible ? 1 : 0,
        x: t.visible ? 0 : 18,
        y: t.visible ? 0 : -4,
        scale: t.visible ? 1 : 0.92,
        width: expanded ? "min(92vw, 412px)" : "min(90vw, 286px)",
      }}
      transition={{
        layout: { type: "spring", stiffness: 360, damping: 28 },
        opacity: { duration: 0.2 },
        x: { type: "spring", stiffness: 360, damping: 28 },
        y: { type: "spring", stiffness: 360, damping: 28 },
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
      onClick={() => {
        if (!onClick) return;
        toast.dismiss(t.id);
        onClick();
      }}
      role={variant === "error" ? "alert" : "status"}
      style={{
        position: "relative",
        marginLeft: "auto",
        transformOrigin: "top right",
        display: "flex",
        alignItems: "center",
        gap: 10,
        minHeight: 46,
        padding: expanded ? "9px 12px" : "6px 10px",
        borderRadius: expanded ? 24 : 999,
        background: "rgba(10, 10, 18, 0.88)",
        backdropFilter: "blur(24px) saturate(175%)",
        WebkitBackdropFilter: "blur(24px) saturate(175%)",
        border: `1px solid ${expanded ? "var(--border-color)" : meta.border}`,
        boxShadow: expanded
          ? `0 20px 46px rgba(0, 0, 0, 0.58), 0 0 28px -8px ${meta.glow}`
          : `0 12px 28px rgba(0, 0, 0, 0.48), 0 0 18px -10px ${meta.glow}`,
        color: "#fff",
        fontFamily: "Outfit, sans-serif",
        cursor: onClick ? "pointer" : "default",
        overflow: "hidden",
        pointerEvents: "auto",
      }}
    >
      {/* Top specular hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: "16%",
          right: "16%",
          height: 1,
          background:
            "linear-gradient(90deg, transparent, var(--accent2), transparent)",
          opacity: 0.52,
          pointerEvents: "none",
        }}
      />

      {/* Avatar / Icon with animated mood halo */}
      <div
        style={{
          position: "relative",
          width: 34,
          height: 34,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <motion.div
          aria-hidden="true"
          animate={
            variant === "loading"
              ? { rotate: 360 }
              : { scale: [1, 1.09, 1], opacity: [0.65, 1, 0.65] }
          }
          transition={
            variant === "loading"
              ? { duration: 1.4, repeat: Infinity, ease: "linear" }
              : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
          }
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: meta.halo,
            boxShadow: `0 0 14px ${meta.glow}`,
            padding: 1.5,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              background: "rgba(10, 10, 18, 0.96)",
            }}
          />
        </motion.div>

        {avatar ? (
          <img
            src={avatar}
            alt={title || "Avatar"}
            style={{
              position: "relative",
              zIndex: 1,
              width: 28,
              height: 28,
              borderRadius: "50%",
              objectFit: "cover",
              display: "block",
              background: "#0a0a12",
            }}
          />
        ) : (
          <div
            style={{
              position: "relative",
              zIndex: 1,
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "var(--glass)",
              border: `1px solid ${meta.border}`,
              color: meta.tone,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon || (
              <Icon
                size={14}
                className={variant === "loading" ? "animate-spin" : undefined}
              />
            )}
          </div>
        )}
      </div>

      {/* Compact pill header + expanded message preview */}
      <div style={{ flex: 1, minWidth: 0 }}>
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
              fontSize: 12.5,
              fontWeight: 600,
              color: "rgba(255,255,255,0.96)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title || message}
          </span>
          <span
            style={{
              fontFamily: "monospace",
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "1.5px 6px",
              borderRadius: 999,
              background: "var(--glass-hover)",
              border: `1px solid ${meta.border}`,
              color: meta.tone,
              flexShrink: 0,
            }}
          >
            {haloTag}
          </span>
        </div>

        {expanded && title && message && (
          <motion.p
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            style={{
              margin: "3px 0 0",
              fontSize: 12,
              lineHeight: 1.35,
              color: "rgba(255,255,255,0.75)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {message}
          </motion.p>
        )}
      </div>

      {/* Quick-open indicator when expanded */}
      {onClick && expanded && (
        <span
          aria-hidden="true"
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "var(--glass-hover)",
            border: "1px solid var(--border-color)",
            color: "var(--accent2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <CornerUpLeft size={11} />
        </span>
      )}

      {/* Dismiss */}
      {variant !== "loading" && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toast.dismiss(t.id);
          }}
          aria-label="Dismiss notification"
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.68)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <X size={11} />
        </button>
      )}

      {/* Bottom decay line */}
      {Number.isFinite(duration) && duration > 0 && (
        <motion.div
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: duration / 1000, ease: "linear" }}
          style={{
            position: "absolute",
            bottom: 0,
            left: 22,
            right: 22,
            height: 1.5,
            transformOrigin: "left",
            background: meta.halo,
            opacity: 0.82,
          }}
        />
      )}
    </motion.div>
  );
};

function showVariant(variant, message, opts = {}) {
  const meta = VARIANT_META[variant] || VARIANT_META.info;
  const duration = opts.duration ?? meta.defaultDuration;
  return toast.custom(
    (t) => (
      <MoodHaloIslandCard
        t={t}
        variant={variant}
        message={message}
        mood={opts.mood}
        badge={opts.badge}
        duration={duration}
      />
    ),
    { position: opts.position ?? "top-right", duration, id: opts.id }
  );
}

export const appToast = {
  success: (msg, opts) => showVariant("success", msg, opts),
  error: (msg, opts) => showVariant("error", msg, opts),
  loading: (msg, opts) => showVariant("loading", msg, opts),
  info: (msg, opts) => showVariant("info", msg, opts),
  dismiss: toast.dismiss,
};

let isPatched = false;
export function installGlassToastPatch() {
  if (isPatched) return;
  isPatched = true;
  toast.success = (msg, opts) => appToast.success(msg, opts);
  toast.error = (msg, opts) => appToast.error(msg, opts);
  toast.loading = (msg, opts) => appToast.loading(msg, opts);
}

export function showAlertCard({
  title,
  subtitle,
  avatar,
  mood,
  badge,
  icon,
  duration = 4000,
  onClick,
}) {
  return toast.custom(
    (t) => (
      <MoodHaloIslandCard
        t={t}
        variant="info"
        title={title}
        message={subtitle}
        avatar={avatar}
        mood={mood}
        badge={badge}
        icon={icon}
        duration={duration}
        onClick={onClick}
      />
    ),
    { duration, position: "top-right" }
  );
}