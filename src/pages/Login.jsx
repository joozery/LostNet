import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }
    try {
      setLoading(true);
      await login(email, password);
      toast.success('เข้าสู่ระบบสำเร็จ!');
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      toast.error(err.message || 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 p-5">
      <div className="grid md:grid-cols-2 max-w-5xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden min-h-[600px]">
        {/* Left Side - Branding */}
        <div className="bg-gradient-to-br from-primary to-accent p-10 md:p-12 flex items-center justify-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full opacity-10">
            <div className="absolute top-[-50%] right-[-50%] w-[200%] h-[200%] bg-gradient-radial from-white/20 to-transparent animate-float"></div>
          </div>
          
          <div className="relative z-10 text-center">
            <img 
              src="/assets/lostnet-mark.png" 
              alt="LostNet" 
              className="w-16 h-16 mx-auto mb-4 drop-shadow-lg" 
            />
            <h1 className="text-4xl font-extrabold mb-3 drop-shadow-md">LostNet</h1>
            <p className="text-sm opacity-95 mb-7 leading-relaxed">
              ระบบช่วยเหลือค้นหาของหายและส่งคืนของที่พบ
            </p>
            <div className="flex flex-col gap-3 text-left">
              <div className="flex items-center gap-3 p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/25 hover:translate-x-1.5 transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span className="text-sm font-medium">ค้นหาของหายได้ง่าย</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/25 hover:translate-x-1.5 transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span className="text-sm font-medium">แชทกับเจ้าของได้ทันที</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/25 hover:translate-x-1.5 transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span className="text-sm font-medium">รับการแจ้งเตือนแบบเรียลไทม์</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="p-10 md:p-12 flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="text-center mb-7">
              <h2 className="text-3xl font-bold text-gray-900 mb-1.5">ยินดีต้อนรับกลับ</h2>
              <p className="text-sm text-gray-500">เข้าสู่ระบบเพื่อใช้งาน LostNet</p>
            </div>

            <form className="flex flex-col gap-5" onSubmit={submit}>
              {/* Email Field */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                  <svg className="text-primary" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  อีเมล
                </label>
                <input
                  className="w-full px-3.5 py-3 border-2 border-gray-200 rounded-xl text-sm bg-white text-gray-900 transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="กรอกอีเมลของคุณ"
                  required
                  disabled={loading}
                />
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                  <svg className="text-primary" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  รหัสผ่าน
                </label>
                <div className="relative flex items-center">
                  <input
                    className="w-full px-3.5 py-3 pr-12 border-2 border-gray-200 rounded-xl text-sm bg-white text-gray-900 transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านของคุณ"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="absolute right-3 bg-transparent border-none text-gray-500 cursor-pointer p-2 flex items-center justify-center rounded-lg hover:bg-gray-50 hover:text-primary transition-all disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full px-3.5 py-3.5 bg-gradient-to-r from-primary to-accent text-white border-none rounded-xl text-base font-semibold cursor-pointer flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/30 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none mt-1"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin-slow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    <span>กำลังเข้าสู่ระบบ...</span>
                  </>
                ) : (
                  <>
                    <span>เข้าสู่ระบบ</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500 m-0">
                ยังไม่มีบัญชี?{' '}
                <Link to="/register" className="text-primary no-underline font-semibold hover:text-accent hover:underline transition-all">
                  สมัครสมาชิก
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
