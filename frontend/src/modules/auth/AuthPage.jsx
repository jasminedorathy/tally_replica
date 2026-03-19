import React, { useState, useEffect } from 'react';
import { ArrowRight, Lock, Mail, AlertCircle, TrendingUp, Shield, Zap } from 'lucide-react';
import { authAPI, companyAPI } from '../../services/api';

const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      if (isLogin) {
        const res = await authAPI.login({ email, password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      } else {
        await authAPI.register({ email, password, name });
        const res = await authAPI.login({ email, password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
      
      const compRes = await companyAPI.getAll();
      if (compRes.data.length > 0) {
        localStorage.setItem('companyId', compRes.data[0].id);
      }
      onLogin();
    } catch (err) {
      setError(err.response?.data?.error || 'Connection failed. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50 font-sans">
      {/* Left Column: Branding / Marketing (Visible on md+) */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-[#0a192f] text-white p-12 relative overflow-hidden">
        {/* Abstract Background Vectors */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-900/30 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-indigo-900/40 rounded-full blur-[80px]" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded shrink-0 flex items-center justify-center border border-white/20 relative overflow-hidden bg-[#1e3a8a]">
               <div className="absolute top-0 w-full h-1/2 bg-white/10" />
               <div className="absolute bg-white rounded-full w-4 h-4 shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
            </div>
            <div className="leading-tight">
               <h1 className="text-xl font-black text-white tracking-tight">TALLY REPLICA</h1>
               <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">SaaS Edition</p>
            </div>
          </div>

          <div className="space-y-8 max-w-md">
            <h2 className="text-4xl font-black leading-tight tracking-tight">
              The intelligence engine for modern finance.
            </h2>
            <p className="text-blue-200 text-sm leading-relaxed font-medium">
              Join thousands of businesses streamlining their accounting, automating their ledger generation, and uncovering deep financial insights with AI.
            </p>
            
            <div className="space-y-6 pt-8 border-t border-white/10">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0"><Zap size={16} /></div>
                <div>
                  <h4 className="font-bold text-sm tracking-wide">Universal Journal Engine</h4>
                  <p className="text-xs text-blue-300/80 mt-1">Every operational block natively links to the double-entry backend.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0"><TrendingUp size={16} /></div>
                <div>
                  <h4 className="font-bold text-sm tracking-wide">Predictive Cash Flow</h4>
                  <p className="text-xs text-blue-300/80 mt-1">Smart health scores and future pipeline estimation on autopilot.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 shrink-0"><Shield size={16} /></div>
                <div>
                  <h4 className="font-bold text-sm tracking-wide">Enterprise Precision</h4>
                  <p className="text-xs text-blue-300/80 mt-1">Bulletproof authorization, strict audit logging, and normalized indexing.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-blue-400 font-medium tracking-wide">
          © 2026 Tally Replica Pro. All rights reserved.
        </div>
      </div>

      {/* Right Column: Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 sm:p-12 relative bg-white lg:bg-transparent">
        <div className="w-full max-w-[420px] bg-white lg:p-10 lg:rounded-3xl lg:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] lg:border lg:border-gray-100">
          
          <div className="mb-8">
            <h3 className="text-2xl font-black text-[#0f172a] tracking-tight mb-2">
              {isLogin ? 'Sign in to your account' : 'Start your journey'}
            </h3>
            <p className="text-sm font-medium text-gray-500">
              {isLogin ? 'Enter your credentials to access your workspace.' : 'Create an administrator account to bootstrap your ledger.'}
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-xl border border-red-100 flex items-start gap-3 animate-fade-scale">
               <AlertCircle size={18} className="mt-0.5 shrink-0" />
               <p className="text-xs font-bold leading-relaxed">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
               <div>
                 <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Full Name</label>
                 <div className="relative">
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-ink-900 outline-none focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] transition-all bg-gray-50/50 focus:bg-white" placeholder="John Doe" />
                 </div>
               </div>
            )}
            
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Email Address</label>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <Mail size={16} />
                 </div>
                 <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-3 text-sm font-bold text-ink-900 outline-none focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] transition-all bg-gray-50/50 focus:bg-white" placeholder="you@company.com" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                 <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400">Password</label>
                 {isLogin && <a href="#" className="text-[10px] font-bold text-[#1e3a8a] hover:underline tracking-wide">Forgot password?</a>}
              </div>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <Lock size={16} />
                 </div>
                 <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-3 text-sm font-bold focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] transition-all bg-gray-50/50 focus:bg-white tracking-widest" placeholder="••••••••" />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#0f172a] hover:bg-[#1e3a8a] text-white rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-blue-900/20 transition-all focus:ring-4 focus:ring-blue-100 disabled:opacity-70 disabled:cursor-not-allowed mt-2 group">
              {isLoading ? (
                 <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing
                 </span>
              ) : (
                <>
                  {isLogin ? 'Sign In to Workspace' : 'Create Account'}
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs font-semibold text-gray-500">
              {isLogin ? "Don't have an account?" : "Already scaling your business?"}
              <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="ml-2 text-[#1e3a8a] hover:underline focus:outline-none">
                {isLogin ? "Register now" : "Sign in here"}
              </button>
            </p>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
