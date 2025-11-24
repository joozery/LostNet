import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import { toast } from "react-toastify";

// ---------- helpers ----------
const CATEGORIES = ["Other", "Electronics", "Wallet/ID/Card", "Clothing", "Keys"];
const LOCATIONS  = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4", "C5", "C6", "C10"];

export default function ReportForm({ mode /* 'lost' | 'found' */ }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState(CATEGORIES[0]);
  const [location, setLocation] = React.useState(LOCATIONS[0]);
  const [description, setDescription] = React.useState("");
  const [contact, setContact] = React.useState("");
  const [imageFile, setImageFile] = React.useState(null);
  const [imagePreview, setImagePreview] = React.useState("");
  const [uploading, setUploading] = React.useState(false);

  const [verifyQuestion, setVerifyQuestion] = React.useState("");
  const [verifyAnswer, setVerifyAnswer] = React.useState("");

  const onPickImage = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImageFile(f);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(f);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("กรุณาเข้าสู่ระบบก่อนโพสต์");
      navigate("/login");
      return;
    }
    if (!title.trim()) {
      toast.error("กรุณากรอกหัวข้อ");
      return;
    }

    try {
      setUploading(true);

      let imageUrl = "";
      if (imageFile) {
        const uploadResult = await api.upload.image(imageFile);
        imageUrl = uploadResult.imageUrl || "";
      }

      const postData = {
        type: mode, // 'lost' | 'found'
        title: title.trim(),
        description: description.trim(),
        category,
        location,
        contact: contact.trim(),
        imageUrl,
        status: "open",
      };

      // Add verification fields for 'found' posts
      if (mode === "found" && verifyQuestion.trim() && verifyAnswer.trim()) {
        postData.verifyQuestion = verifyQuestion.trim();
        // Hash the answer on backend
        postData.verifyAnswerHash = verifyAnswer.trim(); // Backend will hash this
      }

      await api.posts.create(postData);
      toast.success(mode === "lost" ? "บันทึกรายงานของหายเรียบร้อย" : "บันทึกรายงานเจอของเรียบร้อย");
      navigate("/");
    } catch (err) {
      console.error("submit error:", err);
      toast.error("เกิดข้อผิดพลาดในการบันทึกข้อมูล: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h2 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
        {mode === "lost" ? "Report Lost" : "Report Found"}
      </h2>

      <form 
        onSubmit={onSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Item *</label>
          <input
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            placeholder="กระเป๋า, บัตร, โทรศัพท์ ..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={uploading}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select 
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              value={category} 
              onChange={(e)=>setCategory(e.target.value)}
              disabled={uploading}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <select 
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              value={location} 
              onChange={(e)=>setLocation(e.target.value)}
              disabled={uploading}
            >
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <textarea
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
            rows={4}
            placeholder={mode === "lost" ? "จุดที่ทำหาย, ลักษณะเด่น " : "จุดที่พบ, สี/ลาย/รอย "}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={uploading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Contact (Tel. /Line ID/Email)</label>
          <input
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            placeholder="ช่องทางติดต่อกลับ"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            disabled={uploading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={onPickImage}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-all"
            disabled={uploading}
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="preview"
              className="mt-3 w-full max-h-72 object-cover rounded-xl border border-gray-200"
            />
          )}
        </div>

        {/* เฉพาะหน้าเจอของ: ฟิลด์ยืนยันเจ้าของ */}
        {mode === "found" && (
          <div className="grid md:grid-cols-2 gap-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div>
              <label className="block text-sm font-medium text-blue-900 mb-2">Question (ไม่บังคับ)</label>
              <input
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white"
                placeholder="สีลาย, หมายเลข, เครื่องหมายเฉพาะ"
                value={verifyQuestion}
                onChange={(e) => setVerifyQuestion(e.target.value)}
                disabled={uploading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-900 mb-2">Answer (ไม่บังคับ)</label>
              <input
                type="password"
                className="w-full px-4 py-2.5 border border-blue-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white"
                value={verifyAnswer}
                onChange={(e) => setVerifyAnswer(e.target.value)}
                disabled={uploading}
              />
            </div>
          </div>
        )}

        <div className="flex justify-center pt-2">
          <button
            type="submit"
            disabled={uploading}
            className="px-8 py-3 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:-translate-y-1 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {uploading ? "กำลังบันทึก..." : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
