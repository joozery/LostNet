import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

export default function EditPost() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [post, setPost] = React.useState(null);
  const [formData, setFormData] = React.useState({
    title: "",
    description: "",
    category: "",
    location: "",
    contactInfo: "",
    status: "open",
  });
  const [imageFile, setImageFile] = React.useState(null);
  const [imagePreview, setImagePreview] = React.useState("");

  React.useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    loadPost();
  }, [postId, user]);

  const loadPost = async () => {
    try {
      const result = await api.posts.getById(postId);
      const postData = result.post || result;

      if (postData.ownerId !== user.id) {
        toast.error("คุณไม่มีสิทธิ์แก้ไขโพสต์นี้");
        navigate("/");
        return;
      }

      setPost(postData);
      setFormData({
        title: postData.title || "",
        description: postData.description || "",
        category: postData.category || "",
        location: postData.location || "",
        contactInfo: postData.contactInfo || "",
        status: postData.status || "open",
      });
      setImagePreview(postData.imageUrl || "");
      setLoading(false);
    } catch (error) {
      console.error("Load post error:", error);
      toast.error("ไม่สามารถโหลดโพสต์ได้");
      navigate("/");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("กรุณากรอกชื่อเรื่อง");
      return;
    }

    setSaving(true);
    try {
      let imageUrl = post.imageUrl;

      // Upload new image if changed
      if (imageFile) {
        const uploadResult = await api.upload.image(imageFile);
        imageUrl = uploadResult.imageUrl;
      }

      // Update post
      await api.posts.update(postId, {
        ...formData,
        imageUrl,
      });

      toast.success("แก้ไขโพสต์สำเร็จ! 🎉");
      navigate("/");
    } catch (error) {
      console.error("Update post error:", error);
      toast.error("แก้ไขโพสต์ไม่สำเร็จ: " + (error.message || "เกิดข้อผิดพลาด"));
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-red-500 text-center text-lg">
          กรุณาเข้าสู่ระบบเพื่อแก้ไขโพสต์
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-gray-400 text-center text-lg">
          กำลังโหลด...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          ← กลับ
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          ✏️ แก้ไขโพสต์
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* รูปภาพ */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              รูปภาพ
            </label>
            {imagePreview && (
              <div className="mb-3 w-full max-w-md aspect-video overflow-hidden rounded-lg border border-gray-300">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90"
            />
            <p className="text-xs text-gray-500 mt-1">
              เลือกรูปใหม่เพื่อเปลี่ยนรูปภาพ (หากไม่เลือกจะใช้รูปเดิม)
            </p>
          </div>

          {/* ชื่อเรื่อง */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              ชื่อเรื่อง <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              placeholder="เช่น กระเป๋าเงินสีดำ"
            />
          </div>

          {/* รายละเอียด */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              รายละเอียด
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none"
              placeholder="อธิบายรายละเอียดเพิ่มเติม..."
            />
          </div>

          {/* หมวดหมู่ */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              หมวดหมู่
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
            >
              <option value="">-- เลือกหมวดหมู่ --</option>
              <option value="wallet">กระเป๋าเงิน</option>
              <option value="phone">โทรศัพท์</option>
              <option value="bag">กระเป๋า</option>
              <option value="keys">กุญแจ</option>
              <option value="documents">เอกสาร</option>
              <option value="accessories">อุปกรณ์เสริม</option>
              <option value="other">อื่นๆ</option>
            </select>
          </div>

          {/* สถานที่ */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              สถานที่
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              placeholder="เช่น หอสมุด ชั้น 2"
            />
          </div>

          {/* ข้อมูลติดต่อ */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              ข้อมูลติดต่อ
            </label>
            <input
              type="text"
              name="contactInfo"
              value={formData.contactInfo}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              placeholder="เช่น เบอร์โทร, Line ID"
            />
          </div>

          {/* สถานะ */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              สถานะ
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
            >
              <option value="open">เปิด (Open)</option>
              <option value="closed">ปิด (Closed)</option>
            </select>
          </div>

          {/* ปุ่มบันทึก */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {saving ? "กำลังบันทึก..." : "💾 บันทึกการแก้ไข"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

