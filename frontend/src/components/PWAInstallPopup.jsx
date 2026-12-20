import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Share, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { usePWAInstall } from "../hooks/usePWAInstall";

const DISMISS_KEY = "zingleee_pwa_popup_dismissed";

const PWAInstallPopup = () => {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isInstalled) {
      setVisible(false);
      return;
    }

    const dismissed = sessionStorage.getItem(DISMISS_KEY);
    if (dismissed) return;

    if (canInstall || isIOS) {
      const timer = setTimeout(() => setVisible(true), 2500);
      return () => clearTimeout(timer);
    }
  }, [canInstall, isInstalled, isIOS]);

  const handleDismiss = () => {
    setVisible(false);
    sessionStorage.setItem(DISMISS_KEY, "true");
  };

  const handleInstall = async () => {
    if (isIOS) {
      toast("Tap Share (↑) then 'Add to Home Screen'", { duration: 5000 });
      handleDismiss();
      return;
    }

    const { outcome } = await promptInstall();
    if (outcome === "accepted") {
      toast.success("Zingleee installed!");
      setVisible(false);
    } else if (outcome === "unavailable") {
      toast("Use your browser menu to install Zingleee");
      handleDismiss();
    }
  };

  return (
    <AnimatePresence>
      {visible && !isInstalled && (
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            zIndex: 100,
            width: "calc(100% - 40px)",
            maxWidth: 350,
            background: "var(--bg)",
            border: "1px solid var(--border-color)",
            borderRadius: 18,
            padding: 16,
            boxShadow:
              "0 20px 50px rgba(0, 0, 0, 0.55), 0 0 28px -8px var(--glow)",
            fontFamily: "Outfit, sans-serif",
            color: "#fff",
            overflow: "hidden",
          }}
        >
          {/* Subtle top accent shimmer */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 2,
              background:
                "linear-gradient(90deg, transparent, var(--accent), var(--accent2), transparent)",
            }}
          />

          {/* Ambient corner glow matching BgOrbs */}
          <div
            style={{
              position: "absolute",
              top: -40,
              right: -40,
              width: 110,
              height: 110,
              borderRadius: "50%",
              background: "var(--glow)",
              filter: "blur(36px)",
              pointerEvents: "none",
              opacity: 0.65,
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            {/* App Icon with theme border & glow */}
            {/* <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 13,
                padding: 2,
                background:
                  "linear-gradient(135deg, var(--accent), var(--accent2))",
                boxShadow: "0 0 16px -4px var(--glow)",
                flexShrink: 0,
              }}
            >
              <img
                src="/zinglee_fvcon2.png"
                alt="Zingleee"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 11,
                  objectFit: "cover",
                  display: "block",
                  background: "#0f0c29",
                }}
              />
            </div> */}

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    Install Zingleee
                  </span>
                
                </div>

                {/* <button
                  onClick={handleDismiss}
                  aria-label="Close install popup"
                  style={{
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.5)",
                    cursor: "pointer",
                    padding: 4,
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    transition: "background 0.15s ease, color 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--glass)";
                    e.currentTarget.style.color = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                    e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                  }}
                >
                  <X size={15} />
                </button> */}

              </div>

              <p
                style={{
                  margin: "5px 0 13px",
                  fontSize: 12.5,
                  lineHeight: 1.45,
                  color: "rgba(255,255,255,0.68)",
                }}
              >
                {isIOS
                  ? "Add Zingleee to your home screen for a faster, full-screen chat experience."
                  : "Launch straight from your home screen with faster loads and full-screen chat."}
              </p>

              <div style={{ display: "flex", gap: 8 }}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleInstall}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 11,
                    border: "none",
                    background:
                      "linear-gradient(135deg, var(--accent), var(--accent2))",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: "Outfit, sans-serif",
                    cursor: "pointer",
                    boxShadow: "0 4px 16px -2px var(--glow)",
                  }}
                >
                  {isIOS ? <Share size={14} /> : <Download size={14} />}
                  {isIOS ? "How to Install" : "Install App"}
                </motion.button>

                <button
                  onClick={handleDismiss}
                  style={{
                    padding: "8px 13px",
                    borderRadius: 11,
                    border: "1px solid var(--border-color)",
                    background: "var(--glass)",
                    color: "rgba(255,255,255,0.8)",
                    fontSize: 13,
                    fontWeight: 500,
                    fontFamily: "Outfit, sans-serif",
                    cursor: "pointer",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--glass-hover)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "var(--glass)")
                  }
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PWAInstallPopup;