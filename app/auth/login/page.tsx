'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // Directly setting auth token and bypassing password checks
    localStorage.setItem('aiel-admin-auth', 'true');
    router.push('/admin');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-between bg-[#000000] px-6 sm:px-16 lg:px-24 relative overflow-hidden">
      
      {/* ─── INLINE ANIMATION STYLES ─── */}
      <style jsx global>{`
        @keyframes fadeInUp {
          0% { opacity: 0; transform: translateY(30px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes cardPop {
          0% { opacity: 0; transform: scale(0.96) translateY(15px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-text-in { animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-card-in { animation: cardPop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both; }
      `}</style>

      {/* ─── BACKGROUND BLUR EFFECTS ─── */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#D61C22]/8 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] rounded-full bg-[#0F1E6D]/8 blur-[120px] pointer-events-none" />

      {/* ─── LEFT SIDE: BRANDING TEXT WITH ANIMATION ─── */}
      <div className="w-full md:w-1/2 flex flex-col justify-center pt-16 md:pt-0 z-10 animate-text-in">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#D61C22]/10 text-[#D61C22] text-xs font-bold tracking-widest uppercase w-fit mb-6">
          <span className="w-2 h-2 rounded-full bg-[#D61C22] animate-pulse" />
          Secure Admin Access
        </div>
        
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F1E6D] tracking-tight leading-[1.1]">
          Welcome Back to <br />
          <span className="bg-gradient-to-r from-[#D61C22] to-[#A01A50] bg-clip-text text-transparent">
            AIEL Admin
          </span>
        </h1>
        
        <p className="mt-4 text-sm sm:text-base text-slate-500 font-medium max-w-md leading-relaxed">
          Log in to easily manage your courses, gallery, and testimonials. Your privacy and security are our top priority.
        </p>
      </div>

      {/* ─── RIGHT SIDE: ORIGINAL DARK LOGIN CARD WITH ANIMATION ─── */}
      <div className="w-full md:w-auto flex justify-center items-center py-12 md:py-0 z-10 animate-card-in">
        <div className="w-full sm:w-[420px] rounded-3xl border border-white/10 bg-[#090f30] p-8 sm:p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4)] relative">
          
          {/* Top Red Indicator Line */}
          <div className="absolute top-0 left-1/4 right-1/4 h-[3px] bg-gradient-to-r from-transparent via-[#D61C22] to-transparent rounded-full" />

          <div className="mb-8">
            <h1 className="text-3xl font-black tracking-tight text-white">
              Admin <span className="text-[#D61C22]">Portal</span>
            </h1>
            <p className="text-xs text-slate-400 mt-2 font-medium tracking-wide uppercase">
              AIEL Management Authentication
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-13 rounded-xl bg-white/[0.06] border border-white/10 px-4 text-white placeholder-slate-600 focus:outline-none focus:border-[#D61C22] focus:bg-white/[0.09] transition-all duration-200 text-lg tracking-widest"
              />
            </div>

            {/* Authenticate Button */}
            <button
              type="submit"
              className="w-full mt-2 h-13 rounded-xl bg-gradient-to-r from-[#D61C22] via-[#A01A50] to-[#0F1E6D] text-white font-extrabold tracking-widest text-xs uppercase shadow-lg shadow-[#0c133a] hover:brightness-110 active:scale-[0.99] transition-all duration-200 cursor-pointer"
            >
              Authenticate
            </button>
          </form>

        </div>
      </div>

    </div>
  );
}