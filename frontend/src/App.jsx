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
    <span className="absolute -top-2 -right-2 bg-error-500 text-white rounded-full w-5 h-5 text-xs font-bold flex items-center justify-center animate-pulse">
      {unreadCount > 99 ? '99+' : unreadCount}
    </span>
  );
}

export default function App() {
  const [user, setUser] = useState({
    userId: '',
    userRole: '',
    email: '',
    username: ''
  });

  // Initialize admin user data on app load
  useEffect(() => {
    const initializeAdminUser = () => {
      // Check if user data already exists
      const existingUserId = localStorage.getItem('userId');
      const existingUserRole = localStorage.getItem('userRole');
      
      if (!existingUserId || existingUserRole !== 'ADMIN') {
        // Set default admin credentials
        const adminData = {
          userId: 'admin123',
          userRole: 'ADMIN',
          userEmail: 'admin@university.edu',
          username: 'Admin User'
        };
        
        // Store in localStorage
        localStorage.setItem('userId', adminData.userId);
        localStorage.setItem('userRole', adminData.userRole);
        localStorage.setItem('userEmail', adminData.userEmail);
        localStorage.setItem('username', adminData.username);
        
        console.log('Admin user initialized:', adminData);
      }
      
      // Update state with current user data
      setUser({
        userId: localStorage.getItem('userId'),
        userRole: localStorage.getItem('userRole'),
        email: localStorage.getItem('userEmail'),
        username: localStorage.getItem('username')
      });
    };

    initializeAdminUser();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = 'http://localhost:5174'; // Redirect to shared landing page
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">AccrediVault</h1>
                  {user.username && (
                    <p className="text-sm text-gray-500">
                      Welcome, {user.username} • {user.userRole}
                    </p>
                  )}
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex items-center space-x-1">
                <Link 
                  to="/upload" 
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors duration-200"
                >
                  Upload
                </Link>
                <Link 
                  to="/notifications" 
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors duration-200 relative"
                >
                  Notifications
                  <NotificationBadge />
                </Link>
                <button
                  onClick={handleLogout}
                  className="ml-4 px-4 py-2 text-sm font-medium text-white bg-error-500 hover:bg-error-600 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2"
                >
                  Logout
                </button>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Navigate to="/upload" replace />} />
            <Route path="/upload" element={<DocumentUpload />} />
            <Route path="/notifications" element={<Notifications />} />
          </Routes>
        </main>
      </div>
      
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '8px',
            fontSize: '14px',
          },
          success: {
            style: {
              background: '#10b981',
            },
          },
          error: {
            style: {
              background: '#ef4444',
            },
          },
        }}
      />
    </BrowserRouter>
  );
}

