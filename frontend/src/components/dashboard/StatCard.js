import React from 'react';

export default function StatCard({ icon: Icon, label, value, sub, color = 'green', trend }) {
  const colors = {
    green:  { bg: 'bg-green-100',  icon: 'text-green-600',  ring: 'ring-green-100' },
    blue:   { bg: 'bg-blue-100',   icon: 'text-blue-600',   ring: 'ring-blue-100'  },
    purple: { bg: 'bg-purple-100', icon: 'text-purple-600', ring: 'ring-purple-100'},
    amber:  { bg: 'bg-amber-100',  icon: 'text-amber-600',  ring: 'ring-amber-100' },
    red:    { bg: 'bg-red-100',    icon: 'text-red-600',    ring: 'ring-red-100'   },
    cyan:   { bg: 'bg-cyan-100',   icon: 'text-cyan-600',   ring: 'ring-cyan-100'  },
  };
  const c = colors[color] || colors.green;

  return (
    <div className="stat-card">
      <div className={`w-12 h-12 ${c.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon size={22} className={c.icon} />
      </div>
      <div className="flex-1">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
        <p className="text-3xl font-extrabold text-slate-900 leading-none mb-1">{value ?? '—'}</p>
        {sub && <p className="text-xs text-slate-400 font-medium">{sub}</p>}
      </div>
    </div>
  );
}
