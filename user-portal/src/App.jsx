import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import VerifyFile from './pages/VerifyFile';
import VerifyHash from './pages/VerifyHash';
import { Toaster } from 'react-hot-toast';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: 16 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <h1 style={{ margin: 0 }}>AccrediVault Verifier</h1>
          <nav style={{ display: 'flex', gap: 12 }}>
            <Link to="/verify/file">Verify by File</Link>
            <Link to="/verify/hash">Verify by Hash</Link>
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
