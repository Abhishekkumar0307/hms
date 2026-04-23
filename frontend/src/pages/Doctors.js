import React, { useState, useEffect, useCallback } from 'react';
import { doctorAPI } from '../api/axios';
import Header from '../components/shared/Header';
import Modal from '../components/shared/Modal';
import InputField from '../components/forms/InputField';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, Eye, Star, Phone, Mail, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SPECS = ['Cardiology','Neurology','Orthopedics','Pediatrics','Gynecology','Dermatology','Oncology','Psychiatry','Radiology','General Medicine','Surgery','Emergency Medicine','ENT','Ophthalmology','Urology'];
const DEPTS = ['Cardiology','Neurology','Orthopedics','Pediatrics','OB/GYN','Dermatology','Oncology','Psychiatry','Radiology','Internal Medicine','Surgery','Emergency','ENT','Ophthalmology','Urology'];
const DAYS  = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

const emptyForm = {
  name:'', email:'', password:'', phone:'',
  firstName:'', lastName:'',
  specialization:'General Medicine', department:'Internal Medicine',
  qualification:'', experience:0, licenseNumber:'',
  consultationFee:500, isAvailable:true, bio:'',
  schedule: DAYS.slice(0,5).map(day=>({ day, startTime:'09:00', endTime:'17:00', maxPatients:15 }))
};

