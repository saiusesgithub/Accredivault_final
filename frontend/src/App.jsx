import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import DocumentUpload from './pages/DocumentUpload';
import Notifications from './pages/Notifications';
import { Toaster } from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { documentAPI } from './services/api';

function NotificationBadge() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const loadNotificationCount = async () => {
      try {
        const summary = await documentAPI.getNotificationSummary();
        setUnreadCount(summary.total_unread || 0);
      } catch (error) {
        console.error('Error loading notification count:', error);
      }
    };

    // Load initial count
    loadNotificationCount();

    // Refresh count every 30 seconds
    const interval = setInterval(loadNotificationCount, 30000);

    return () => clearInterval(interval);
  }, []);

  if (unreadCount === 0) return null;

  return (
    <span style={{
      position: 'absolute',
      top: '-8px',
      right: '-8px',
      background: '#ef4444',
      color: 'white',
      borderRadius: '50%',
      width: '20px',
      height: '20px',
      fontSize: '12px',
      fontWeight: 'bold',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      animation: 'pulse 2s infinite'
    }}>
      {unreadCount > 99 ? '99+' : unreadCount}
    </span>
  );
}

export default function App() {
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = 'http://localhost:5174'; // Redirect to shared landing page
  };

  const user = {
    userId: localStorage.getItem('userId'),
    userRole: localStorage.getItem('userRole'),
    email: localStorage.getItem('userEmail'),
    username: localStorage.getItem('username')
  };

  return (
    <BrowserRouter>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 16 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <div>
            <h1 style={{ margin: 0 }}>AccrediVault Admin</h1>
            {user.username && (
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#6b7280' }}>
                Welcome, {user.username} ({user.userRole})
              </p>
            )}
          </div>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link to="/upload" style={{ 
              textDecoration: 'none', 
              color: '#374151', 
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'all 0.2s ease'
            }}>Upload</Link>
            <Link to="/notifications" style={{ 
              textDecoration: 'none', 
              color: '#374151', 
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'all 0.2s ease',
              position: 'relative'
            }}>
              Notifications
              <NotificationBadge />
            </Link>
            <button
              onClick={handleLogout}
              style={{
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#dc2626';
                e.target.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#ef4444';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Logout
            </button>
          </nav>
        </header>
        <Routes>
          <Route path="/" element={<Navigate to="/upload" replace />} />
          <Route path="/upload" element={<DocumentUpload />} />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      </div>
      <Toaster position="top-right" />
      
      <style>
        {`
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
          }
        `}
      </style>
    </BrowserRouter>
  );
}

