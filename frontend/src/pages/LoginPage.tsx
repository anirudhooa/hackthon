import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [tab, setTab] = useState<'citizen' | 'admin'>('citizen');
  const [aadhaar, setAadhaar] = useState('');
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 animate-fade-in-up relative z-10">

      {/* Decorative Background Elements */}
      <div className="absolute top-10 left-[-20%] w-[140%] h-[80%] bg-gradient-radial from-primary/10 to-transparent blur-3xl opacity-60 -z-10 pointer-events-none rounded-full"></div>

      <div className="glass-panel p-8 md:p-10 relative overflow-hidden">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary to-primary-light rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome Back</h1>
          <p className="text-slate-500 mt-2 text-sm">Sign in to your account</p>
        </div>

        {/* Tab Selection */}
        <div className="flex p-1 bg-slate-100/80 rounded-xl mb-8 border border-slate-200 shadow-inner">
          <button
            type="button"
            onClick={() => setTab('citizen')}
            className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all duration-300 ${tab === 'citizen' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
          >
            Citizen
          </button>
          <button
            type="button"
            onClick={() => setTab('admin')}
            className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all duration-300 ${tab === 'admin' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
          >
            Admin
          </button>
        </div>

        {/* Forms */}
        {tab === 'citizen' ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!otpSent) {
                setOtpSent(true);
              } else {
                try {
                  const res = await fetch('http://localhost:5000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'citizen', aadhaar, otp }),
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || 'Login failed');

                  login(data.token, data.user);
                  navigate('/');
                } catch (err: any) {
                  alert(err.message);
                }
              }
            }}
            className="space-y-5"
          >
            {!otpSent ? (
              <div className="space-y-4">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700 mb-1.5 block">Aadhaar Number</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 12-digit Aadhaar"
                    className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-400"
                  />
                </label>
                <button
                  type="submit"
                  disabled={aadhaar.length !== 12}
                  className="w-full bg-slate-900 text-white font-medium py-3 rounded-xl shadow-md hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Request OTP
                </button>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700 mb-1.5 block">OTP</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-center text-xl tracking-widest text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-400 placeholder:tracking-normal placeholder:text-base"
                  />
                </label>
                <div className="flex flex-col gap-3">
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-primary to-primary-light text-white font-medium py-3 rounded-xl shadow-md shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
                  >
                    Verify & Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="w-full text-slate-500 hover:text-slate-800 text-sm font-medium transition-colors"
                  >
                    Change Aadhaar
                  </button>
                </div>
              </div>
            )}
          </form>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const res = await fetch('http://localhost:5000/api/auth/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ type: 'admin', email, password }),
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Login failed');

                login(data.token, data.user);
                navigate('/');
              } catch (err: any) {
                alert(err.message);
              }
            }}
            className="space-y-5 animate-fade-in"
          >
            <label className="block">
              <span className="text-sm font-medium text-slate-700 mb-1.5 block">Email Address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sccms.gov"
                className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-400"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700 mb-1.5 block">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-400"
              />
            </label>
            <button
              type="submit"
              className="w-full mt-2 bg-gradient-to-r from-primary to-primary-light text-white font-medium py-3 rounded-xl shadow-md shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
            >
              Secure Login
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-slate-200 text-center">
          <p className="text-sm text-slate-500">
            Experiencing issues? <a href="#" className="text-primary hover:underline font-medium">Contact support</a>
          </p>
        </div>
      </div>
    </div>
  );
}
