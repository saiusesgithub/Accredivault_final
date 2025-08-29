import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import VerifyFile from './pages/VerifyFile';
import VerifyHash from './pages/VerifyHash';
import { Toaster } from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  const [user, setUser] = useState({
    userId: '',
    userRole: '',
    email: '',
    username: ''
  });

  // Initialize verifier user data on app load
  useEffect(() => {
    const initializeVerifierUser = () => {
      // Check if user data already exists
      const existingUserId = localStorage.getItem('userId');
      const existingUserRole = localStorage.getItem('userRole');
      
      if (!existingUserId || existingUserRole !== 'VERIFIER') {
        // Set default verifier credentials
        const verifierData = {
          userId: 'verifier456',
          userRole: 'VERIFIER',
          userEmail: 'verifier@company.com',
          username: 'Verifier User'
        };
        
        // Store in localStorage
        localStorage.setItem('userId', verifierData.userId);
        localStorage.setItem('userRole', verifierData.userRole);
        localStorage.setItem('userEmail', verifierData.userEmail);
        localStorage.setItem('username', verifierData.username);
        
        console.log('Verifier user initialized:', verifierData);
      }
      
      // Update state with current user data
      setUser({
        userId: localStorage.getItem('userId'),
        userRole: localStorage.getItem('userRole'),
        email: localStorage.getItem('userEmail'),
        username: localStorage.getItem('username')
      });
    };

    initializeVerifierUser();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = 'http://localhost:5174';
  };

  // Add some debugging
  console.log('User Portal App loaded');
  console.log('User info:', user);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">AccrediVault Verifier</h1>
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
                  to="/verify/file" 
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors duration-200"
                >
                  Verify by File
                </Link>
                <Link 
                  to="/verify/hash" 
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors duration-200"
                >
                  Verify by Hash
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
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Navigate to="/verify/file" replace />} />
            <Route path="/verify/file" element={<VerifyFile />} />
            <Route path="/verify/hash" element={<VerifyHash />} />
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

