import React, { useContext, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext'
import axios from "axios";
import toast from "react-hot-toast";
import assets from '../assets/assets'
import { Mic, Phone, Video, BellOff, Ban, Images, UserRound } from 'lucide-react'; 
import { resolveUserAvatar } from "../lib/avatars";

const RightSidebar = () => {
  const { selectedUser, messages, getUsers, setSelectedUser } = useContext(ChatContext);
  const { logout, onlineUsers } = useContext(AuthContext)
  const [msgImages, setMsgImages] = useState([])
  const [activeTab, setActiveTab] = useState('info')
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    setMsgImages(messages.filter(m => m.image).map(m => m.image))
  }, [messages])

  const handleRemoveFriend = async () => {
    try {
      setActionLoading("remove");
      await axios.post("/api/friends/remove", { targetUserId: selectedUser._id });
      toast.success("Friend removed");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleBlockUser = async () => {
    try {
      setActionLoading("block");
      await axios.post("/api/friends/block", { targetUserId: selectedUser._id });
      toast.success("User blocked");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setActionLoading(null);
    }
  };

  if (!selectedUser) return null

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 20, opacity: 0 }}
      transition={{ duration: 0.35 }}
      style={{
        display: 'flex', flexDirection: 'column',
        height: '100%', overflow: 'hidden',
        borderLeft: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(18, 18, 20, 0.95)',
      }}
    >
      {/* Profile section */}
      <div style={{
        padding: '32px 20px 20px',
        textAlign: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        flexShrink: 0,
      }}>
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: 14 }}>
          {/* Subtle spinning dashed ring */}
          <svg width={100} height={100}
            style={{ position: 'absolute', top: -8, left: -8, animation: 'spin-slow 8s linear infinite' }}>
            <defs>
              <linearGradient id="rs-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <circle cx={50} cy={50} r={46} fill="none" stroke="url(#rs-ring)" strokeWidth="1.5" strokeDasharray="5 5" />
          </svg>

          <img
            // src={selectedUser?.profilePic || assets.avatar_icon}
            src={resolveUserAvatar(selectedUser, assets.avatar_icon)}
            alt=""
            style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '1px solid rgba(255,255,255,0.1)', display: 'block' }}
          />

          {/* Online status indicator */}
          {onlineUsers.includes(selectedUser._id) && (
            <span className="online-dot" style={{
              position: 'absolute', bottom: 4, right: 4,
              border: '2px solid rgba(18, 18, 20, 1)', width: 12, height: 12,
            }} />
          )}
        </div>

        <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>
          {selectedUser.fullName}
        </h3>

        <p style={{
          fontSize: 11,
          color: "rgba(255,255,255,0.35)",
          marginBottom: 14,
          fontFamily: "monospace",
          letterSpacing: "0.5px",
        }}>
          {selectedUser.zingleeId}
        </p>

        {/* Bio */}
        <div style={{
          padding: "14px 16px",
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.05)",
          borderRadius: 14,
          textAlign: "left",
        }}>
          <p style={{
            margin: 0,
            fontSize: 13,
            lineHeight: 1.6,
            color: "rgba(255,255,255,0.65)",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}>
            {selectedUser.bio?.trim() || "No bio added yet."}
          </p>
        </div>

        {/* Quick actions - Lower opacity backgrounds and borders */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }}>
          {[
            { icon: <Phone size={18} />, label: 'Call', color: 'rgba(74,222,128,0.05)', border: 'rgba(74,222,128,0.15)', text: '#4ade80' },
            { icon: <Video size={18} />, label: 'Video', color: 'rgba(56,189,248,0.05)', border: 'rgba(56,189,248,0.15)', text: '#38bdf8' },
            { icon: <BellOff size={18} />, label: 'Mute', color: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.08)', text: 'rgba(255,255,255,0.5)' },
            { icon: <Ban size={18} />, label: 'Block', color: 'rgba(248,113,113,0.05)', border: 'rgba(248,113,113,0.15)', text: '#f87171', action: handleBlockUser },
          ].map((btn, i) => (
            <button key={i}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                background: btn.color, border: `1px solid ${btn.border}`,
                borderRadius: 12, padding: '8px 10px', cursor: 'pointer',
                color: btn.text, transition: 'all 0.2s ease', minWidth: 44,
              }}
              title={btn.label}
              onClick={btn.action}
            >
              {btn.icon}
              <span style={{ fontSize: 9, opacity: 0.8 }}>{btn.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)',
        flexShrink: 0, padding: '0 8px',
      }}>
        {['info', 'media', 'files'].map(tab => (
          <button key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1, padding: '11px 0', background: 'none', border: 'none',
              cursor: 'pointer', fontSize: 12, fontFamily: 'Outfit, sans-serif',
              color: activeTab === tab ? 'var(--accent)' : 'rgba(255,255,255,0.4)',
              borderBottom: `2px solid ${activeTab === tab ? 'var(--accent)' : 'transparent'}`,
              textTransform: 'capitalize', fontWeight: activeTab === tab ? 600 : 400,
              transition: 'all 0.2s ease',
            }}
          >
            {tab === 'info' ? 'Info' : tab === 'media' ? 'Media' : 'Files'}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        <AnimatePresence mode="wait">
          {activeTab === 'info' && (
            <motion.div key="info"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              {[
                { label: 'Full Name', value: selectedUser.fullName, icon: <UserRound size={16} />},
                { label: 'Status', value: onlineUsers.includes(selectedUser._id) ? 'Online' : 'Offline', icon: '🟢' },
                { label: 'Shared Media', value: `${msgImages.length} files`, icon: <Images size={16} /> },
              ].map((item, i) => (
                <div key={i} style={{
                  background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: 12, padding: '12px 14px',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{ fontSize: 16, display: 'flex', alignItems: 'center' }}>{item.icon}</span>
                  <div>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 2 }}>{item.label}</p>
                    <p style={{ fontSize: 13, fontWeight: 500 }}>{item.value}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'media' && (
            <motion.div key="media"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            >
              {msgImages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>
                  <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'center' }}><Images size={28} /></div>
                  No shared media yet
                </div>
              ) : (
                <div className="media-grid">
                  {msgImages.map((url, i) => (
                    <motion.div key={i} className="media-item"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => window.open(url)}
                    >
                      <img src={url} alt="" />
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'files' && (
            <motion.div key="files"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.3)', fontSize: 13 }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>📁</div>
              File sharing coming soon
            </motion.div>
          )}
        </AnimatePresence>
      </div>

            {/* Remove friend */}
      <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
      <motion.button
        whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
        onClick={handleRemoveFriend}
        disabled={actionLoading === "remove"}
         style={{
            width: '100%', fontSize: 13, padding: '10px 0',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#ef4444',
            borderRadius: 12,
            boxShadow: 'none',
            cursor: 'pointer',
            fontWeight: 500
          }}
        >
        {actionLoading === "remove" ? "Removing..." : "Remove Friend"}
      </motion.button>
      </div>

      {/* Logout - Reduced intensity red glow */}
      {/* <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
        <motion.button
          whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
          onClick={logout}
          style={{
            width: '100%', fontSize: 13, padding: '10px 0',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#ef4444',
            borderRadius: 12,
            boxShadow: 'none',
            cursor: 'pointer',
            fontWeight: 500
          }}
        >
           Logout
        </motion.button>
      </div> */}
    </motion.div>
  )
}

export default RightSidebar