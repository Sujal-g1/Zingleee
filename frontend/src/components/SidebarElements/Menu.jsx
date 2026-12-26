import { motion, AnimatePresence } from 'framer-motion';
import {
  Signpost, UserRound, BellRing, BellOff, Settings, LogOut,
  Palette, Share2, Megaphone, Download
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from "react-hot-toast";
import { useContext, useEffect, useRef } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { useNotifications } from '../../../context/NotificationContext';
import { useTheme } from '../../../context/ThemeContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';


const Menu = ({ menuOpen, setMenuOpen, showThemes, setShowThemes }) => {
  const { logout, authUser } = useContext(AuthContext);
  const { notifMuted, toggleMute } = useNotifications();
  const { currentTheme } = useTheme();
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen, setMenuOpen]);

  // Share profile ----------------------
  const handleShareInvite = async () => {
    const userId = authUser?.zingleeId || authUser?._id;
    const liveUrl = "https://zingleee.vercel.app";

    const shareText = `Hey! I'm using Zingleee.
Join using my ID: ${userId}
Try it here: ${liveUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join with me on Zingleee",
          text: shareText,
          url: liveUrl,
        });
      } catch (error) {
        console.log("Share cancelled", error);
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast.success("Invite copied to clipboard!");
    }

    setMenuOpen(false);
  };

  // Install PWA ----------------------
  const handleInstallApp = async () => {
    setMenuOpen(false);

    if (isIOS) {
      toast("Tap Share (↑) → 'Add to Home Screen'", { duration: 5000 });
      return;
    }

    if (!canInstall) {
      toast("Open your browser menu and select 'Install app' or 'Add to Home Screen'");
      return;
    }

    const { outcome } = await promptInstall();
    if (outcome === "accepted") {
      toast.success("Zingleee installed!");
    }
  };

  // Toggle Alerts ----------------------
  const handleToggleNotifications = () => {
    toggleMute();
    toast.success(!notifMuted ? "Notifications muted" : "Notifications enabled");
    setMenuOpen(false);
  };

  const menuItems = [
    // { icon: <UserRound size={16} />, label: 'Edit Profile', action: () => { navigate('/profile'); setMenuOpen(false); } },
    { icon: <Palette size={16} />, label: 'Themes', action: () => { setShowThemes(!showThemes); setMenuOpen(false); } },
    { icon: <Megaphone size={16} />, label: 'Zingleee voice', action: () => { navigate('/voice'); setMenuOpen(false); } },
    // { icon: <Settings size={16} />, label: 'Settings', action: () => setMenuOpen(false) },
    {
      icon: notifMuted ? <BellOff size={16} /> : <BellRing size={16} />,
      label: notifMuted ? 'Unmute Alerts' : 'Mute Alerts',
      action: handleToggleNotifications,
    },
    { icon: <Share2 size={16} />, label: 'Invite Friends', action: handleShareInvite },
    ...(!isInstalled
      ? [{ icon: <Download size={16} />, label: 'Install App', action: handleInstallApp }]
      : []),
    { icon: <Signpost size={16} />, label: 'How to Use', action: () => { navigate('/ins'); setMenuOpen(false); } },
    { icon: <LogOut size={16} />, label: 'Logout', action: () => { logout(); setMenuOpen(false); }, danger: true },
  ];

  return (
    <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        className="icon-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Open menu"
        style={{
          width: 34,
          height: 34,
          fontSize: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: menuOpen ? currentTheme.accent2 : 'rgba(255,255,255,0.85)',
        }}
      >
        ⋮
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -8 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            style={{
              position: 'absolute',
              top: '120%',
              right: 0,
              zIndex: 60,
              transformOrigin: 'top right',
              maxWidth: 'calc(100vw - 24px)',
              minWidth: 180,
              padding: 8,
              borderRadius: 18,
              background: `linear-gradient(145deg, ${currentTheme.accent}22 0%, rgba(14, 14, 24, 0.72) 55%, ${currentTheme.accent2}16 100%)`,
              backdropFilter: 'blur(32px) saturate(180%)',
              WebkitBackdropFilter: 'blur(32px) saturate(180%)',
              border: `1px solid ${currentTheme.accent}42`,
              boxShadow: `
                inset 0 1px 1px rgba(255, 255, 255, 0.28),
                inset 0 0 24px ${currentTheme.accent}14,
                0 22px 48px rgba(0, 0, 0, 0.55),
                0 0 28px -8px ${currentTheme.glow}
              `,
              overflow: 'hidden',
            }}
          >
            {/* Top specular highlight */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '10%',
                right: '10%',
                height: 1,
                background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.5), ${currentTheme.accent2}aa, transparent)`,
                pointerEvents: 'none',
              }}
            />

            {menuItems.map((item, i) => (
              <button
                key={i}
                onClick={item.action}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 11,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: item.danger ? '#f87171' : 'rgba(255,255,255,0.85)',
                  fontSize: 13,
                  fontFamily: 'Outfit, sans-serif',
                  transition: 'background 0.15s ease, color 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = item.danger
                    ? 'rgba(248, 113, 113, 0.14)'
                    : `${currentTheme.accent}26`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'none';
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Menu;