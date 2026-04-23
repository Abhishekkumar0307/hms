/**
 * Header.js — Top bar with title, date, user info, notifications
 */
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';
import NotificationBell from './NotificationBell';

const ROLE_COLORS = {
  admin:   'bg-green-600',
  doctor:  'bg-blue-600',
  patient: 'bg-purple-600',
};

export default function Header({ title, subtitle, socket }) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 flex-shrink-0 shadow-sm">
      <div>
        {title    && <h1 className="text-lg font-bold text-slate-900">{title}</h1>}
        {subtitle && <p className="text-xs text-slate-400 font-medium">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <div className="text-xs text-slate-400 font-medium">
            {format(new Date(), 'EEEE, MMM d, yyyy')}
          </div>
          <div className="text-xs text-slate-500 font-semibold">
            {format(new Date(), 'hh:mm a')}
          </div>
        </div>

        <div className="w-px h-6 bg-slate-200" />

        {/* Notification Bell */}
        <NotificationBell socketInstance={socket} />

        <div className="w-px h-6 bg-slate-200" />

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${ROLE_COLORS[user?.role] || 'bg-green-600'}`}>
            {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-slate-800">{user?.name}</div>
            <div className="text-xs text-slate-400 capitalize">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
