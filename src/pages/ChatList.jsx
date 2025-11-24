import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

export default function ChatList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [chats, setChats] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    loadChats();
    // Poll every 5 seconds for new messages
    const interval = setInterval(loadChats, 5000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  const loadChats = async () => {
    try {
      const result = await api.chats.getUserChats();
      const chatList = result.chats || result || [];
      setChats(chatList);
    } catch (error) {
      console.error("Error loading chats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 820, margin: "0 auto", padding: 24 }}>
        <p style={{ color: "#ef4444", textAlign: "center" }}>
          กรุณาเข้าสู่ระบบเพื่อดูรายการแชท
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: 24 }}>
      <h2 style={{ marginBottom: 20 }}>รายการแชท</h2>

      {loading && (
        <p style={{ color: "#9ca3af", textAlign: "center" }}>
          กำลังโหลด...
        </p>
      )}

      {!loading && chats.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: 40,
            background: "#f9fafb",
            borderRadius: 12,
            border: "1px solid #e5e7eb",
          }}
        >
          <p style={{ color: "#6b7280", marginBottom: 12 }}>
            ยังไม่มีการสนทนา
          </p>
          <button
            onClick={() => navigate("/")}
            style={{
              padding: "8px 16px",
              background: "#3b82f6",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            ไปหาโพสต์
          </button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {chats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => navigate(`/chat/${chat.id}`)}
            style={{
              padding: 16,
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#3b82f6";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(59, 130, 246, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e5e7eb";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, marginBottom: 6, fontSize: 16, fontWeight: 600 }}>
                  {chat.peerName || "Unknown User"}
                </h3>
                <p
                  style={{
                    margin: 0,
                    color: "#6b7280",
                    fontSize: 14,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {chat.lastMessage || "ยังไม่มีข้อความ"}
                </p>
              </div>
              <div style={{ fontSize: 12, color: "#9ca3af", marginLeft: 12 }}>
                {new Date(chat.updatedAt).toLocaleDateString("th-TH", {
                  month: "short",
                  day: "numeric",
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
