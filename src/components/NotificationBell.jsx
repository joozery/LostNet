import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

export default function NotificationBell() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    const loadUnreadCount = async () => {
      try {
        const result = await api.notifications.getAll();
        const notifications = result.notifications || result || [];
        const unread = notifications.filter(n => !n.readStatus);
        setUnreadCount(unread.length);
      } catch (error) {
        console.error("Error loading notification count:", error);
        setUnreadCount(0);
      }
    };

    loadUnreadCount();
    // Poll every 10 seconds for new notifications
    const interval = setInterval(loadUnreadCount, 10000);
    return () => clearInterval(interval);
  }, [user]);

  if (!user) return null;

  return (
    <Link
      to="/notifications"
      className="relative flex items-center justify-center no-underline text-gray-700 p-2.5 rounded-lg hover:bg-gray-100 hover:scale-105 transition-all"
    >
      {/* Bell Icon */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>

      {/* Badge */}
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 bg-red-500 text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] h-[18px] flex items-center justify-center border-2 border-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );
}
