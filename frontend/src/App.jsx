import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import DocumentUpload from './pages/DocumentUpload'
import { Toaster } from 'react-hot-toast'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: 16 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <h1 style={{ margin: 0 }}>AccrediVault Admin</h1>
          <nav><Link to="/upload">Upload</Link></nav>
        </header>
        <Routes>
          <Route path="/" element={<Navigate to="/upload" replace />} />
          <Route path="/upload" element={<DocumentUpload />} />
        </Routes>
      </div>
      <Toaster position="top-right" />
    </BrowserRouter>
  )
}

