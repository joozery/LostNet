import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

export default function ChatRoom() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [messages, setMessages] = React.useState([]);
  const [newMessage, setNewMessage] = React.useState("");
  const [otherUserName, setOtherUserName] = React.useState("");
  const [chatInfo, setChatInfo] = React.useState(null);
  const [claim, setClaim] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [sending, setSending] = React.useState(false);
  const [claimLoading, setClaimLoading] = React.useState(false);
  const messagesEndRef = React.useRef(null);
  const inputRef = React.useRef(null);

  // Load messages and claim status
  React.useEffect(() => {
    if (!chatId || !user) return;

    loadMessages();
    loadClaim();
    // Poll every 2 seconds for new messages and claim status
    const interval = setInterval(() => {
      loadMessages();
      loadClaim();
    }, 2000);
    return () => clearInterval(interval);
  }, [chatId, user]);

  const loadMessages = async () => {
    try {
      const result = await api.chats.getMessages(chatId);
      const msgs = result.messages || result || [];
      setMessages(msgs);
      
      // Save chat info (post details)
      if (result.chat) {
        setChatInfo(result.chat);
      }
      
      setLoading(false);
      
      // Extract other user name from first message if available
      if (msgs.length > 0 && !otherUserName) {
        const otherMsg = msgs.find(m => m.senderId !== user?.id);
        if (otherMsg) {
          setOtherUserName(otherMsg.senderName || "User");
        }
      }
    } catch (error) {
      console.error("Error loading messages:", error);
      setLoading(false);
    }
  };

  const loadClaim = async () => {
    if (!chatInfo?.id) {
      console.log('⚠️ Skipping loadClaim: chatInfo.id not available yet');
      return;
    }
    try {
      console.log('🔍 Loading claim for chatId:', chatInfo.id);
      const result = await api.claims.getByChatId(chatInfo.id);
      console.log('✅ Claim loaded:', result.claim);
      setClaim(result.claim);
    } catch (error) {
      console.error("Error loading claim:", error);
    }
  };

  const handleCreateClaim = async () => {
    if (!chatInfo) {
      toast.error("ไม่พบข้อมูลแชท");
      return;
    }
    console.log('🔍 Creating claim with:', { chatId: chatInfo.id, postId: chatInfo.postId });
    setClaimLoading(true);
    try {
      const result = await api.claims.create(chatInfo.id, chatInfo.postId, null);
      console.log('✅ Claim created:', result.claim);
      setClaim(result.claim);
      toast.success("สร้างคำขอยืนยันแล้ว");
    } catch (error) {
      console.error("Create claim error:", error);
      console.error("Error details:", error.message);
      toast.error("ไม่สามารถสร้างคำขอได้: " + error.message);
    } finally {
      setClaimLoading(false);
    }
  };

  const handleConfirmClaim = async () => {
    if (!claim) return;
    setClaimLoading(true);
    try {
      const result = await api.claims.confirm(claim.id);
      setClaim(result.claim);
      if (result.status === 'confirmed') {
        toast.success("🎉 ยืนยันสำเร็จ! โพสต์ถูกปิดแล้ว");
        setTimeout(() => navigate('/'), 2000);
      } else {
        toast.success("ยืนยันแล้ว รอการยืนยันจากอีกฝ่าย");
      }
    } catch (error) {
      console.error("Confirm claim error:", error);
      toast.error("ไม่สามารถยืนยันได้");
    } finally {
      setClaimLoading(false);
    }
  };

  // Scroll to bottom when new messages arrive
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("กรุณาเข้าสู่ระบบ");
      navigate("/login");
      return;
    }
    if (!newMessage.trim()) return;

    const messageText = newMessage.trim();
    setNewMessage("");
    setSending(true);

    try {
      await api.chats.sendMessage(chatId, messageText);
      inputRef.current?.focus();
      // Reload messages immediately
      loadMessages();
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("ส่งข้อความไม่สำเร็จ");
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-red-500 text-center text-lg">
          กรุณาเข้าสู่ระบบเพื่อใช้งานแชท
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-4">
        <button
          onClick={() => navigate("/chats")}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          ← กลับ
        </button>
      </div>

      {/* Post Info Card */}
      {chatInfo && (
        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
              chatInfo.postType === "found" ? "bg-indigo-600 text-white" : "bg-green-600 text-white"
            }`}>
              {chatInfo.postType === "found" ? "เจอของ" : "ของหาย"}
            </span>
            <span className="text-xs text-gray-600">#{chatInfo.postRef}</span>
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            📦 กำลังสนทนาเกี่ยวกับ: {chatInfo.postTitle}
          </h3>
        </div>
      )}

      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        💬 แชทกับ {otherUserName || "กำลังโหลด..."}
      </h2>
      <p className="text-gray-600 text-sm mb-4">
        {otherUserName
          ? `กำลังสนทนากับ ${otherUserName}`
          : "กำลังโหลดข้อมูลผู้ใช้..."}
      </p>

      {/* Claim/Found Buttons */}
      {chatInfo && (
        <div className="mb-4 p-4 bg-white border border-gray-200 rounded-xl">
          {!claim && (
            <div>
              <p className="text-sm text-gray-600 mb-3">
                💡 หากคุณและอีกฝ่ายตกลงกันแล้ว กรุณากดปุ่มด้านล่างเพื่อยืนยันการคืนของ
              </p>
              <button
                onClick={handleCreateClaim}
                disabled={claimLoading}
                className="w-full px-4 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {claimLoading ? "กำลังสร้าง..." : "✅ ยืนยันว่าพบเจ้าของ/ผู้พบของแล้ว"}
              </button>
            </div>
          )}

          {claim && claim.status === 'pending' && (
            <div>
              <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm font-semibold text-yellow-800 mb-1">
                  ⏳ รอการยืนยัน
                </p>
                <p className="text-xs text-yellow-700">
                  {claim.ownerConfirmed && !claim.claimerConfirmed && "เจ้าของยืนยันแล้ว รอผู้พบของยืนยัน"}
                  {!claim.ownerConfirmed && claim.claimerConfirmed && "ผู้พบของยืนยันแล้ว รอเจ้าของยืนยัน"}
                  {!claim.ownerConfirmed && !claim.claimerConfirmed && "รอการยืนยันจากทั้งสองฝ่าย"}
                </p>
              </div>

              {((user.id === claim.ownerId && !claim.ownerConfirmed) ||
                (user.id === claim.claimerId && !claim.claimerConfirmed)) && (
                <button
                  onClick={handleConfirmClaim}
                  disabled={claimLoading}
                  className="w-full px-4 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                >
                  {claimLoading ? "กำลังยืนยัน..." : "✅ ยืนยันการคืนของ"}
                </button>
              )}

              {((user.id === claim.ownerId && claim.ownerConfirmed) ||
                (user.id === claim.claimerId && claim.claimerConfirmed)) && (
                <div className="text-center p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-semibold text-green-800">
                    ✅ คุณยืนยันแล้ว รอการยืนยันจากอีกฝ่าย
                  </p>
                </div>
              )}
            </div>
          )}

          {claim && claim.status === 'confirmed' && (
            <div className="text-center p-4 bg-green-100 border-2 border-green-500 rounded-lg">
              <p className="text-lg font-bold text-green-800 mb-1">
                🎉 การคืนของเสร็จสมบูรณ์!
              </p>
              <p className="text-sm text-green-700">
                ทั้งสองฝ่ายยืนยันแล้ว โพสต์ถูกปิดแล้ว
              </p>
            </div>
          )}
        </div>
      )}

      {/* Messages Container */}
      <div className="border border-gray-200 rounded-xl bg-gray-50 p-4 h-[450px] overflow-y-auto mb-4 flex flex-col">
        {loading && (
          <p className="text-gray-400 text-center py-10">
            กำลังโหลดข้อความ...
          </p>
        )}

        {!loading && messages.length === 0 && (
          <p className="text-gray-400 text-center py-10">
            ยังไม่มีข้อความ เริ่มต้นการสนทนากันเลย!
          </p>
        )}

        {messages.map((msg) => {
          const isMe = msg.senderId === user?.id;
          return (
            <div
              key={msg.id}
              className={`flex mb-3 ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] p-3 rounded-lg shadow-sm ${
                  isMe
                    ? "bg-primary text-white"
                    : "bg-white text-gray-900 border border-gray-200"
                }`}
              >
                {!isMe && (
                  <div className="text-xs opacity-80 mb-1 font-semibold">
                    {msg.senderName || "User"}
                  </div>
                )}
                <div className="break-words">{msg.message}</div>
                <div
                  className={`text-[10px] opacity-70 mt-1 ${
                    isMe ? "text-right" : "text-left"
                  }`}
                >
                  {new Date(msg.createdAt).toLocaleTimeString("th-TH", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Send Form */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="พิมพ์ข้อความ..."
          disabled={sending}
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
        />
        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {sending ? "กำลังส่ง..." : "ส่ง"}
        </button>
      </form>
    </div>
  );
}
