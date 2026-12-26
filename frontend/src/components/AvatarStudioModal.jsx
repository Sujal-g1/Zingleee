import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Camera, Wand2, Users, Check, CircleDot, RotateCcw, ImagePlus } from "lucide-react";
import toast from "react-hot-toast";
import { PRESET_AVATARS, AI_STYLES } from "../lib/avatars";

const AvatarStudioModal = ({ isOpen, onClose, currentAvatarId, onSelectPreset, onCapturePhoto }) => {
  const [tab, setTab] = useState("presets"); // "presets" | "camera" | "ai"
  const [moodFilter, setMoodFilter] = useState("All");
  const [selectedStyle, setSelectedStyle] = useState(AI_STYLES[0].id);
  const [cameraActive, setCameraActive] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isGalleryPhoto, setIsGalleryPhoto] = useState(false);

  const moods = useMemo(
    () => ["All", ...Array.from(new Set(PRESET_AVATARS.map((a) => a.mood)))],
    []
  );

  const visibleAvatars = useMemo(
    () =>
      moodFilter === "All"
        ? PRESET_AVATARS
        : PRESET_AVATARS.filter((a) => a.mood === moodFilter),
    [moodFilter]
  );

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setPhotoPreview(null);
      setIsGalleryPhoto(false)
      return;
    }

    if (tab !== "camera" || photoPreview) {
      stopCamera();
      setIsGalleryPhoto(false)
      return;
    }

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 512, height: 512 },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraActive(true);
      } catch {
        toast.error("Unable to access camera. Check browser permissions.");
        setTab("presets");
      }
    };

    startCamera();
    return () => stopCamera();
  }, [isOpen, tab, photoPreview]);

  const handleSnapshot = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    const size = Math.min(video.videoWidth, video.videoHeight) || 400;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setIsGalleryPhoto(false)
    setPhotoPreview(dataUrl);
    stopCamera();
  };

  const handleRetake = () => {
    setIsGalleryPhoto(false)
    setPhotoPreview(null);
  };

  const handleUsePhoto = () => {
    if (!photoPreview) return;
    onCapturePhoto(photoPreview);
    setIsGalleryPhoto(false)
    setPhotoPreview(null);
    stopCamera();
    onClose();
  };

  const handleGalleryPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
  
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a valid image file.");
      e.target.value = "";
      return;
    }
  
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast.error("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
  
    const reader = new FileReader();
    reader.onload = () => {
      setIsGalleryPhoto(true);
      setPhotoPreview(reader.result);
      stopCamera();
    };
    reader.onerror = () => toast.error("Could not read that image.");
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(5, 4, 14, 0.72)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 490,
              borderRadius: 26,
              background: "rgba(13, 11, 26, 0.96)",
              border: "1px solid var(--border-color)",
              boxShadow: "0 28px 72px rgba(0,0,0,0.65), 0 0 48px -12px var(--glow)",
              padding: 22,
              color: "#fff",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              overflow: "hidden",
            }}
          >
            {/* Top accent hairline & ambient glow */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: "linear-gradient(90deg, var(--accent), var(--accent2))",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: -90,
                right: -70,
                width: 210,
                height: 210,
                borderRadius: "50%",
                background: "var(--glow)",
                filter: "blur(64px)",
                opacity: 0.55,
                pointerEvents: "none",
              }}
            />

            {/* Header */}
            <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h3 style={{ margin: 0, fontFamily: "Syne, sans-serif", fontSize: 20, letterSpacing: "-0.02em" }}>
                  Avatar Studio
                </h3>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "rgba(255,255,255,0.55)" }}>
                  Mood characters, live camera, or Ghibli & AI styles
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Avatar Studio"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  border: "1px solid var(--border-color)",
                  background: "var(--glass)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Responsive Pill Tab Bar (InstructionsPage flex-expand + layoutId effect) */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                justifyContent: "center",
                width: "100%",
                minWidth: 0,
              }}
            >
              <div
                className="glass"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  padding: 5,
                  borderRadius: 999,
                  width: "100%",
                  boxSizing: "border-box",
                  overflow: "hidden",
                }}
              >
                {[
                  { id: "presets", label: "Characters", icon: <Users size={13} /> },
                  { id: "camera", label: "Camera", icon: <Camera size={13} /> },
                  { id: "ai", label: "AI / Ghibli", icon: <Wand2 size={13} /> },
                ].map((item) => {
                  const isActive = tab === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      layout
                      onClick={() => {
                        setTab(item.id);
                        if (item.id !== "camera") setPhotoPreview(null);
                      }}
                      transition={{
                        layout: { type: "spring", stiffness: 320, damping: 28 },
                      }}
                      style={{
                        position: "relative",
                        flex: isActive ? "0 0 auto" : "1 1 0%",
                        minWidth: 0,
                        padding: isActive ? "9px 14px" : "9px 8px",
                        borderRadius: 999,
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontFamily: "Outfit, sans-serif",
                        fontSize: 12,
                        fontWeight: isActive ? 600 : 500,
                        color: isActive ? "#fff" : "rgba(255,255,255,0.48)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: isActive ? "clip" : "ellipsis",
                        WebkitTapHighlightColor: "transparent",
                      }}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="avatarStudioActiveTabPill"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          style={{
                            position: "absolute",
                            inset: 0,
                            borderRadius: 999,
                            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                            boxShadow: "0 4px 15px var(--glow)",
                            zIndex: 0,
                          }}
                        />
                      )}
                      <span
                        style={{
                          position: "relative",
                          zIndex: 1,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 5,
                          maxWidth: "100%",
                          overflow: "hidden",
                          textOverflow: isActive ? "clip" : "ellipsis",
                        }}
                      >
                        {item.icon}
                        <span style={{ overflow: "hidden", textOverflow: isActive ? "clip" : "ellipsis" }}>
                          {item.label}
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Characters Tab */}
            {tab === "presets" && (
              <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
                  {moods.map((mood) => {
                    const isMoodActive = moodFilter === mood;
                    return (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => setMoodFilter(mood)}
                        style={{
                          padding: "5px 11px",
                          borderRadius: 999,
                          border: "1px solid var(--border-color)",
                          background: isMoodActive ? "var(--glass-hover)" : "transparent",
                          color: isMoodActive ? "var(--accent2)" : "rgba(255,255,255,0.58)",
                          fontSize: 11,
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          cursor: "pointer",
                        }}
                      >
                        {mood}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
                  {visibleAvatars.map((av) => {
                    const selected = currentAvatarId === av.id;
                    return (
                      <motion.button
                        key={av.id}
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          onSelectPreset(av);
                          onClose();
                        }}
                        style={{
                          position: "relative",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 6,
                          padding: "12px 8px",
                          borderRadius: 18,
                          border: selected ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.08)",
                          background: selected ? "var(--glass-hover)" : "rgba(255,255,255,0.03)",
                          boxShadow: selected ? "0 0 20px -6px var(--glow)" : "none",
                          color: "#fff",
                          cursor: "pointer",
                        }}
                      >
                        <img
                          src={av.url}
                          alt={`${av.label} - ${av.mood}`}
                          style={{
                            width: 66,
                            height: 66,
                            borderRadius: "50%",
                            border: selected ? "2px solid var(--accent2)" : "2px solid transparent",
                          }}
                        />
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{av.label}</span>
                        <span
                          style={{
                            fontSize: 10,
                            padding: "2px 7px",
                            borderRadius: 999,
                            background: "var(--glass)",
                            color: "var(--accent2)",
                          }}
                        >
                          {av.moodTag} {av.mood}
                        </span>
                        {selected && (
                          <span
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              width: 19,
                              height: 19,
                              borderRadius: "50%",
                              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Check size={11} />
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Camera Tab */}
            {tab === "camera" && (
  <div
    style={{
      position: "relative",
      zIndex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 14,
      padding: "6px 0",
    }}
  >
    <input
      ref={fileInputRef}
      type="file"
      accept="image/png,image/jpeg,image/webp"
      onChange={handleGalleryPick}
      hidden
    />

    <div
      style={{
        position: "relative",
        width: 224,
        height: 224,
        borderRadius: "50%",
        padding: 4,
        background: "linear-gradient(135deg, var(--accent), var(--accent2))",
        boxShadow: "0 0 36px -8px var(--glow)",
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", background: "#090814" }}>
        {photoPreview ? (
          <img
            src={photoPreview}
            alt="Selected preview"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: isGalleryPhoto ? "none" : "scaleX(-1)",
            }}
          />
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }}
          />
        )}
      </div>
    </div>

    {photoPreview ? (
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          type="button"
          onClick={handleRetake}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            padding: "10px 18px",
            borderRadius: 999,
            border: "1px solid var(--border-color)",
            background: "var(--glass)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <RotateCcw size={14} />
          {isGalleryPhoto ? "Choose Another" : "Retake"}
        </button>
        <button
          type="button"
          onClick={handleUsePhoto}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            padding: "10px 22px",
            borderRadius: 999,
            border: "none",
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            boxShadow: "0 8px 24px -6px var(--glow)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Check size={15} />
          Use Photo
        </button>
      </div>
    ) : (
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          type="button"
          disabled={!cameraActive}
          onClick={handleSnapshot}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "11px 20px",
            borderRadius: 999,
            border: "none",
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            boxShadow: "0 8px 24px -6px var(--glow)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            cursor: cameraActive ? "pointer" : "not-allowed",
          }}
        >
          <CircleDot size={15} />
          {cameraActive ? "Snap Photo" : "Starting Camera..."}
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            padding: "11px 18px",
            borderRadius: 999,
            border: "1px solid var(--border-color)",
            background: "var(--glass)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <ImagePlus size={15} />
          Gallery
        </button>
      </div>
    )}
  </div>
)}

            {/* AI / Ghibli Tab */}
            {tab === "ai" && (
              <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                {AI_STYLES.map((style) => {
                  const active = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.id)}
                      style={{
                        textAlign: "left",
                        padding: 13,
                        borderRadius: 16,
                        border: active ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.08)",
                        background: active ? "var(--glass-hover)" : "rgba(255,255,255,0.03)",
                        boxShadow: active ? "0 0 22px -10px var(--glow)" : "none",
                        color: "#fff",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{style.label}</div>
                        <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.58)", marginTop: 2 }}>{style.desc}</div>
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 600,
                          padding: "3px 8px",
                          borderRadius: 999,
                          background: "var(--glass)",
                          border: "1px solid var(--border-color)",
                          color: "var(--accent2)",
                          flexShrink: 0,
                        }}
                      >
                        {style.badge}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => toast("AI/Ghibli stylizer endpoint is ready to hook up next.", { icon: "🎨" })}
                  style={{
                    marginTop: 4,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                    padding: "11px 18px",
                    borderRadius: 14,
                    border: "none",
                    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                    boxShadow: "0 10px 26px -8px var(--glow)",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <Wand2 size={14} />
                  Stylize with {AI_STYLES.find((s) => s.id === selectedStyle)?.label}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AvatarStudioModal;