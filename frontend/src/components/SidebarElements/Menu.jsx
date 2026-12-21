import { motion, AnimatePresence } from 'framer-motion';
import {
  Signpost, UserRound, BellRing, Settings, LogOut, Palette, Share2,
  Megaphone, Download
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from "react-hot-toast";
import { useContext, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';


const Menu = ({ menuOpen, setMenuOpen, showThemes, setShowThemes }) => {
  const { logout, authUser } = useContext(AuthContext);
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const navigate = useNavigate();

  const [notifMuted, setNotifMuted] = useState(
    () => localStorage.getItem("zingleee_notif_muted") === "true"
  );

  // share profile ----------------------
  const handleShareInvite = async () => {
    const userId = authUser?.zingleeId || authUser?._id;
    const liveUrl = "https://zingleee.vercel.app";

    const shareText = `Hey! I'm using Zingleee.
    Join using my ID: ${userId}
    Try it here: ${liveUrl}
`;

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

  // install PWA ----------------------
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

  const handleToggleNotifications = () => {
    const next = !notifMuted;
    setNotifMuted(next);
    localStorage.setItem("zingleee_notif_muted", String(next));
    toast.success(next ? "Notifications muted" : "Notifications enabled");
    setMenuOpen(false);
  };

  const menuItems = [
    { icon: <UserRound size={16} />, label: 'Edit Profile', action: () => { navigate('/profile'); setMenuOpen(false); } },
    { icon: <Palette size={16} />, label: 'Themes', action: () => { setShowThemes(!showThemes); setMenuOpen(false); } },
    { icon: <Megaphone size={16} />, label: 'Zingleee voice', action: () => { navigate('/voice'); setMenuOpen(false); } },
    { icon: <BellRing size={16} />, label: 'Notifications', action: () => setMenuOpen(false) },
    { icon: <Settings size={16} />, label: 'Settings', action: () => setMenuOpen(false) },
    { icon: notifMuted ? <BellOff size={16} /> : <BellRing size={16} />,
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
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button
        className="icon-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        style={{
          width: 34,
          height: 34,
          fontSize: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        ⋮
      </button>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -8 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'absolute', top: '110%', right: 0, zIndex: 50,
              background: 'rgba(15,12,40,0.95)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14,
              padding: 8, minWidth: 170,
              boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            }}
          >
            {menuItems.map((item, i) => (
              <button
                key={i}
                onClick={item.action}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '9px 12px', borderRadius: 10,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: item.danger ? '#f87171' : 'rgba(255,255,255,0.8)',
                  fontSize: 13, fontFamily: 'Outfit, sans-serif',
                  transition: 'background 0.15s ease', textAlign: 'left',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <span>{item.icon}</span> {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Menu;