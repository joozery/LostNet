import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Board from './pages/Board';
import ReportLost from './pages/ReportLost';
import ReportFound from './pages/ReportFound';
import ChatRoom from "./pages/ChatRoom";
import ChatList from "./pages/ChatList";
import Notifications from './pages/Notifications';
import Login from './pages/Login';
import Register from './pages/Register';
import EditPost from './pages/EditPost';
import NotificationBell from './components/NotificationBell';
import { useAuth } from './contexts/AuthContext';

export default function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const doLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-5 py-3 gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 no-underline text-gray-900 font-bold text-xl hover:-translate-y-0.5 transition-transform">
            <img src="/assets/lostnet-mark.png" alt="LostNet" className="w-8 h-8 object-contain" />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">LostNet</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2 flex-1 justify-center">
            <Link to="/" className="flex items-center gap-1.5 px-4 py-2 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50 hover:text-primary hover:-translate-y-0.5 transition-all">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Home</span>
            </Link>
            <Link to="/report-lost" className="flex items-center gap-1.5 px-4 py-2 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50 hover:text-primary hover:-translate-y-0.5 transition-all">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>Report Lost</span>
            </Link>
            <Link to="/report-found" className="flex items-center gap-1.5 px-4 py-2 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50 hover:text-primary hover:-translate-y-0.5 transition-all">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>Report Found</span>
            </Link>
            {user && (
              <Link to="/chats" className="flex items-center gap-1.5 px-4 py-2 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50 hover:text-primary hover:-translate-y-0.5 transition-all">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>Messages</span>
              </Link>
            )}
          </nav>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <NotificationBell />
                <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:flex flex-col">
                    <span className="text-sm font-semibold text-gray-900 max-w-[150px] overflow-hidden text-ellipsis whitespace-nowrap">
                      {user.displayName || user.email}
                    </span>
                  </div>
                </div>
                <button 
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-transparent text-gray-500 border-2 border-gray-200 rounded-lg font-medium text-sm cursor-pointer hover:bg-red-50 hover:border-danger hover:text-danger transition-all" 
                  onClick={doLogout}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-5 py-2.5 bg-transparent text-gray-900 border-2 border-gray-200 rounded-lg font-semibold text-sm no-underline flex items-center justify-center hover:bg-gray-50 hover:border-primary hover:text-primary transition-all">
                  Login
                </Link>
                <Link to="/register" className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white border-none rounded-lg font-semibold text-sm no-underline flex items-center justify-center hover:-translate-y-0.5 hover:shadow-lg transition-all shadow-primary/20">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden bg-transparent border-none text-gray-900 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors" 
            onClick={() => {
              const nav = document.querySelector('.mobile-nav');
              nav?.classList.toggle('hidden');
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
        
        {/* Mobile Navigation */}
        <nav className="mobile-nav hidden md:hidden flex-col items-stretch px-4 py-4 bg-white shadow-lg">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Home</span>
          </Link>
          <Link to="/report-lost" className="flex items-center gap-3 px-4 py-3 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>Report Lost</span>
          </Link>
          <Link to="/report-found" className="flex items-center gap-3 px-4 py-3 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>Report Found</span>
          </Link>
          {user && (
            <Link to="/chats" className="flex items-center gap-3 px-4 py-3 no-underline text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-50">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span>Messages</span>
            </Link>
          )}
        </nav>
      </header>

      {/* ROUTES */}
      <main className="min-h-[calc(100vh-80px)]">
        <Routes>
          <Route path="/" element={<Board />} />
          <Route path="/report-lost" element={<ReportLost />} />
          <Route path="/report-found" element={<ReportFound />} />
          <Route path="/chats" element={<ChatList />} />
          <Route path="/chat/:chatId" element={<ChatRoom />} />
          <Route path="/edit-post/:postId" element={<EditPost />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
        <ToastContainer position="top-center" />
      </main>
    </div>
  );
}
