import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Activity, Eye, EyeOff, Lock, Mail, ChevronRight } from 'lucide-react';

const demoAccounts = [
  { role: 'Admin',   email: 'admin@hms.com',  password: 'admin123',   color: 'bg-green-500' },
  { role: 'Doctor',  email: 'arjun@hms.com',  password: 'doctor123',  color: 'bg-blue-500' },
  { role: 'Patient', email: 'amit@hms.com',   password: 'patient123', color: 'bg-purple-500' },
];

export default function Login() {
  const [form, setForm]       = useState({ email: 'admin@hms.com', password: 'admin123' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setForm({ email: account.email, password: account.password });
  };

  return (
    <div className="min-h-screen flex bg-slate-950">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-slate-900 via-green-950 to-slate-900 p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-green-500/5 rounded-full" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-green-500/8 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-green-500/3 rounded-full" />
        </div>

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-11 h-11 bg-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/40">
            <Activity size={24} className="text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-xl tracking-tight">MediCore HMS</div>
            <div className="text-green-400/60 text-xs tracking-widest uppercase font-medium">Hospital Management</div>
          </div>
        </div>

        {/* Main content */}
        <div className="relative z-10">
          <h1 className="text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
            Smart Healthcare<br />
            <span className="text-green-400">Management</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm">
            A complete hospital management platform for admins, doctors, and patients — all in one place.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              ['500+', 'Patients Managed'],
              ['50+',  'Specialist Doctors'],
              ['99.9%','System Uptime'],
              ['24/7', 'Support Available'],
            ].map(([val, label]) => (
              <div key={label} className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="text-2xl font-extrabold text-green-400">{val}</div>
                <div className="text-xs text-slate-400 font-medium mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-slate-600 text-xs relative z-10">
          © 2024 MediCore HMS. All rights reserved.
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-950">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
              <Activity size={22} className="text-white" />
            </div>
            <div className="text-white font-bold text-lg">MediCore HMS</div>
          </div>

          <div className="bg-slate-900 rounded-2xl p-8 border border-white/5 shadow-2xl">
            <div className="mb-7">
              <h2 className="text-2xl font-extrabold text-white mb-1">Sign in</h2>
              <p className="text-slate-400 text-sm">Access your hospital dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email" name="email" value={form.email} onChange={handleChange}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm
                               text-white placeholder-slate-500 outline-none focus:border-green-500
                               focus:ring-2 focus:ring-green-500/20 transition-all"
                    placeholder="you@hospital.com" required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPass ? 'text' : 'password'} name="password"
                    value={form.password} onChange={handleChange}
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm
                               text-white placeholder-slate-500 outline-none focus:border-green-500
                               focus:ring-2 focus:ring-green-500/20 transition-all"
                    placeholder="••••••••" required
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg
                           flex items-center justify-center gap-2 transition-all duration-150
                           disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-green-500/20
                           active:scale-95">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>Sign In <ChevronRight size={16} /></>
                )}
              </button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6 pt-6 border-t border-white/5">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">
                Quick Demo Access
              </p>
              <div className="grid grid-cols-3 gap-2">
                {demoAccounts.map(account => (
                  <button key={account.role} onClick={() => fillDemo(account)}
                    className="flex flex-col items-center gap-1.5 p-2.5 bg-slate-800 hover:bg-slate-700
                               rounded-lg border border-white/5 transition-all group">
                    <div className={`w-6 h-6 ${account.color} rounded-md flex items-center justify-center`}>
                      <span className="text-white text-xs font-bold">{account.role[0]}</span>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-slate-200 font-medium">
                      {account.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Register link */}
            <div className="mt-4 text-center">
              <p className="text-slate-500 text-sm">
                New patient?{' '}
                <Link to="/register" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