function DoctorForm({ form, setForm, isEdit }) {
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const updateSlot = (idx, field, value) => {
    const schedule = [...form.schedule];
    schedule[idx] = { ...schedule[idx], [field]: value };
    setForm(f => ({ ...f, schedule }));
  };
  const toggleDay = (day) => {
    const exists = form.schedule.find(s=>s.day===day);
    if (exists) setForm(f=>({...f, schedule: f.schedule.filter(s=>s.day!==day)}));
    else setForm(f=>({...f, schedule: [...f.schedule, {day, startTime:'09:00', endTime:'17:00', maxPatients:15}]}));
  };

  return (
    <div className="space-y-4">
      {!isEdit && (
        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <p className="text-xs font-bold text-green-800 uppercase tracking-wider mb-3">Login Credentials</p>
          <div className="grid grid-cols-3 gap-3">
            <InputField label="Full Name" value={form.name} onChange={e=>set('name',e.target.value)} required />
            <InputField label="Email" type="email" value={form.email} onChange={e=>set('email',e.target.value)} required />
            <InputField label="Password" type="password" value={form.password} onChange={e=>set('password',e.target.value)} hint="Default: doctor123" />
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <InputField label="First Name" value={form.firstName} onChange={e=>set('firstName',e.target.value)} required />
        <InputField label="Last Name"  value={form.lastName}  onChange={e=>set('lastName', e.target.value)} required />
        <InputField label="Phone" value={form.phone} onChange={e=>set('phone',e.target.value)} required />
        <InputField label="Experience (years)" type="number" value={form.experience} onChange={e=>set('experience',+e.target.value)} />
        <InputField label="Specialization" type="select" value={form.specialization} onChange={e=>set('specialization',e.target.value)} options={SPECS} required />
        <InputField label="Department" type="select" value={form.department} onChange={e=>set('department',e.target.value)} options={DEPTS} required />
        <InputField label="Consultation Fee (₹)" type="number" value={form.consultationFee} onChange={e=>set('consultationFee',+e.target.value)} />
        <InputField label="License Number" value={form.licenseNumber} onChange={e=>set('licenseNumber',e.target.value)} />
        <InputField label="Qualifications (comma-separated)" value={form.qualification} onChange={e=>set('qualification',e.target.value)} hint="e.g. MBBS, MD" />
        <InputField label="Available?" type="select" value={form.isAvailable.toString()}
          onChange={e=>set('isAvailable',e.target.value==='true')}
          options={[{value:'true',label:'Yes'},{value:'false',label:'No'}]} />
      </div>
      <InputField label="Bio" type="textarea" value={form.bio} onChange={e=>set('bio',e.target.value)} rows={2} />

      {/* Schedule */}
      <div className="border-t pt-4">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Weekly Schedule</p>
        <div className="flex flex-wrap gap-2 mb-3">
          {DAYS.map(day=>(
            <button key={day} type="button"
              onClick={()=>toggleDay(day)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                form.schedule.find(s=>s.day===day) ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}>
              {day.slice(0,3)}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {form.schedule.map((slot,idx)=>(
            <div key={slot.day} className="flex items-center gap-3 bg-slate-50 rounded-lg px-3 py-2">
              <span className="text-xs font-semibold text-slate-600 capitalize w-20">{slot.day}</span>
              <input type="time" value={slot.startTime} onChange={e=>updateSlot(idx,'startTime',e.target.value)}
                className="form-control text-xs py-1 w-28" />
              <span className="text-slate-400 text-xs">to</span>
              <input type="time" value={slot.endTime} onChange={e=>updateSlot(idx,'endTime',e.target.value)}
                className="form-control text-xs py-1 w-28" />
              <input type="number" value={slot.maxPatients} onChange={e=>updateSlot(idx,'maxPatients',+e.target.value)}
                className="form-control text-xs py-1 w-20" placeholder="Max" />
              <span className="text-xs text-slate-400">patients</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Doctors() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [doctors,  setDoctors]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [specFilter, setSpecFilter] = useState('');
  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [form,     setForm]     = useState(emptyForm);
  const [saving,   setSaving]   = useState(false);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const data = await doctorAPI.getAll({ search, specialization: specFilter });
      setDoctors(data.doctors || []);
    } catch { toast.error('Failed to load doctors'); }
    finally { setLoading(false); }
  }, [search, specFilter]);

  useEffect(()=>{ fetchDoctors(); },[fetchDoctors]);

  const openAdd  = () => { setForm(emptyForm); setModal('add'); };
  const openEdit = (d) => {
    setSelected(d);
    setForm({ ...d, name: d.fullName || `${d.firstName} ${d.lastName}`, email: d.email, password: '', qualification: (d.qualification||[]).join(', ') });
    setModal('edit');
  };
  const openView = (d) => { setSelected(d); setModal('view'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, qualification: form.qualification ? form.qualification.split(',').map(s=>s.trim()).filter(Boolean) : [] };
      if (modal==='add') {
        await doctorAPI.create(payload);
        toast.success('Doctor added successfully');
      } else {
        await doctorAPI.update(selected._id, payload);
        toast.success('Doctor updated successfully');
      }
      closeModal(); fetchDoctors();
    } catch (err) { toast.error(err.error || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Delete Dr. ${d.firstName} ${d.lastName}?`)) return;
    try { await doctorAPI.delete(d._id); toast.success('Doctor deleted'); fetchDoctors(); }
    catch (err) { toast.error(err.error || 'Failed to delete'); }
  };

  return (
    <div>
      <Header title="Doctors" subtitle={`${doctors.length} registered doctors`} />
      <div className="p-6 space-y-5">

        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-3 flex-1 min-w-0">
            <div className="relative flex-1 max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="form-control pl-9" placeholder="Search doctors..."
                value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <select className="form-control w-44" value={specFilter} onChange={e=>setSpecFilter(e.target.value)}>
              <option value="">All Specializations</option>
              {SPECS.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          {isAdmin && <button className="btn btn-primary" onClick={openAdd}><Plus size={16}/> Add Doctor</button>}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="spinner" style={{width:36,height:36,borderWidth:3}}/></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {doctors.length === 0 && (
              <div className="col-span-3 text-center py-16 text-slate-400">
                <div className="text-5xl mb-3">👨‍⚕️</div>
                <p className="font-semibold text-slate-500">No doctors found</p>
              </div>
            )}
            {doctors.map(doc => (
              <div key={doc._id} className="card hover:-translate-y-1 hover:shadow-md transition-all duration-200">
                {/* Card top */}
                <div className="bg-gradient-to-br from-slate-50 to-blue-50 px-5 py-5 text-center border-b border-slate-100">
                  <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-xl font-bold mx-auto mb-3 shadow-lg shadow-blue-200">
                    {doc.firstName[0]}{doc.lastName[0]}
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">Dr. {doc.firstName} {doc.lastName}</h3>
                  <p className="text-blue-600 text-sm font-semibold mt-0.5">{doc.specialization}</p>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${doc.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${doc.isAvailable ? 'bg-green-500' : 'bg-red-500'}`} />
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                    <span className="badge badge-gray text-xs">{doc.department}</span>
                  </div>
                </div>

                <div className="px-5 py-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone size={12}/><span>{doc.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={12}/><span className="truncate">{doc.user?.email || doc.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={12}/><span>{doc.experience} years experience</span>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-2 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-lg font-extrabold text-green-600">₹{doc.consultationFee}</span>
                  <div className="flex gap-1.5">
                    <button className="btn btn-secondary btn-icon btn-sm" onClick={()=>openView(doc)}><Eye size={13}/></button>
                    {isAdmin && <>
                      <button className="btn btn-secondary btn-icon btn-sm" onClick={()=>openEdit(doc)}><Edit2 size={13}/></button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={()=>handleDelete(doc)}><Trash2 size={13}/></button>
                    </>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modal==='add'||modal==='edit'} onClose={closeModal}
        title={modal==='add'?'Add New Doctor':'Edit Doctor'} size="lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : modal==='add' ? 'Add Doctor' : 'Save Changes'}
            </button>
          </>
        }>
        <DoctorForm form={form} setForm={setForm} isEdit={modal==='edit'} />
      </Modal>

      {/* View Modal */}
      <Modal isOpen={modal==='view'} onClose={closeModal} title="Doctor Profile" size="md">
        {selected && (
          <div className="space-y-4">
            <div className="text-center pb-4 border-b">
              <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                {selected.firstName[0]}{selected.lastName[0]}
              </div>
              <h2 className="text-xl font-bold">Dr. {selected.firstName} {selected.lastName}</h2>
              <p className="text-blue-600 font-semibold">{selected.specialization}</p>
              {selected.bio && <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">{selected.bio}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Doctor ID', selected.doctorId],
                ['Department', selected.department],
                ['Experience', `${selected.experience} years`],
                ['Fee', `₹${selected.consultationFee}`],
                ['License', selected.licenseNumber || '—'],
                ['Status', selected.isAvailable ? 'Available' : 'Unavailable'],
              ].map(([k,v])=>(
                <div key={k}>
                  <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{k}</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{v}</div>
                </div>
              ))}
            </div>
            {selected.qualification?.length > 0 && (
              <div>
                <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Qualifications</div>
                <div className="flex flex-wrap gap-2">
                  {selected.qualification.map((q,i)=><span key={i} className="badge badge-info">{q}</span>)}
                </div>
              </div>
            )}
            {selected.schedule?.length > 0 && (
              <div>
                <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Schedule</div>
                <div className="space-y-1">
                  {selected.schedule.map((s,i)=>(
                    <div key={i} className="flex items-center gap-3 text-xs bg-slate-50 rounded-lg px-3 py-2">
                      <span className="capitalize font-semibold text-slate-600 w-24">{s.day}</span>
                      <span className="text-slate-500">{s.startTime} – {s.endTime}</span>
                      <span className="text-slate-400">({s.maxPatients} patients)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
