import { createContext, useContext, useEffect, useState, useCallback } from "react";

const STORAGE_KEY = "zingleee_pending_notifs";
const MUTE_KEY = "zingleee_notif_muted";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notifMuted, setNotifMuted] = useState(
    () => localStorage.getItem(MUTE_KEY) === "true"
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [notifications]);

  const toggleMute = useCallback(() => {
    setNotifMuted((prev) => {
      const next = !prev;
      localStorage.setItem(MUTE_KEY, String(next));
      return next;
    });
  }, []);

  const addNotification = useCallback(
    ({ groupKey, type, title, subtitle, avatar, badge, payload }) => {
      setNotifications((prev) => {
        const existingIndex = groupKey
          ? prev.findIndex((n) => n.groupKey === groupKey)
          : -1;

        if (existingIndex !== -1) {
          const existing = prev[existingIndex];
          const updated = {
            ...existing,
            title,
            subtitle,
            avatar: avatar || existing.avatar,
            count: (existing.count || 1) + 1,
            createdAt: Date.now(),
            payload: payload || existing.payload,
          };
          const rest = prev.filter((_, idx) => idx !== existingIndex);
          return [updated, ...rest];
        }

        const newItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          groupKey: groupKey || null,
          type, // "dm" | "community" | "request" | "friend"
          title,
          subtitle,
          avatar: avatar || null,
          badge,
          count: 1,
          createdAt: Date.now(),
          payload: payload || null,
        };

        return [newItem, ...prev].slice(0, 30);
      });
    },
    []
  );

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const removeByGroupKey = useCallback((groupKey) => {
    if (!groupKey) return;
    setNotifications((prev) => prev.filter((n) => n.groupKey !== groupKey));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount: notifications.length,
        notifMuted,
        toggleMute,
        addNotification,
        removeNotification,
        removeByGroupKey,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);