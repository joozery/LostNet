import * as React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import PostCard from "../components/PostCard";

function toThaiDate(ms) {
  if (!ms) return "-";
  const d = new Date(ms);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function Board() {
  const { user } = useAuth();
  const [posts, setPosts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  // Filters
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [type, setType] = React.useState("All"); // lost / found
  const [status, setStatus] = React.useState("Any"); // open / claimed / closed
  const [location, setLocation] = React.useState("Anywhere");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");
  const [onlyMine, setOnlyMine] = React.useState(false);

  // Fetch posts from API
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const filters = {
        search: search || undefined,
        category: category !== "All" ? category : undefined,
        type: type !== "All" ? type : undefined,
        status: status !== "Any" ? status : undefined,
        location: location !== "Anywhere" ? location : undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        onlyMine: onlyMine ? "true" : undefined,
      };

      const result = await api.posts.getAll(filters);
      setPosts(result.posts || result || []);
    } catch (err) {
      console.error("Error fetching posts:", err);
      setError(err.message);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and filter changes
  React.useEffect(() => {
    fetchPosts();
  }, [search, category, type, status, location, fromDate, toDate, onlyMine]);

  const clearFilter = () => {
    setSearch("");
    setCategory("All");
    setType("All");
    setStatus("Any");
    setLocation("Anywhere");
    setFromDate("");
    setToDate("");
    setOnlyMine(false);
  };

  const stats = React.useMemo(() => {
    const lost = posts.filter((p) => p.type === "lost").length;
    const found = posts.filter((p) => p.type === "found").length;
    const resolved = posts.filter((p) => ["claimed", "closed"].includes(p.status)).length;
    return {
      total: posts.length,
      lost,
      found,
      resolved,
    };
  }, [posts]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Clean Compact Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-white py-8 md:py-12">
        {/* Subtle Background */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Left: Content */}
            <div className="flex-1 space-y-4">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 text-xs font-medium text-primary">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
                <span>LostNet • ระบบตามหาสิ่งของ</span>
              </div>

              {/* Heading */}
              <div>
                <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-2 text-gray-900">
                  หาของหาย ง่ายกว่าเดิม
                </h1>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                  เชื่อมโยงผู้ทำของหายกับผู้พบของ ด้วยระบบแชทและแจ้งเตือนแบบเรียลไทม์
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-3 pt-2">
                <Link 
                  to="/report-lost" 
                  className="group px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all no-underline flex items-center gap-2 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  แจ้งของหาย
                </Link>
                <Link 
                  to="/report-found" 
                  className="px-5 py-2.5 bg-white text-gray-700 font-semibold rounded-xl border-2 border-gray-200 hover:border-primary hover:text-primary hover:-translate-y-0.5 transition-all no-underline flex items-center gap-2 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  แจ้งเจอของ
                </Link>
              </div>
            </div>

            {/* Right: Stats */}
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              <div className="bg-white/80 backdrop-blur-md border border-gray-200 rounded-xl p-3 text-center hover:bg-white hover:shadow-md transition-all min-w-[100px]">
                <div className="text-2xl font-bold mb-0.5 text-gray-900">{stats.total}</div>
                <div className="text-xs text-gray-600">ทั้งหมด</div>
              </div>
              <div className="bg-white/80 backdrop-blur-md border border-red-200 rounded-xl p-3 text-center hover:bg-white hover:shadow-md transition-all min-w-[100px]">
                <div className="text-2xl font-bold mb-0.5 text-red-600">{stats.lost}</div>
                <div className="text-xs text-gray-600">ของหาย</div>
              </div>
              <div className="bg-white/80 backdrop-blur-md border border-green-200 rounded-xl p-3 text-center hover:bg-white hover:shadow-md transition-all min-w-[100px]">
                <div className="text-2xl font-bold mb-0.5 text-green-600">{stats.found}</div>
                <div className="text-xs text-gray-600">เจอของ</div>
              </div>
              <div className="bg-white/80 backdrop-blur-md border border-yellow-200 rounded-xl p-3 text-center hover:bg-white hover:shadow-md transition-all min-w-[100px]">
                <div className="text-2xl font-bold mb-0.5 text-yellow-600">{stats.resolved}</div>
                <div className="text-xs text-gray-600">ส่งคืนแล้ว</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Filters Section */}
      <section className="max-w-7xl mx-auto px-6 -mt-6 pb-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-4">
          {/* Filter Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              ค้นหาและกรอง
            </h2>
            <button 
              onClick={clearFilter}
              className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              ล้างตัวกรอง
            </button>
          </div>

          {/* Type Filter Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            {[
              { value: "All", label: "ทั้งหมด", icon: "M4 6h16M4 12h16M4 18h16" },
              { value: "lost", label: "ของหาย", icon: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
              { value: "found", label: "เจอของ", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setType(tab.value)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-xs whitespace-nowrap transition-all ${
                  type === tab.value
                    ? "bg-gradient-to-r from-primary to-accent text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อ คำอธิบาย หมายเลขอ้างอิง..."
                className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm text-gray-900 placeholder-gray-400"
              />
            </div>
          </div>

          {/* Filter Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">หมวดหมู่</label>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm text-gray-900 bg-white"
              >
                {["All", "Electronics", "Wallet/ID/Card", "Clothing", "Keys", "Other"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">สถานะ</label>
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm text-gray-900 bg-white"
              >
                {["Any", "open", "claimed", "closed"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">สถานที่</label>
              <select 
                value={location} 
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm text-gray-900 bg-white"
              >
                {["Anywhere", "A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4", "C5", "C6", "C10"].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">วันที่เริ่ม</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm text-gray-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">ถึงวันที่</label>
              <input 
                type="date" 
                value={toDate} 
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-sm text-gray-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">ตัวเลือก</label>
              <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:border-primary transition-all cursor-pointer bg-white h-[38px]">
                <input
                  type="checkbox"
                  checked={onlyMine}
                  onChange={() => setOnlyMine((prev) => !prev)}
                  className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-2 focus:ring-primary/20 cursor-pointer"
                />
                <span className="text-xs font-medium text-gray-700 whitespace-nowrap">โพสต์ของฉัน</span>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Posts Section */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 bg-gradient-to-b from-primary to-accent rounded-full"></div>
              <div>
                <p className="text-sm text-gray-500 font-medium">รายการ</p>
                <h2 className="text-3xl font-bold text-gray-900">โพสต์ล่าสุด</h2>
              </div>
            </div>
          </div>
          <div className="bg-white px-5 py-2.5 rounded-xl border border-gray-200 shadow-sm">
            <span className="text-sm text-gray-600">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  กำลังโหลด...
                </span>
              ) : (
                <><span className="font-bold text-gray-900">{posts.length}</span> รายการ</>
              )}
            </span>
          </div>
        </div>

        {/* Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading && (
            <div className="col-span-full flex flex-col items-center justify-center py-20">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="mt-6 text-gray-600 font-medium">กำลังโหลดข้อมูล...</p>
            </div>
          )}

          {error && (
            <div className="col-span-full bg-red-50 border-2 border-red-200 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-xl font-semibold text-gray-900 mb-2">เกิดข้อผิดพลาด</p>
              <p className="text-gray-600 mb-1">{error}</p>
              <p className="text-sm text-gray-500">กรุณาตรวจสอบการเชื่อมต่อ Backend และลองอีกครั้ง</p>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="col-span-full bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-xl font-semibold text-gray-900 mb-2">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
              <p className="text-gray-600 mb-4">ลองปรับตัวกรองหรือเปลี่ยนคำค้นหา</p>
              <button 
                onClick={clearFilter}
                className="px-6 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-colors"
              >
                ล้างตัวกรอง
              </button>
            </div>
          )}

          {!loading && !error && posts.map((p) => (
            <PostCard key={p.id} post={p} dateLabel={toThaiDate(p.createdAt)} onRefresh={fetchPosts} />
          ))}
        </div>
      </section>
    </div>
  );
}
