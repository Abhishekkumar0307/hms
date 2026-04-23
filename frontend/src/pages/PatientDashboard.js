import React, { useState, useEffect } from 'react';
import { appointmentAPI, doctorAPI, myProfileAPI, prescriptionAPI } from '../api/axios';
import Header from '../components/shared/Header';
import Modal  from '../components/shared/Modal';
import toast  from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, User, Stethoscope, FileText, Plus, X, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_BADGE = {
  scheduled:   'bg-blue-100 text-blue-700',
  confirmed:   'bg-green-100 text-green-700',
  completed:   'bg-indigo-100 text-indigo-700',
  cancelled:   'bg-red-100 text-red-700',
  'in-progress': 'bg-yellow-100 text-yellow-700',
  'no-show':   'bg-slate-100 text-slate-600',
};

export default function PatientDashboard() {
  const { user } = useAuth();
  const [profile,       setProfile]       = useState(null);
  const [appointments,  setAppointments]  = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [doctors,       setDoctors]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [showBookModal, setShowBookModal] = useState(false);

  const [bookForm, setBookForm] = useState({
    doctor: '', appointmentDate: '', appointmentTime: '',
    type: 'consultation', symptoms: '', notes: '',
  });
  const [booking, setBooking] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [profRes, apptRes, presRes, docRes] = await Promise.all([
        myProfileAPI.get(),
        appointmentAPI.getAll({ limit: 20 }),
        prescriptionAPI.getAll({ limit: 10 }),
        doctorAPI.getAll({ limit: 50 }),
      ]);
      setProfile(profRes.profile);
      setAppointments(apptRes.appointments || []);
      setPrescriptions(presRes.prescriptions || []);
      setDoctors(docRes.doctors || []);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!bookForm.doctor || !bookForm.appointmentDate || !bookForm.appointmentTime)
      return toast.error('Please fill all required fields.');
    setBooking(true);
    try {
      await appointmentAPI.create({
        doctor: bookForm.doctor,
        appointmentDate: bookForm.appointmentDate,
        appointmentTime: bookForm.appointmentTime,
        type: bookForm.type,
        symptoms: bookForm.symptoms ? bookForm.symptoms.split(',').map(s => s.trim()) : [],
        notes: bookForm.notes,
      });
      toast.success('Appointment booked successfully!');
      setShowBookModal(false);
      setBookForm({ doctor: '', appointmentDate: '', appointmentTime: '', type: 'consultation', symptoms: '', notes: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.error || 'Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await appointmentAPI.cancel(id, 'Cancelled by patient');
      toast.success('Appointment cancelled.');
      fetchAll();
    } catch {
      toast.error('Failed to cancel appointment.');
    }
  };

  const upcoming = appointments.filter(a => ['scheduled','confirmed','in-progress'].includes(a.status));
  const past     = appointments.filter(a => ['completed','cancelled','no-show'].includes(a.status));

  const minDate = new Date().toISOString().split('T')[0];

  if (loading) {
    return (
      <div>
        <Header title="My Dashboard" subtitle="Your personal health portal" />
        <div className="flex items-center justify-center h-64">
          <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="My Dashboard" subtitle="Your personal health portal" />
      <div className="p-6 space-y-6">

        {/* Welcome + Profile Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Profile */}
          <div className="lg:col-span-1 bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 text-white shadow-lg shadow-purple-200">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold mb-4">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="text-xl font-bold">{user?.name}</div>
            <div className="text-purple-200 text-sm mt-1">{user?.email}</div>
            {profile && (
              <div className="mt-4 space-y-1.5 text-sm">
                <div className="flex gap-2"><span className="text-purple-300">ID:</span><span className="font-semibold">{profile.patientId}</span></div>
                <div className="flex gap-2"><span className="text-purple-300">Blood:</span><span className="font-semibold">{profile.bloodGroup}</span></div>
                <div className="flex gap-2"><span className="text-purple-300">Status:</span>
                  <span className={`capitalize font-semibold ${profile.status === 'critical' ? 'text-red-300' : 'text-green-300'}`}>{profile.status}</span>
                </div>
                {profile.assignedDoctor && (
                  <div className="flex gap-2"><span className="text-purple-300">Doctor:</span>
                    <span className="font-semibold">Dr. {profile.assignedDoctor.firstName} {profile.assignedDoctor.lastName}</span>
                  </div>
                )}
              </div>
            )}
            {!profile && (
              <p className="text-purple-200 text-xs mt-3">Profile being set up by admin.</p>
            )}
          </div>

          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-3 gap-4">
            {[
              { label: 'Total Appointments', value: appointments.length, icon: Calendar, color: 'blue' },
              { label: 'Upcoming',           value: upcoming.length,     icon: Clock,    color: 'green' },
              { label: 'Prescriptions',      value: prescriptions.length, icon: FileText, color: 'purple' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card flex flex-col items-center justify-center py-6 text-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3
                  ${color === 'blue'   ? 'bg-blue-100'   : ''}
                  ${color === 'green'  ? 'bg-green-100'  : ''}
                  ${color === 'purple' ? 'bg-purple-100' : ''}`}>
                  <Icon size={20} className={
                    color === 'blue'   ? 'text-blue-600'   :
                    color === 'green'  ? 'text-green-600'  : 'text-purple-600'} />
                </div>
                <div className="text-2xl font-extrabold text-slate-800">{value}</div>
                <div className="text-xs text-slate-500 mt-1 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-bold text-slate-800">Upcoming Appointments</h3>
            <button onClick={() => setShowBookModal(true)}
              className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} /> Book Appointment
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="text-center py-12">
              <Calendar size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No upcoming appointments</p>
              <button onClick={() => setShowBookModal(true)}
                className="mt-4 btn-primary text-sm">Book your first appointment</button>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {upcoming.map(apt => (
                <div key={apt._id} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-blue-700 text-xs font-bold leading-tight">
                      {format(new Date(apt.appointmentDate), 'MMM')}
                    </span>
                    <span className="text-blue-800 text-lg font-extrabold leading-tight">
                      {format(new Date(apt.appointmentDate), 'd')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800">
                      Dr. {apt.doctor?.firstName} {apt.doctor?.lastName}
                    </div>
                    <div className="text-sm text-slate-500">
                      {apt.doctor?.specialization} • {apt.appointmentTime} • <span className="capitalize">{apt.type}</span>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_BADGE[apt.status]}`}>
                    {apt.status}
                  </span>
                  {apt.status === 'scheduled' && (
                    <button onClick={() => handleCancel(apt._id)}
                      className="text-red-400 hover:text-red-600 transition-colors ml-1" title="Cancel">
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Prescriptions */}
        {prescriptions.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">My Prescriptions</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {prescriptions.slice(0, 5).map(pres => (
                <div key={pres._id} className="px-5 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold text-slate-800">
                      Dr. {pres.doctor?.firstName} {pres.doctor?.lastName}
                    </div>
                    <span className="text-xs text-slate-400">
                      {format(new Date(pres.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <div className="text-sm text-slate-600 mb-2">{pres.diagnosis}</div>
                  <div className="flex flex-wrap gap-2">
                    {(pres.medicines || []).slice(0, 3).map((m, i) => (
                      <span key={i} className="text-xs bg-green-50 text-green-700 border border-green-100 px-2.5 py-1 rounded-full font-medium">
                        {m.name} — {m.dosage}
                      </span>
                    ))}
                    {pres.medicines?.length > 3 && (
                      <span className="text-xs text-slate-400">+{pres.medicines.length - 3} more</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Past Appointments */}
        {past.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3 className="font-bold text-slate-800">Past Appointments</h3>
            </div>
            <div className="table-container">
              <table className="table">
                <thead><tr><th>Doctor</th><th>Date</th><th>Type</th><th>Status</th></tr></thead>
                <tbody>
                  {past.slice(0,6).map(apt => (
                    <tr key={apt._id}>
                      <td className="font-medium text-slate-800">Dr. {apt.doctor?.firstName} {apt.doctor?.lastName}</td>
                      <td className="text-slate-500 text-sm">{format(new Date(apt.appointmentDate), 'MMM d, yyyy')} {apt.appointmentTime}</td>
                      <td className="capitalize text-slate-500 text-sm">{apt.type}</td>
                      <td><span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_BADGE[apt.status]}`}>{apt.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Book Appointment Modal */}
      <Modal isOpen={showBookModal} onClose={() => setShowBookModal(false)} title="Book Appointment" size="md">
        <form onSubmit={handleBook} className="space-y-4">
          {/* Doctor */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Select Doctor <span className="text-red-400">*</span>
            </label>
            <select value={bookForm.doctor} onChange={e => setBookForm(f => ({ ...f, doctor: e.target.value }))}
              className="input" required>
              <option value="">— Choose a Doctor —</option>
              {doctors.filter(d => d.isAvailable).map(d => (
                <option key={d._id} value={d._id}>
                  Dr. {d.firstName} {d.lastName} — {d.specialization} (₹{d.consultationFee})
                </option>
              ))}
            </select>
          </div>

          {/* Date + Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Date <span className="text-red-400">*</span>
              </label>
              <input type="date" min={minDate} value={bookForm.appointmentDate}
                onChange={e => setBookForm(f => ({ ...f, appointmentDate: e.target.value }))}
                className="input" required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Time <span className="text-red-400">*</span>
              </label>
              <select value={bookForm.appointmentTime}
                onChange={e => setBookForm(f => ({ ...f, appointmentTime: e.target.value }))}
                className="input" required>
                <option value="">— Select Time —</option>
                {['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
                  '12:00 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM','05:00 PM'].map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Appointment Type</label>
            <select value={bookForm.type} onChange={e => setBookForm(f => ({ ...f, type: e.target.value }))} className="input">
              <option value="consultation">Consultation</option>
              <option value="follow-up">Follow-up</option>
              <option value="routine-checkup">Routine Checkup</option>
              <option value="specialist">Specialist</option>
            </select>
          </div>

          {/* Symptoms */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Symptoms <span className="text-slate-400 font-normal">(comma separated)</span>
            </label>
            <input type="text" value={bookForm.symptoms}
              onChange={e => setBookForm(f => ({ ...f, symptoms: e.target.value }))}
              placeholder="e.g. fever, headache, cough"
              className="input" />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Notes</label>
            <textarea value={bookForm.notes} onChange={e => setBookForm(f => ({ ...f, notes: e.target.value }))}
              rows={2} placeholder="Any additional information..." className="input resize-none" />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowBookModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={booking} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {booking ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Booking...</> : <><CheckCircle size={15} /> Confirm Booking</>}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
