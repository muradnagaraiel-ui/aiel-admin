'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie'; // Isko page ke top par import kar lein

type AuthStep = 'LOGIN' | 'FORGOT_EMAIL' | 'FORGOT_OTP' | 'RESET_PASSWORD';

export default function LoginPage() {
  const router = useRouter();
  
  // Universal UI States
  const [step, setStep] = useState<AuthStep>('LOGIN');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Step 1: Login States
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: Forgot OTP States
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  // Step 3: New Password States
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Auto-dimiss Toast Message after 4 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // helper to reset messages on step change
  const changeStep = (nextStep: AuthStep) => {
    setError('');
    setSuccessMessage('');
    setStep(nextStep);
  };


const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setIsLoading(true);

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Invalid password');
    }

    // 1. Auth Status aur API se aayi hui Email ko Cookies mein save karein
    // expires: 7 ka matlab hai cookie 7 din tak valid rahegi
    Cookies.set('aiel-admin-auth', 'true', { expires: 365, secure: true });
    Cookies.set('aiel-admin-email', data.email, { expires: 365, secure: true });
    console.log(`Login successful! Auth cookie set for email: ${data.email}`);

    // 2. Success message toast dikhane ke liye update karein
    setSuccessMessage(data.message || 'Login successful!');

    // 3. Admin panel par redirect karein
    router.push('/admin');
  } catch (err: any) {
    setError(err.message || 'Something went wrong. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
  // 2. Handle Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login/get-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Failed to send OTP');

      setSuccessMessage('OTP has been successfully sent to your email.');
      changeStep('FORGOT_OTP');
    } catch (err: any) {
      setError(err.message || 'Email verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Handle Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Invalid OTP');

      changeStep('RESET_PASSWORD');
    } catch (err: any) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Handle Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: newPassword }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Password reset failed');

      setSuccessMessage('Password successfully updated! Please login with your new passkey.');
      
      // Reset form fields
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      changeStep('LOGIN');
    } catch (err: any) {
      setError(err.message || 'Failed to update password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-between bg-[#000000] px-6 sm:px-16 lg:px-24 relative overflow-hidden">
      
      {/* ─── TOAST NOTIFICATION ─── */}
      {successMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-emerald-500 text-white px-5 py-3.5 rounded-2xl shadow-xl shadow-emerald-950/20 border border-emerald-400/20 animate-text-in">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-xs font-bold tracking-wide">{successMessage}</span>
        </div>
      )}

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
        .animate-card-in { animation: cardPop 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards; }
      `}</style>

      {/* ─── BACKGROUND BLUR EFFECTS ─── */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#D61C22]/8 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] rounded-full bg-[#0F1E6D]/8 blur-[120px] pointer-events-none" />

      {/* ─── LEFT SIDE: BRANDING TEXT ─── */}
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

      {/* ─── RIGHT SIDE: ANIMATED AUTH INTERFACES ─── */}
      <div className="w-full md:w-auto flex justify-center items-center py-12 md:py-0 z-10">
        
        {/* ========================================== */}
        {/* STEP 1: MAIN LOGIN CARD                    */}
        {/* ========================================== */}
        {step === 'LOGIN' && (
          <div className="w-full sm:w-[420px] rounded-3xl border border-white/10 bg-[#090f30] p-8 sm:p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4)] relative animate-card-in">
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
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="w-full h-13 rounded-xl bg-white/[0.06] border border-white/10 pl-4 pr-12 text-white placeholder-slate-600 focus:outline-none focus:border-[#D61C22] focus:bg-white/[0.09] transition-all duration-200 text-lg tracking-widest disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 11-4.243-4.243m4.242 4.242L9.88 9.88" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>
                </div>

                {error && (
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => changeStep('FORGOT_EMAIL')}
                      className="text-xs font-semibold text-[#D61C22] hover:underline cursor-pointer transition-all duration-200"
                    >
                      Forgot Passkey?
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="text-xs font-semibold text-[#D61C22] bg-[#D61C22]/10 p-3 rounded-xl border border-[#D61C22]/20 animate-pulse">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 h-13 rounded-xl bg-gradient-to-r from-[#D61C22] via-[#A01A50] to-[#0F1E6D] text-white font-extrabold tracking-widest text-xs uppercase shadow-lg shadow-[#0c133a] hover:brightness-110 active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? 'Authenticating...' : 'Authenticate'}
              </button>
            </form>
          </div>
        )}

        {/* ========================================== */}
        {/* STEP 2 & 3: FORGOT PASSWORD / OTP MODAL     */}
        {/* ========================================== */}
        {(step === 'FORGOT_EMAIL' || step === 'FORGOT_OTP') && (
          <div className="w-full sm:w-[420px] rounded-3xl border border-white/10 bg-[#090f30] p-8 sm:p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4)] relative animate-card-in">
            
            <button
              onClick={() => changeStep('LOGIN')}
              className="absolute top-6 left-6 text-slate-400 hover:text-white flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Back
            </button>

            <div className="mb-8 mt-6">
              <h1 className="text-2xl font-black tracking-tight text-white">
                Recover <span className="text-[#D61C22]">Passkey</span>
              </h1>
              <p className="text-xs text-slate-400 mt-2 font-medium tracking-wide uppercase">
                {step === 'FORGOT_EMAIL' ? 'Enter registered admin email' : 'Verify OTP Code'}
              </p>
            </div>

            {error && (
              <div className="mb-4 text-xs font-semibold text-[#D61C22] bg-[#D61C22]/10 p-3 rounded-xl border border-[#D61C22]/20">
                {error}
              </div>
            )}

            {step === 'FORGOT_EMAIL' && (
              <form onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                    Admin Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    className="w-full h-13 rounded-xl bg-white/[0.06] border border-white/10 px-4 text-white focus:outline-none focus:border-[#D61C22] focus:bg-white/[0.09] transition-all duration-200 text-base disabled:opacity-50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-13 rounded-xl bg-gradient-to-r from-[#D61C22] to-[#A01A50] text-white font-extrabold tracking-widest text-xs uppercase shadow-md hover:brightness-110 active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Sending...' : 'Get OTP'}
                </button>
              </form>
            )}

            {step === 'FORGOT_OTP' && (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Email (Disabled)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full h-11 rounded-xl bg-white/[0.02] border border-white/5 px-4 text-slate-500 text-sm opacity-60 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    disabled={isLoading}
                    className="w-full h-13 rounded-xl bg-white/[0.06] border border-white/10 px-4 text-white text-center text-2xl tracking-[0.5em] font-bold focus:outline-none focus:border-[#0F1E6D] transition-all duration-200 disabled:opacity-50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-13 rounded-xl bg-gradient-to-r from-[#0F1E6D] to-[#A01A50] text-white font-extrabold tracking-widest text-xs uppercase shadow-md hover:brightness-110 active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ========================================== */}
        {/* STEP 4: RESET PASSWORD INTERFACE          */}
        {/* ========================================== */}
        {step === 'RESET_PASSWORD' && (
          <div className="w-full sm:w-[420px] rounded-3xl border border-white/10 bg-[#090f30] p-8 sm:p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4)] relative animate-card-in">
            <div className="mb-8">
              <h1 className="text-2xl font-black tracking-tight text-white">
                Create New <span className="text-[#D61C22]">Passkey</span>
              </h1>
              <p className="text-xs text-slate-400 mt-2 font-medium tracking-wide uppercase">
                Minimum 6 characters required
              </p>
            </div>

            {error && (
              <div className="mb-4 text-xs font-semibold text-[#D61C22] bg-[#D61C22]/10 p-3 rounded-xl border border-[#D61C22]/20">
                {error}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={isLoading}
                  className="w-full h-13 rounded-xl bg-white/[0.06] border border-white/10 px-4 text-white focus:outline-none focus:border-[#D61C22] focus:bg-white/[0.09] transition-all duration-200 text-lg tracking-widest disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                  className="w-full h-13 rounded-xl bg-white/[0.06] border border-white/10 px-4 text-white focus:outline-none focus:border-[#D61C22] focus:bg-white/[0.09] transition-all duration-200 text-lg tracking-widest disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-13 rounded-xl bg-gradient-to-r from-[#D61C22] via-[#A01A50] to-[#0F1E6D] text-white font-extrabold tracking-widest text-xs uppercase shadow-lg hover:brightness-110 active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}