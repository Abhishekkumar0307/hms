/**
 * NotificationBell.js — Header notification icon with dropdown
 * Shows unread count badge, lists recent notifications, mark-all-read
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, Check, CheckCheck, Trash2, X } from 'lucide-react';
import { notificationAPI } from '../../api/axios';
import { format } from 'date-fns';

const TYPE_COLORS = {
  appointment: 'bg-blue-100 text-blue-600',
  prescription: 'bg-green-100 text-green-600',
  billing: 'bg-amber-100 text-amber-700',
  ai: 'bg-purple-100 text-purple-600',
  system: 'bg-slate-100 text-slate-600',
};

export default function NotificationBell({ socketInstance }) {
  const [open,         setOpen]         = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [loading,       setLoading]       = useState(false);
  const dropRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await notificationAPI.getAll();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch { /* silent */ }
  }, []);

  // Initial load
  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  // Refresh every 30 seconds
  useEffect(() => {
    const t = setInterval(fetchNotifications, 30000);
    return () => clearInterval(t);
  }, [fetchNotifications]);

  // Listen for real-time socket events
  useEffect(() => {
    if (!socketInstance) return;
    const handleNew = () => fetchNotifications();
    socketInstance.on('appointment:new', handleNew);
    socketInstance.on('appointment:updated', handleNew);
    socketInstance.on('appointment:cancelled', handleNew);
    return () => {
      socketInstance.off('appointment:new', handleNew);
      socketInstance.off('appointment:updated', handleNew);
      socketInstance.off('appointment:cancelled', handleNew);
    };
  }, [socketInstance, fetchNotifications]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAll = async () => {
    setLoading(true);
    await notificationAPI.markAll();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
    setLoading(false);
  };

  const remove = async (id, e) => {
    e.stopPropagation();
    await notificationAPI.remove(id);
    setNotifications(prev => prev.filter(n => n._id !== id));
  };

  return (
    <div className="relative" ref={dropRef}>
      {/* Bell icon */}
      <button
        onClick={() => setOpen(o => !o)}
        className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
      >
        <Bell size={18} className="text-slate-500" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-11 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <span className="font-bold text-slate-800 text-sm">Notifications</span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAll}
                  disabled={loading}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={15} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
            {notifications.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                <Bell size={28} className="mx-auto mb-2 opacity-30" />
                No notifications yet
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n._id}
                  onClick={() => !n.isRead && markRead(n._id)}
                  className={`flex gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors ${!n.isRead ? 'bg-blue-50/40' : ''}`}
                >
                  {/* Type dot */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5 ${TYPE_COLORS[n.type] || TYPE_COLORS.system}`}>
                    {n.type?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 flex items-start justify-between gap-1">
                      <span className="truncate">{n.title}</span>
                      {!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1" />}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</div>
                    <div className="text-[11px] text-slate-400 mt-1">{format(new Date(n.createdAt), 'MMM d, h:mm a')}</div>
                  </div>
                  <button
                    onClick={(e) => remove(n._id, e)}
                    className="text-slate-300 hover:text-red-400 flex-shrink-0 mt-0.5 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
