import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, UserCog, Calendar,
  FileText, Receipt, Activity, LogOut,
  ChevronDown, Stethoscope
} from 'lucide-react';

const allNavItems = [
  { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard',        roles: ['admin', 'doctor', 'patient'] },
  { to: '/patients',      icon: Users,           label: 'Patients',         roles: ['admin', 'doctor'] },
  { to: '/doctors',       icon: UserCog,         label: 'Doctors',          roles: ['admin', 'doctor', 'patient'] },
  { to: '/appointments',  icon: Calendar,        label: 'Appointments',     roles: ['admin', 'doctor', 'patient'] },
  { to: '/prescriptions', icon: FileText,        label: 'Prescriptions',    roles: ['admin', 'doctor', 'patient'] },
  { to: '/symptoms',      icon: Stethoscope,     label: 'Symptom Checker',  roles: ['patient'] },
  { to: '/billing',       icon: Receipt,         label: 'Billing',          roles: ['admin', 'doctor'] },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const navItems = allNavItems.filter(item => item.roles.includes(user?.role));
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleLogout = () => { logout(); navigate('/login'); };

  const roleColors = {
    admin:   'bg-green-500/20 text-green-300',
    doctor:  'bg-blue-500/20 text-blue-300',
    patient: 'bg-purple-500/20 text-purple-300',
  };

  const roleAccentBg = {
    admin:   'bg-green-600',
    doctor:  'bg-blue-600',
    patient: 'bg-purple-600',
  };

  return (
    <aside className="w-64 bg-slate-900 flex flex-col h-screen flex-shrink-0 select-none">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30">
            <Activity size={20} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-white text-base leading-tight tracking-tight">MediCore</div>
            <div className="text-xs text-slate-500 font-medium tracking-wider uppercase">HMS v1.0</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <div className="text-xs font-bold text-slate-600 uppercase tracking-widest px-3 mb-2">Menu</div>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon size={17} className="flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Profile */}
      <div className="px-3 py-4 border-t border-white/5">
        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer hover:bg-white/5 transition-colors"
          onClick={() => setProfileOpen(!profileOpen)}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${roleAccentBg[user?.role] || 'bg-green-600'}`}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-white truncate">{user?.name}</div>
            <div className={`text-xs px-1.5 py-0.5 rounded-full font-medium capitalize inline-block mt-0.5 ${roleColors[user?.role]}`}>
              {user?.role}
            </div>
          </div>
          <ChevronDown size={14} className={`text-slate-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
        </div>

        {profileOpen && (
          <div className="mt-1 mx-1 bg-slate-800 rounded-lg overflow-hidden border border-white/5">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left font-medium"
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
