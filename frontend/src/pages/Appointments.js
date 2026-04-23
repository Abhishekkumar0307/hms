import React, { useState, useEffect, useCallback } from 'react';
import { appointmentAPI, patientAPI, doctorAPI } from '../api/axios';
import Header from '../components/shared/Header';
import Modal from '../components/shared/Modal';
import Table from '../components/shared/Table';
import { useNavigate } from 'react-router-dom';
import InputField from '../components/forms/InputField';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, XCircle, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['scheduled','confirmed','in-progress','completed','cancelled','no-show'];
const TYPES    = ['consultation','follow-up','emergency','routine-checkup','specialist'];

const emptyForm = {
  patient:'', doctor:'', appointmentDate:'', appointmentTime:'',
  type:'consultation', status:'scheduled', symptoms:'', notes:''
};

const statusBadge = (s) => {
  const m = { scheduled:'badge-info', confirmed:'badge-success', completed:'badge-purple', cancelled:'badge-danger', 'in-progress':'badge-warning', 'no-show':'badge-gray' };
  return m[s] || 'badge-gray';
};

export default function Appointments() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [patients,     setPatients]     = useState([]);
  const [doctors,      setDoctors]      = useState([]);
  const [slots,        setSlots]        = useState([]);
  const [total,        setTotal]        = useState(0);
  const [loading,      setLoading]      = useState(true);
  const [dateFilter,   setDateFilter]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page,         setPage]         = useState(1);
  const [modal,        setModal]        = useState(null);
  const [selected,     setSelected]     = useState(null);
  const [form,         setForm]         = useState(emptyForm);
  const [saving,       setSaving]       = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await appointmentAPI.getAll({ date: dateFilter, status: statusFilter, page, limit: 10 });
      setAppointments(data.appointments || []);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  }, [dateFilter, statusFilter, page]);

  useEffect(()=>{ fetchAll(); },[fetchAll]);

  useEffect(()=>{
    patientAPI.getAll({ limit:200 }).then(d=>setPatients(d.patients||[]));
    doctorAPI.getAll().then(d=>setDoctors(d.doctors||[]));
  },[]);

  useEffect(()=>{
    if (form.doctor && form.appointmentDate) {
      doctorAPI.getSlots(form.doctor, form.appointmentDate).then(d=>setSlots(d.slots||[]));
    } else { setSlots([]); }
  },[form.doctor, form.appointmentDate]);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const openAdd   = () => { setForm(emptyForm); setSlots([]); setModal('add'); };
  const openEdit  = (a) => {
    setSelected(a);
    setForm({
      ...a,
      patient: a.patient?._id||'',
      doctor:  a.doctor?._id||'',
      appointmentDate: a.appointmentDate ? a.appointmentDate.slice(0,10) : '',
      symptoms: (a.symptoms||[]).join(', ')
    });
    setModal('edit');
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, symptoms: form.symptoms ? form.symptoms.split(',').map(s=>s.trim()).filter(Boolean) : [] };
      if (modal==='add') {
        await appointmentAPI.create(payload);
        toast.success('Appointment scheduled');
      } else {
        await appointmentAPI.update(selected._id, payload);
        toast.success('Appointment updated');
      }
      closeModal(); fetchAll();
    } catch (err) { toast.error(err.error||'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleCancel = async (a) => {
    const reason = window.prompt('Reason for cancellation (optional):');
    if (reason === null) return;
    try {
      await appointmentAPI.cancel(a._id, reason);
      toast.success('Appointment cancelled');
      fetchAll();
    } catch (err) { toast.error(err.error||'Failed to cancel'); }
  };

  const handleDelete = async (a) => {
    if (!window.confirm('Delete this appointment?')) return;
    try { await appointmentAPI.delete(a._id); toast.success('Deleted'); fetchAll(); }
    catch (err) { toast.error(err.error||'Failed'); }
  };

  const columns = [
    { header: '#', render: a => <code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{a.appointmentId}</code> },
    { header: 'Patient', render: a => (
      <div>
        <div className="font-semibold text-slate-800 text-sm">{a.patient?.firstName} {a.patient?.lastName}</div>
        <div className="text-xs text-slate-400">{a.patient?.patientId}</div>
      </div>
    )},
    { header: 'Doctor', render: a => (
      <div>
        <div className="text-sm font-semibold">Dr. {a.doctor?.firstName} {a.doctor?.lastName}</div>
        <div className="text-xs text-slate-400">{a.doctor?.specialization}</div>
      </div>
    )},
    { header: 'Date & Time', render: a => (
      <div className="text-sm">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <Calendar size={12} className="text-slate-400" />
          {a.appointmentDate ? format(new Date(a.appointmentDate),'MMM d, yyyy') : '—'}
        </div>
        <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-0.5">
          <Clock size={11}/>{a.appointmentTime}
        </div>
      </div>
    )},
    { header: 'Type', render: a => <span className="text-xs capitalize text-slate-600 font-medium">{a.type}</span> },
    { header: 'Status', render: a => <span className={`badge capitalize ${statusBadge(a.status)}`}>{a.status}</span> },
    { header: 'Actions', render: a => (
      <div className="flex gap-1.5">
        {user?.role !== 'patient' && (
          <button className="btn btn-secondary btn-icon btn-sm" onClick={()=>openEdit(a)}><Edit2 size={13}/></button>
        )}
        {!['cancelled','completed'].includes(a.status) && (
          <button className="btn btn-outline btn-icon btn-sm text-amber-600 border-amber-200 hover:bg-amber-50" onClick={()=>handleCancel(a)} title="Cancel">
            <XCircle size={13}/>
          </button>
        )}
        {user?.role === 'admin' && (
          <button className="btn btn-danger btn-icon btn-sm" onClick={()=>handleDelete(a)}><Trash2 size={13}/></button>
        )}
      </div>
    )},
  ];

  const totalPages = Math.ceil(total/10);
  const minDate = new Date().toISOString().split('T')[0];

  // Patients use their own dashboard for appointments
  useEffect(() => {
    if (user?.role === 'patient') navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  if (user?.role === 'patient') return null;

  return (
    <div>
      <Header title="Appointments" subtitle={`${total} total appointments`} />
      <div className="p-6 space-y-5">

        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-3 flex-wrap flex-1">
            <input type="date" className="form-control w-44" value={dateFilter}
              onChange={e=>{setDateFilter(e.target.value);setPage(1);}} />
            <select className="form-control w-40" value={statusFilter} onChange={e=>{setStatusFilter(e.target.value);setPage(1);}}>
              <option value="">All Status</option>
              {STATUSES.map(s=><option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
            {(dateFilter||statusFilter) && (
              <button className="btn btn-outline btn-sm" onClick={()=>{setDateFilter('');setStatusFilter('');setPage(1);}}>Clear</button>
            )}
          </div>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16}/> Schedule</button>
        </div>

        <div className="card">
          <Table columns={columns} data={appointments} loading={loading} emptyMessage="No appointments found." />
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
              <span className="text-xs text-slate-400">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
                <button className="btn btn-secondary btn-sm" disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}>Next →</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modal==='add'||modal==='edit'} onClose={closeModal}
        title={modal==='add'?'Schedule Appointment':'Edit Appointment'} size="md"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : modal==='add' ? 'Schedule' : 'Save Changes'}
            </button>
          </>
        }>
        <div className="space-y-4">
          <InputField label="Patient" type="select" value={form.patient} onChange={e=>set('patient',e.target.value)} required
            options={patients.map(p=>({ value:p._id, label:`${p.firstName} ${p.lastName} (${p.patientId})` }))} />
          <InputField label="Doctor" type="select" value={form.doctor} onChange={e=>{set('doctor',e.target.value);set('appointmentTime','');}} required
            options={doctors.map(d=>({ value:d._id, label:`Dr. ${d.firstName} ${d.lastName} — ${d.specialization}` }))} />
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Date" type="date" value={form.appointmentDate}
              onChange={e=>{set('appointmentDate',e.target.value);set('appointmentTime','');}}
              required />
            <div className="form-group">
              <label className="form-label">Time <span className="text-red-500">*</span></label>
              {slots.length > 0 ? (
                <select className="form-control" value={form.appointmentTime} onChange={e=>set('appointmentTime',e.target.value)} required>
                  <option value="">Select slot</option>
                  {slots.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
              ) : (
                <input type="time" className="form-control" value={form.appointmentTime}
                  onChange={e=>set('appointmentTime',e.target.value)} required />
              )}
              {form.doctor && form.appointmentDate && slots.length === 0 && (
                <p className="text-xs text-amber-500 mt-1">No schedule found for this day. Enter time manually.</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Type" type="select" value={form.type} onChange={e=>set('type',e.target.value)} options={TYPES} />
            {modal==='edit' && (
              <InputField label="Status" type="select" value={form.status} onChange={e=>set('status',e.target.value)} options={STATUSES} />
            )}
          </div>
          <InputField label="Symptoms (comma-separated)" value={form.symptoms} onChange={e=>set('symptoms',e.target.value)} hint="e.g. Fever, Headache" />
          <InputField label="Notes" type="textarea" value={form.notes} onChange={e=>set('notes',e.target.value)} rows={2} />
        </div>
      </Modal>
    </div>
  );
}
