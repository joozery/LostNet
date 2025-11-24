import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('รหัสผ่านไม่ตรงกัน');
      return;
    }
    if (password.length < 6) {
      toast.error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    try {
      setLoading(true);
      await register(name, email, password, phone);
      toast.success('สมัครสมาชิกสำเร็จ!');
      navigate('/');
    } catch (err) {
      console.error('Register error:', err);
      toast.error(err.message || 'สมัครสมาชิกไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 p-5">
      <div className="grid md:grid-cols-2 max-w-5xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden min-h-[600px]">
        {/* Left Side - Branding */}
        <div className="bg-gradient-to-br from-accent to-primary p-10 md:p-12 flex items-center justify-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full opacity-10">
            <div className="absolute top-[-50%] right-[-50%] w-[200%] h-[200%] bg-gradient-radial from-white/20 to-transparent animate-float"></div>
          </div>
          
          <div className="relative z-10 text-center">
            <img 
              src="/assets/lostnet-mark.png" 
              alt="LostNet" 
              className="w-16 h-16 mx-auto mb-4 drop-shadow-lg" 
            />
            <h1 className="text-4xl font-extrabold mb-3 drop-shadow-md">เข้าร่วม LostNet</h1>
            <p className="text-sm opacity-95 mb-7 leading-relaxed">
              สร้างบัญชีเพื่อเริ่มใช้งานระบบช่วยเหลือของหายและพบ
            </p>
            <div className="flex flex-col gap-3 text-left">
              <div className="flex items-center gap-3 p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/25 hover:translate-x-1.5 transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span className="text-sm font-medium">สมัครฟรี ใช้งานง่าย</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/25 hover:translate-x-1.5 transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span className="text-sm font-medium">ปลอดภัยและเชื่อถือได้</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/25 hover:translate-x-1.5 transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="text-sm font-medium">ใช้เวลาไม่ถึง 1 นาที</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Register Form */}
        <div className="p-10 md:p-12 flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="text-center mb-7">
              <h2 className="text-3xl font-bold text-gray-900 mb-1.5">สร้างบัญชีใหม่</h2>
              <p className="text-sm text-gray-500">กรอกข้อมูลเพื่อสมัครสมาชิก</p>
            </div>

            <form className="flex flex-col gap-4" onSubmit={submit}>
              {/* Name Field */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                  <svg className="text-primary" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  ชื่อ-นามสกุล
                </label>
                <input
                  className="w-full px-3.5 py-2.5 border-2 border-gray-200 rounded-xl text-sm bg-white text-gray-900 transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="กรอกชื่อ-นามสกุลของคุณ"
                  required
                  disabled={loading}
                />
              </div>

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
                  className="w-full px-3.5 py-2.5 border-2 border-gray-200 rounded-xl text-sm bg-white text-gray-900 transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="กรอกอีเมลของคุณ"
                  required
                  disabled={loading}
                />
              </div>

              {/* Phone Field */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                  <svg className="text-primary" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  เบอร์โทร (ไม่บังคับ)
                </label>
                <input
                  className="w-full px-3.5 py-2.5 border-2 border-gray-200 rounded-xl text-sm bg-white text-gray-900 transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="กรอกเบอร์โทรของคุณ"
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
                    className="w-full px-3.5 py-2.5 pr-12 border-2 border-gray-200 rounded-xl text-sm bg-white text-gray-900 transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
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

              {/* Confirm Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                  <svg className="text-primary" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  ยืนยันรหัสผ่าน
                </label>
                <input
                  className="w-full px-3.5 py-2.5 border-2 border-gray-200 rounded-xl text-sm bg-white text-gray-900 transition-all outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  required
                  disabled={loading}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full px-3.5 py-3 bg-gradient-to-r from-accent to-primary text-white border-none rounded-xl text-base font-semibold cursor-pointer flex items-center justify-center gap-2 transition-all shadow-lg shadow-accent/30 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none mt-1"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin-slow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    <span>กำลังสมัครสมาชิก...</span>
                  </>
                ) : (
                  <>
                    <span>สมัครสมาชิก</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-5 text-center">
              <p className="text-sm text-gray-500 m-0">
                มีบัญชีอยู่แล้ว?{' '}
                <Link to="/login" className="text-primary no-underline font-semibold hover:text-accent hover:underline transition-all">
                  เข้าสู่ระบบ
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
