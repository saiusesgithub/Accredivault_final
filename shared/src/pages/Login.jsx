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
        window.location.href = 'http://localhost:3000';
      } else {
        window.location.href = 'http://localhost:5173';
      }
    } catch (error) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Demo login functions for easy testing
  const handleDemoAdmin = () => {
    setEmail('admin@university.edu');
    setPassword('demo123');
  };

  const handleDemoVerifier = () => {
    setEmail('verifier@company.com');
    setPassword('demo123');
  };

  return (
    <div className="min-h-screen w-screen fixed top-0 left-0 flex items-center justify-center bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 overflow-hidden animate-fade-in">
      {/* Background decorative elements */}
      <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-radial-gradient opacity-10 animate-float"></div>
      
      <div className="absolute top-1/5 right-1/10 w-80 h-80 bg-radial-gradient opacity-5 rounded-full animate-float-reverse"></div>

      <div className="absolute bottom-1/6 left-1/20 w-60 h-60 bg-radial-gradient opacity-3 rounded-full animate-float-slow"></div>

      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-14 w-full max-w-lg relative z-10">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full mx-auto mb-8 flex items-center justify-center shadow-xl animate-pulse">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent mb-4">
            AccrediVault
          </h1>
          <p className="text-gray-600 text-lg font-medium">
            Secure Document Verification System
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@domain.com"
              className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl text-base transition-all duration-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 focus:scale-[1.02] bg-white/80"
              required
            />
            <p className="text-sm text-gray-500 mt-2">
              Your domain determines your access level
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl text-base transition-all duration-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 focus:scale-[1.02] bg-white/80"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 px-6 rounded-xl text-lg font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none mt-6"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Signing In...</span>
              </div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Demo Buttons */}
        <div className="mt-6 space-y-3">
          <p className="text-center text-sm text-gray-600 font-medium">Quick Demo Access:</p>
          <div className="flex gap-3">
            <button
              onClick={handleDemoAdmin}
              className="flex-1 bg-success-600 text-white py-3 px-4 rounded-lg text-sm font-medium hover:bg-success-700 transition-colors duration-200"
            >
              Demo Admin
            </button>
            <button
              onClick={handleDemoVerifier}
              className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors duration-200"
            >
              Demo Verifier
            </button>
          </div>
        </div>

        <div className="mt-10 p-8 bg-gradient-to-br from-gray-50/90 to-gray-100/90 rounded-2xl border border-gray-200/80 backdrop-blur-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-5 text-center">
            Access Levels
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-white/80 rounded-xl border border-gray-200/80 transition-all duration-200 hover:shadow-md">
              <div className="w-4 h-4 bg-success-500 rounded-full shadow-lg"></div>
              <div>
                <span className="font-bold text-gray-800 text-lg">Admin Portal:</span>
                <span className="text-gray-600 ml-3 text-sm">.edu, .college, .university domains</span>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-white/80 rounded-xl border border-gray-200/80 transition-all duration-200 hover:shadow-md">
              <div className="w-4 h-4 bg-primary-500 rounded-full shadow-lg"></div>
              <div>
                <span className="font-bold text-gray-800 text-lg">Verifier Portal:</span>
                <span className="text-gray-600 ml-3 text-sm">.com, .org, .corp, .company domains</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .bg-radial-gradient {
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes float-reverse {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(20px) rotate(-180deg); }
        }
        
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(90deg); }
        }
        
        .animate-float {
          animation: float 20s ease-in-out infinite;
        }
        
        .animate-float-reverse {
          animation: float-reverse 25s ease-in-out infinite;
        }
        
        .animate-float-slow {
          animation: float-slow 30s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
