import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const user = await authService.login(email.trim(), password.trim());
      
      toast.success(`Welcome ${user.username}! Redirecting to ${user.role === 'ADMIN' ? 'Admin' : 'User'} portal...`);
      
      // Route based on role
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/user');
      }
    } catch (error) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      width: '100vw',
      position: 'fixed',
      top: 0,
      left: 0,
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite',
      overflow: 'hidden'
    }}>
      {/* Background decorative elements */}
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
        animation: 'float 20s ease-in-out infinite'
      }}></div>
      
      <div style={{
        position: 'absolute',
        top: '20%',
        right: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)',
        borderRadius: '50%',
        animation: 'float 25s ease-in-out infinite reverse'
      }}></div>

      <div style={{
        position: 'absolute',
        bottom: '15%',
        left: '5%',
        width: '200px',
        height: '200px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)',
        borderRadius: '50%',
        animation: 'float 30s ease-in-out infinite'
      }}></div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '3.5rem',
        borderRadius: '24px',
        boxShadow: '0 32px 64px -12px rgba(0, 0, 0, 0.3)',
        width: '100%',
        maxWidth: '500px',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        backdropFilter: 'blur(20px)',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{
            width: '100px',
            height: '100px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '50%',
            margin: '0 auto 2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 20px 40px rgba(102, 126, 234, 0.4)',
            animation: 'pulse 3s ease-in-out infinite'
          }}>
            <span style={{ color: 'white', fontSize: '2.5rem', fontWeight: 'bold' }}>A</span>
          </div>
          <h1 style={{ 
            margin: 0, 
            fontSize: '3rem', 
            fontWeight: '800',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '1rem'
          }}>
            AccrediVault
          </h1>
          <p style={{ 
            color: '#6b7280', 
            margin: 0, 
            fontSize: '1.2rem',
            fontWeight: '500',
            lineHeight: '1.5'
          }}>
            Secure Document Verification System
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.75rem' }}>
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.75rem', 
              color: '#374151', 
              fontWeight: '600',
              fontSize: '1rem'
            }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@domain.com"
              style={{
                width: '100%',
                padding: '1.25rem',
                border: '2px solid #e5e7eb',
                borderRadius: '16px',
                fontSize: '1.1rem',
                transition: 'all 0.3s ease',
                boxSizing: 'border-box',
                background: 'rgba(255, 255, 255, 0.8)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15)';
                e.target.style.transform = 'scale(1.02)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
                e.target.style.transform = 'scale(1)';
              }}
              required
            />
            <p style={{ 
              fontSize: '0.9rem', 
              color: '#6b7280', 
              margin: '0.75rem 0 0 0',
              lineHeight: '1.4'
            }}>
              Your domain determines your access level
            </p>
          </div>

          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.75rem', 
              color: '#374151', 
              fontWeight: '600',
              fontSize: '1rem'
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={{
                width: '100%',
                padding: '1.25rem',
                border: '2px solid #e5e7eb',
                borderRadius: '16px',
                fontSize: '1.1rem',
                transition: 'all 0.3s ease',
                boxSizing: 'border-box',
                background: 'rgba(255, 255, 255, 0.8)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15)';
                e.target.style.transform = 'scale(1.02)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
                e.target.style.transform = 'scale(1)';
              }}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '1.25rem',
              border: 'none',
              borderRadius: '16px',
              fontSize: '1.2rem',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'all 0.3s ease',
              boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
              transform: loading ? 'none' : 'translateY(0)',
              marginTop: '1rem'
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.transform = 'translateY(-3px) scale(1.02)';
                e.target.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.target.style.transform = 'translateY(0) scale(1)';
                e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.4)';
              }
            }}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={{ 
          marginTop: '2.5rem', 
          padding: '2rem', 
          background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.9) 0%, rgba(241, 245, 249, 0.9) 100%)',
          borderRadius: '20px',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          backdropFilter: 'blur(10px)'
        }}>
          <h3 style={{ 
            margin: '0 0 1.25rem 0', 
            fontSize: '1.2rem', 
            color: '#1e293b',
            fontWeight: '700',
            textAlign: 'center'
          }}>
            Access Levels
          </h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem',
              padding: '1rem',
              background: 'rgba(255, 255, 255, 0.8)',
              borderRadius: '12px',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              transition: 'all 0.2s ease'
            }}>
              <div style={{
                width: '16px',
                height: '16px',
                background: '#10b981',
                borderRadius: '50%',
                boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)'
              }}></div>
              <div>
                <span style={{ fontWeight: '700', color: '#1e293b', fontSize: '1.1rem' }}>Admin Portal:</span>
                <span style={{ color: '#64748b', marginLeft: '0.75rem', fontSize: '0.95rem' }}>.edu, .college, .university domains</span>
              </div>
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem',
              padding: '1rem',
              background: 'rgba(255, 255, 255, 0.8)',
              borderRadius: '12px',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              transition: 'all 0.2s ease'
            }}>
              <div style={{
                width: '16px',
                height: '16px',
                background: '#3b82f6',
                borderRadius: '50%',
                boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)'
              }}></div>
              <div>
                <span style={{ fontWeight: '700', color: '#1e293b', fontSize: '1.1rem' }}>Verifier Portal:</span>
                <span style={{ color: '#64748b', marginLeft: '0.75rem', fontSize: '0.95rem' }}>.com, .org, .corp, .company domains</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes gradientShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
          }
          
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `}
      </style>
    </div>
  );
}
