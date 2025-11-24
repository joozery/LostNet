import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import { toast } from "react-toastify";

export default function Notifications() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    loadNotifications();
    // Poll every 5 seconds for new notifications
    const interval = setInterval(loadNotifications, 5000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  const loadNotifications = async () => {
    try {
      const result = await api.notifications.getAll();
      const notifs = result.notifications || result || [];
      setNotifications(notifs);
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notifId) => {
    try {
      await api.notifications.markAsRead(notifId);
      await loadNotifications();
    } catch (err) {
      console.error("Error marking as read:", err);
      toast.error("ไม่สามารถอัพเดทสถานะได้");
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.notifications.markAllAsRead();
      await loadNotifications();
      toast.success("ทำเครื่องหมายอ่านทั้งหมดแล้ว");
    } catch (err) {
      console.error("Error marking all as read:", err);
      toast.error("เกิดข้อผิดพลาด");
    }
  };

  const handleNotificationClick = async (notif) => {
    // ทำเครื่องหมายว่าอ่านแล้ว
    if (!notif.readStatus) {
      await markAsRead(notif.id);
    }

    // นำทางไปหน้าที่เกี่ยวข้อง
    if (notif.type === "claim") {
      navigate("/");
    } else if (notif.type === "message") {
      navigate(`/chat/${notif.chatId}`);
    } else if (notif.type === "post_match") {
      navigate("/");
    }
  };

  const unreadCount = notifications.filter((n) => !n.readStatus).length;

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-red-500 text-center text-lg">
          กรุณาเข้าสู่ระบบเพื่อดูแจ้งเตือน
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 m-0">แจ้งเตือน</h2>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="px-4 py-2 bg-blue-500 text-white border-none rounded-lg cursor-pointer font-semibold text-sm hover:bg-blue-600 transition-colors"
          >
            ทำเครื่องหมายอ่านทั้งหมด ({unreadCount})
          </button>
        )}
      </div>

      {loading && (
        <p className="text-gray-400 text-center py-10">
          กำลังโหลด...
        </p>
      )}

      {!loading && notifications.length === 0 && (
        <div className="text-center py-10 bg-gray-50 rounded-xl border border-gray-200">
          <svg 
            className="w-16 h-16 mx-auto mb-4 text-gray-300" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <p className="text-gray-600">ยังไม่มีแจ้งเตือน</p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {notifications.map((notif) => {
          const isUnread = !notif.readStatus;
          return (
            <div
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              className={`p-4 rounded-xl cursor-pointer transition-all relative hover:shadow-md ${
                isUnread 
                  ? "bg-blue-50 border-2 border-blue-500" 
                  : "bg-white border border-gray-200"
              }`}
            >
              {isUnread && (
                <div className="absolute top-3 right-3 w-2 h-2 bg-blue-500 rounded-full" />
              )}
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className={`m-0 mb-1.5 text-base ${isUnread ? "font-bold" : "font-semibold"} text-gray-900`}>
                    {notif.title}
                  </h3>
                  <p className="m-0 text-gray-600 text-sm leading-relaxed">
                    {notif.message}
                  </p>
                  {notif.type === "claim" && notif.postTitle && (
                    <p className="mt-2 mb-0 text-sm text-gray-400">
                      โพสต์: {notif.postTitle}
                    </p>
                  )}
                </div>
                <div className="text-xs text-gray-400 ml-3 whitespace-nowrap">
                  {new Date(notif.createdAt).toLocaleDateString("th-TH", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
