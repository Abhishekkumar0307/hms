import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../api/axios';
import Header from '../components/shared/Header';
import StatCard from '../components/dashboard/StatCard';
import { Users, UserCog, Calendar, DollarSign, Activity, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { format } from 'date-fns';

const STATUS_COLORS = {
  scheduled: '#3b82f6', confirmed: '#10b981', completed: '#6366f1',
  cancelled: '#ef4444', 'in-progress': '#f59e0b', 'no-show': '#94a3b8'
};

const COLORS = ['#10b981','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];

export default function Dashboard() {
  const [stats,  setStats]  = useState(null);
  const [charts, setCharts] = useState(null);
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardAPI.getStats(),
      dashboardAPI.getCharts(),
      dashboardAPI.getRecent(),
    ]).then(([s, c, r]) => {
      setStats(s.stats);
      setCharts(c.charts);
      setRecent(r);
    }).finally(() => setLoading(false));
  }, []);

  const statusBadge = (status) => {
    const map = {
      scheduled: 'badge-info',   confirmed: 'badge-success',
      completed: 'badge-purple', cancelled: 'badge-danger',
      'in-progress': 'badge-warning', 'no-show': 'badge-gray'
    };
    return map[status] || 'badge-gray';
  };

  if (loading) {
    return (
      <div>
        <Header title="Dashboard" subtitle="Hospital overview & analytics" />
        <div className="flex items-center justify-center h-64">
          <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Dashboard" subtitle={`Overview for ${format(new Date(), 'MMMM d, yyyy')}`} />

      <div className="p-6 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users}      label="Total Patients"  value={stats?.patients?.total}    sub={`${stats?.patients?.active} active`}        color="green"  />
          <StatCard icon={UserCog}    label="Doctors"         value={stats?.doctors?.total}     sub={`${stats?.doctors?.available} available`}    color="blue"   />
          <StatCard icon={Calendar}   label="Today's Appts"   value={stats?.appointments?.today} sub={`${stats?.appointments?.pending} pending`}  color="purple" />
          <StatCard icon={DollarSign} label="Total Revenue"   value={`₹${(stats?.billing?.totalRevenue || 0).toLocaleString()}`} sub={`${stats?.billing?.pendingBills} pending bills`} color="amber" />
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Activity}     label="Critical Patients"  value={stats?.patients?.critical}      color="red"    />
          <StatCard icon={Clock}        label="Pending Appts"       value={stats?.appointments?.pending}   color="amber"  />
          <StatCard icon={TrendingUp}   label="Completed Appts"     value={stats?.appointments?.completed} color="cyan"   />
          <StatCard icon={AlertCircle}  label="Pending Bills"       value={stats?.billing?.pendingBills}   color="red"    />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Weekly Appointments Chart */}
          <div className="lg:col-span-2 card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">Weekly Appointments</h3>
              <span className="text-xs text-slate-400 font-medium">Last 7 days</span>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={charts?.weeklyAppointments || []}>
                  <defs>
                    <linearGradient id="colorAppt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#16a34a" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
                  <Area type="monotone" dataKey="appointments" stroke="#16a34a" strokeWidth={2.5} fill="url(#colorAppt)" name="Appointments" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Appointment Status Pie */}
          <div className="card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">By Status</h3>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={charts?.appointmentsByStatus || []} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value" nameKey="name">
                    {(charts?.appointmentsByStatus || []).map((entry, i) => (
                      <Cell key={i} fill={STATUS_COLORS[entry.name] || COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {(charts?.appointmentsByStatus || []).map((s, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[s.name] || COLORS[i % COLORS.length] }} />
                      <span className="capitalize text-slate-500 font-medium">{s.name}</span>
                    </div>
                    <span className="font-bold text-slate-700">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Revenue Chart + Recent */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Revenue */}
          <div className="card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">Revenue (6 Months)</h3>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts?.revenueByMonth || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} formatter={(v) => [`₹${v.toLocaleString()}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#16a34a" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Appointments */}
          <div className="card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">Recent Appointments</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {(recent?.recentAppointments || []).slice(0,5).map((apt, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">
                    {apt.patient?.firstName?.[0]}{apt.patient?.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">
                      {apt.patient?.firstName} {apt.patient?.lastName}
                    </div>
                    <div className="text-xs text-slate-400">
                      Dr. {apt.doctor?.firstName} {apt.doctor?.lastName} • {apt.doctor?.specialization}
                    </div>
                  </div>
                  <span className={`badge ${statusBadge(apt.status)} capitalize`}>{apt.status}</span>
                </div>
              ))}
              {!recent?.recentAppointments?.length && (
                <div className="text-center py-8 text-slate-400 text-sm">No appointments yet</div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Patients */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-slate-800">Recently Added Patients</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Patient</th><th>ID</th><th>Status</th><th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {(recent?.recentPatients || []).map((p, i) => (
                  <tr key={i}>
                    <td className="font-semibold text-slate-800">{p.firstName} {p.lastName}</td>
                    <td><code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{p.patientId}</code></td>
                    <td>
                      <span className={`badge capitalize ${
                        p.status === 'active' ? 'badge-success' :
                        p.status === 'critical' ? 'badge-danger' : 'badge-gray'
                      }`}>{p.status}</span>
                    </td>
                    <td className="text-slate-400 text-xs">{format(new Date(p.createdAt), 'MMM d, yyyy')}</td>
                  </tr>
                ))}
                {!recent?.recentPatients?.length && (
                  <tr><td colSpan={4} className="text-center py-6 text-slate-400">No patients yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
