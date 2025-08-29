import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import VerifyFile from './pages/VerifyFile';
import VerifyHash from './pages/VerifyHash';
import { Toaster } from 'react-hot-toast';
import './App.css';

export default function App() {
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = 'http://localhost:5174';
  };

  const user = {
    userId: localStorage.getItem('userId'),
    userRole: localStorage.getItem('userRole'),
    email: localStorage.getItem('userEmail'),
    username: localStorage.getItem('username')
  };

  // Add some debugging
  console.log('User Portal App loaded');
  console.log('User info:', user);

  return (
    <BrowserRouter>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: 16 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <div>
            <h1 style={{ margin: 0 }}>AccrediVault Verifier</h1>
            {user.username && (
              <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#6b7280' }}>
                Welcome, {user.username} ({user.userRole})
              </p>
            )}
          </div>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link to="/verify/file" style={{ 
              textDecoration: 'none', 
              color: '#374151', 
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'all 0.2s ease'
            }}>Verify by File</Link>
            <Link to="/verify/hash" style={{ 
              textDecoration: 'none', 
              color: '#374151', 
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'all 0.2s ease'
            }}>Verify by Hash</Link>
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
          <Route path="/" element={<Navigate to="/verify/file" replace />} />
          <Route path="/verify/file" element={<VerifyFile />} />
          <Route path="/verify/hash" element={<VerifyHash />} />
        </Routes>
      </div>
      <Toaster position="top-right" />
    </BrowserRouter>
  );
}

