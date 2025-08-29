import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import './App.css';
import React from 'react';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/admin/*" element={<AdminPortal />} />
        <Route path="/user/*" element={<UserPortal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="top-right" />
    </BrowserRouter>
  );
}

// Admin Portal Component (loads from separate app)
function AdminPortal() {
  React.useEffect(() => {
    // Redirect to admin portal app
    window.location.href = 'http://localhost:3000';
  }, []);
  
  return <div>Redirecting to Admin Portal...</div>;
}

// User Portal Component (loads from separate app)
function UserPortal() {
  React.useEffect(() => {
    // Redirect to user portal app
    window.location.href = 'http://localhost:5173';
  }, []);
  
  return <div>Redirecting to User Portal...</div>;
}
