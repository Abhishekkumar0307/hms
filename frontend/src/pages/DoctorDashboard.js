import React, { useState, useEffect } from 'react';
import { appointmentAPI, prescriptionAPI, myProfileAPI } from '../api/axios';
import Header from '../components/shared/Header';
import toast  from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, Users, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_BADGE = {
  scheduled:     'bg-blue-100 text-blue-700',
  confirmed:     'bg-green-100 text-green-700',
  completed:     'bg-indigo-100 text-indigo-700',
  cancelled:     'bg-red-100 text-red-700',
  'in-progress': 'bg-yellow-100 text-yellow-700',
  'no-show':     'bg-slate-100 text-slate-600',
};

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [profile,      setProfile]      = useState(null);
  const [todayApts,    setTodayApts]    = useState([]);
  const [upcoming,     setUpcoming]     = useState([]);
  const [prescriptions,setPrescriptions] = useState([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [profRes, todayRes, allRes, presRes] = await Promise.all([
          myProfileAPI.get(),
          appointmentAPI.getToday(),
          appointmentAPI.getAll({ limit: 20 }),
          prescriptionAPI.getAll({ limit: 10 }),
        ]);
        setProfile(profRes.profile);
        setTodayApts(todayRes.appointments || []);
        setUpcoming((allRes.appointments || []).filter(a =>
          ['scheduled','confirmed'].includes(a.status)
        ));
        setPrescriptions(presRes.prescriptions || []);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const markComplete = async (id) => {
    try {
      await appointmentAPI.update(id, { status: 'completed' });
      toast.success('Appointment marked as completed.');
      setTodayApts(prev => prev.map(a => a._id === id ? { ...a, status: 'completed' } : a));
      setUpcoming(prev => prev.filter(a => a._id !== id));
    } catch {
      toast.error('Failed to update appointment.');
    }
  };

  if (loading) {
    return (
      <div>
        <Header title="Doctor Dashboard" subtitle="Your appointments & patients" />
        <div className="flex items-center justify-center h-64">
          <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Doctor Dashboard" subtitle={`Today: ${format(new Date(), 'EEEE, MMMM d yyyy')}`} />
      <div className="p-6 space-y-6">

        {/* Profile Banner */}
        {profile && (
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg shadow-blue-200 flex items-center gap-6">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-bold flex-shrink-0">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="text-xl font-bold">Dr. {profile.firstName} {profile.lastName}</div>
              <div className="text-blue-200 text-sm">{profile.specialization} • {profile.department}</div>
              <div className="flex gap-4 mt-2 text-sm">
                <span className="text-blue-200">ID: <span className="text-white font-semibold">{profile.doctorId}</span></span>
                <span className="text-blue-200">Experience: <span className="text-white font-semibold">{profile.experience} yrs</span></span>
                <span className="text-blue-200">Fee: <span className="text-white font-semibold">₹{profile.consultationFee}</span></span>
              </div>
            </div>
            <div className={`px-3 py-1.5 rounded-full text-sm font-bold ${profile.isAvailable ? 'bg-green-400/30 text-green-200' : 'bg-red-400/30 text-red-200'}`}>
              {profile.isAvailable ? '● Available' : '● Unavailable'}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Today's Appointments", value: todayApts.length,      icon: Calendar, color: 'blue'   },
            { label: 'Upcoming',             value: upcoming.length,        icon: Clock,    color: 'green'  },
            { label: 'Completed Today',      value: todayApts.filter(a => a.status === 'completed').length, icon: CheckCircle, color: 'indigo' },
            { label: 'My Prescriptions',     value: prescriptions.length,   icon: FileText, color: 'purple' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card flex flex-col items-center justify-center py-6 text-center">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3
                bg-${color}-100`}>
                <Icon size={20} className={`text-${color}-600`} />
              </div>
              <div className="text-2xl font-extrabold text-slate-800">{value}</div>
              <div className="text-xs text-slate-500 mt-1 font-medium">{label}</div>
            </div>
          ))}
        </div>

        {/* Today's Appointments */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-slate-800">Today's Schedule</h3>
            <span className="text-xs text-slate-400">{format(new Date(), 'MMMM d, yyyy')}</span>
          </div>
          {todayApts.length === 0 ? (
            <div className="text-center py-12">
              <Calendar size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No appointments today</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr><th>Time</th><th>Patient</th><th>Type</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {todayApts.map(apt => (
                    <tr key={apt._id}>
                      <td className="font-semibold text-slate-700 whitespace-nowrap">{apt.appointmentTime}</td>
                      <td>
                        <div className="font-medium text-slate-800">{apt.patient?.firstName} {apt.patient?.lastName}</div>
                        <div className="text-xs text-slate-400">{apt.patient?.patientId}</div>
                      </td>
                      <td className="capitalize text-slate-500 text-sm">{apt.type}</td>
                      <td>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_BADGE[apt.status]}`}>
                          {apt.status}
                        </span>
                      </td>
                      <td>
                        {apt.status === 'scheduled' && (
                          <button onClick={() => markComplete(apt._id)}
                            className="text-xs bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-3 py-1 rounded-full font-semibold transition-colors">
                            Mark Done
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Upcoming Appointments */}
        {upcoming.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">Upcoming Appointments</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {upcoming.slice(0,8).map(apt => (
                <div key={apt._id} className="flex items-center gap-4 px-5 py-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 text-xs font-bold">{format(new Date(apt.appointmentDate), 'MMM')}</span>
                    <span className="text-blue-800 text-base font-extrabold">{format(new Date(apt.appointmentDate), 'd')}</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-800">{apt.patient?.firstName} {apt.patient?.lastName}</div>
                    <div className="text-xs text-slate-500">{apt.appointmentTime} • <span className="capitalize">{apt.type}</span></div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_BADGE[apt.status]}`}>{apt.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Prescriptions */}
        {prescriptions.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">Recently Written Prescriptions</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {prescriptions.slice(0,5).map(pres => (
                <div key={pres._id} className="flex items-start gap-4 px-5 py-4">
                  <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold flex-shrink-0">
                    {pres.patient?.firstName?.[0]}{pres.patient?.lastName?.[0]}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-800">{pres.patient?.firstName} {pres.patient?.lastName}</div>
                    <div className="text-sm text-slate-600">{pres.diagnosis}</div>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {(pres.medicines || []).slice(0,3).map((m, i) => (
                        <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{m.name}</span>
                      ))}
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 whitespace-nowrap">{format(new Date(pres.createdAt), 'MMM d')}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
