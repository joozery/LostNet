import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

// ---------- utils ----------
function msToThaiDate(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  const dd = `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}/${d.getFullYear() + 543}`;
  return dd;
}

// ---------- component ----------
export default function PostCard({ post, onRefresh }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isMyPost = !!(user && post.ownerId === user.id);
  const canClaim = post?.type === "found" && post?.status === "open" && user && user.id !== post.ownerId;
  const canChat = !!user && !isMyPost; 

  // ---------- Chat ----------
  const [chatLoading, setChatLoading] = React.useState(false);
  
  const handleChat = async () => {
    if (!user) {
      toast.error("กรุณาเข้าสู่ระบบก่อนใช้งานแชท");
      navigate("/login");
      return;
    }
    const peerId = post.ownerId;
    if (!peerId) {
      toast.error("ไม่พบเจ้าของโพสต์");
      console.error("Post data:", post);
      return;
    }
    if (user.id === peerId) {
      toast.warning("ไม่สามารถแชทกับตัวเองได้");
      return;
    }
    
    setChatLoading(true);
    try {
      const result = await api.chats.getOrCreate({
        peerId: peerId,
        postId: post.id,
        postTitle: post.title,
        postRef: post.ref,
      });
      const chatId = result.chatId;
      navigate(`/chat/${chatId}`);
    } catch (err) {
      console.error("open chat error:", err);
      toast.error("ไม่สามารถเปิดแชทได้: " + err.message);
    } finally {
      setChatLoading(false);
    }
  };

  // ---------- Claim ----------
  const handleClaim = async () => {
    if (!user) {
      toast.error("กรุณาเข้าสู่ระบบก่อนส่งคำขอรับคืน");
      return;
    }
    if (user.id === post.ownerId) {
      toast.warning("ไม่สามารถขอรับคืนโพสต์ของตัวเองได้");
      return;
    }
    try {
      await api.posts.claim(post.id, {
        contact: user.email || "",
      });
      toast.success("ส่งคำขอรับคืนเรียบร้อยแล้ว!");
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("claim error:", err);
      toast.error("เกิดข้อผิดพลาดในการส่งคำขอรับคืน");
    }
  };

  // กำหนด status styles
  const statusColors = {
    open: "bg-green-100 text-green-800 border-green-200",
    claimed: "bg-yellow-100 text-yellow-800 border-yellow-200",
    closed: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all">
      {/* ภาพ */}
      {post.imageUrl && (
        <div className="w-full aspect-video overflow-hidden">
          <img
            src={post.imageUrl}
            alt={post.title || "image"}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* เนื้อหา */}
      <div className="p-4">
        {/* header: type badge + status + ref + date */}
        <div className="flex items-center gap-2.5 mb-2 flex-wrap">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            post.type === "found" ? "bg-indigo-600 text-white" : "bg-green-600 text-white"
          }`}>
            {post.type === "found" ? "found" : "lost"}
          </span>

          <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${
            statusColors[post.status] || statusColors.open
          }`}>
            {post.status}
          </span>

          <span className="text-xs text-gray-500">#{post.ref}</span>
          <span className="ml-auto text-xs text-gray-500">
            Date: {msToThaiDate(post.createdAt)}
          </span>
        </div>

        {/* ชื่อเรื่อง */}
        <h3 className="text-lg font-bold text-gray-900 mb-2">
          {post.title}
        </h3>

        {/* รายละเอียดสั้น */}
        {post.description && (
          <p className="text-gray-600 text-sm mb-2 line-clamp-3">
            {post.description}
          </p>
        )}

        {/* หมวดหมู่ จุด */}
        <div className="text-sm text-gray-600 mb-3">
          Category: <b>{post.category || "-"}</b> &nbsp; Location: <b>{post.location || "-"}</b>
        </div>

        {/* แถวปุ่ม */}
        <div className="flex items-center gap-2 justify-between">
          <div className="flex gap-2 items-center flex-wrap">
            {/* ปุ่ม Edit (เฉพาะเจ้าของ) */}
            {isMyPost && post.status === 'open' && (
              <button
                onClick={() => navigate(`/edit-post/${post.id}`)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 transition-colors"
              >
                ✏️ แก้ไข
              </button>
            )}

            {/* ขอรับคืน: เฉพาะ found + open + ไม่ใช่เจ้าของ */}
            {canClaim && (
              <button
                onClick={handleClaim}
                className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
                title="ส่งคำขอรับคืนไปยังเจ้าของโพสต์"
              >
                Claim
              </button>
            )}

            {/* แชท: ผู้ชมที่ไม่ใช่เจ้าของและล็อกอินแล้ว */}
            {canChat && (
              <button
                onClick={handleChat}
                disabled={chatLoading}
                className="px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-wait"
              >
                {chatLoading ? "กำลังเปิด..." : "Chat"}
              </button>
            )}
          </div>

          {/* ช่องทางติดต่อเจ้าของ (โชว์เสมอถ้ามีค่า) */}
          {post.contact && (
            <div className="text-xs text-gray-600">
              Contact: <b>{post.contact}</b>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
