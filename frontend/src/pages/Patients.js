import React, { useState, useEffect, useCallback } from 'react';
import { patientAPI, doctorAPI } from '../api/axios';
import Header from '../components/shared/Header';
import Modal from '../components/shared/Modal';
import Table from '../components/shared/Table';
import InputField from '../components/forms/InputField';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, Eye, Filter, Users } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-','Unknown'];
const STATUS_OPTS  = ['active','inactive','critical','discharged'];
const GENDERS      = ['male','female','other'];

const emptyForm = {
  firstName:'', lastName:'', email:'', phone:'',
  dateOfBirth:'', gender:'male', bloodGroup:'O+',
  status:'active', assignedDoctor:'',
  address:{ street:'', city:'', state:'', zip:'' },
  emergencyContact:{ name:'', relationship:'', phone:'' },
  allergies:'', currentMedications:''
};

function PatientForm({ form, setForm, doctors }) {
  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const setAddr = (field, value) => setForm(f => ({ ...f, address: { ...f.address, [field]: value } }));
  const setEC   = (field, value) => setForm(f => ({ ...f, emergencyContact: { ...f.emergencyContact, [field]: value } }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <InputField label="First Name" value={form.firstName} onChange={e=>set('firstName',e.target.value)} required />
        <InputField label="Last Name"  value={form.lastName}  onChange={e=>set('lastName', e.target.value)} required />
        <InputField label="Email" type="email" value={form.email} onChange={e=>set('email',e.target.value)} required />
        <InputField label="Phone" value={form.phone} onChange={e=>set('phone',e.target.value)} required />
        <InputField label="Date of Birth" type="date" value={form.dateOfBirth} onChange={e=>set('dateOfBirth',e.target.value)} required />
        <InputField label="Gender" type="select" value={form.gender} onChange={e=>set('gender',e.target.value)} options={GENDERS} required />
        <InputField label="Blood Group" type="select" value={form.bloodGroup} onChange={e=>set('bloodGroup',e.target.value)} options={BLOOD_GROUPS} />
        <InputField label="Status" type="select" value={form.status} onChange={e=>set('status',e.target.value)} options={STATUS_OPTS} />
      </div>

      <InputField label="Assigned Doctor" type="select" value={form.assignedDoctor}
        onChange={e=>set('assignedDoctor',e.target.value)}
        options={doctors.map(d=>({ value:d._id, label:`Dr. ${d.firstName} ${d.lastName} — ${d.specialization}` }))} />

      <div className="border-t pt-4">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Address</p>
        <div className="grid grid-cols-2 gap-3">
          <InputField label="Street" value={form.address.street} onChange={e=>setAddr('street',e.target.value)} />
          <InputField label="City"   value={form.address.city}   onChange={e=>setAddr('city',e.target.value)} />
          <InputField label="State"  value={form.address.state}  onChange={e=>setAddr('state',e.target.value)} />
          <InputField label="ZIP"    value={form.address.zip}    onChange={e=>setAddr('zip',e.target.value)} />
        </div>
      </div>

      <div className="border-t pt-4">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Emergency Contact</p>
        <div className="grid grid-cols-3 gap-3">
          <InputField label="Name"         value={form.emergencyContact.name}         onChange={e=>setEC('name',e.target.value)} />
          <InputField label="Relationship" value={form.emergencyContact.relationship} onChange={e=>setEC('relationship',e.target.value)} />
          <InputField label="Phone"        value={form.emergencyContact.phone}        onChange={e=>setEC('phone',e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InputField label="Allergies (comma-separated)" value={form.allergies}
          onChange={e=>set('allergies',e.target.value)} hint="e.g. Penicillin, Aspirin" />
        <InputField label="Current Medications" value={form.currentMedications}
          onChange={e=>set('currentMedications',e.target.value)} hint="e.g. Metformin 500mg" />
      </div>
    </div>
  );
}

export default function Patients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [doctors,  setDoctors]  = useState([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [status,   setStatus]   = useState('');
  const [page,     setPage]     = useState(1);
  const [modal,    setModal]    = useState(null); // null | 'add' | 'edit' | 'view'
  const [selected, setSelected] = useState(null);
  const [form,     setForm]     = useState(emptyForm);
  const [saving,   setSaving]   = useState(false);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const data = await patientAPI.getAll({ search, status, page, limit: 10 });
      setPatients(data.patients);
      setTotal(data.total);
    } catch { toast.error('Failed to load patients'); }
    finally { setLoading(false); }
  }, [search, status, page]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);
  useEffect(() => { doctorAPI.getAll().then(d => setDoctors(d.doctors || [])); }, []);

  const openAdd  = () => { setForm(emptyForm); setModal('add'); };
  const openEdit = (p) => {
    setSelected(p);
    setForm({
      ...p,
      dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0,10) : '',
      allergies: (p.allergies || []).join(', '),
      currentMedications: (p.currentMedications || []).join(', '),
      assignedDoctor: p.assignedDoctor?._id || '',
    });
    setModal('edit');
  };
  const openView = (p) => { setSelected(p); setModal('view'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        allergies: form.allergies ? form.allergies.split(',').map(s=>s.trim()).filter(Boolean) : [],
        currentMedications: form.currentMedications ? form.currentMedications.split(',').map(s=>s.trim()).filter(Boolean) : [],
      };
      if (modal === 'add') {
        await patientAPI.create(payload);
        toast.success('Patient registered successfully');
      } else {
        await patientAPI.update(selected._id, payload);
        toast.success('Patient updated successfully');
      }
      closeModal();
      fetchPatients();
    } catch (err) {
      toast.error(err.error || 'Failed to save patient');
    } finally { setSaving(false); }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete patient ${p.firstName} ${p.lastName}?`)) return;
    try {
      await patientAPI.delete(p._id);
      toast.success('Patient deleted');
      fetchPatients();
    } catch (err) { toast.error(err.error || 'Failed to delete'); }
  };

  const statusBadge = (s) => {
    const m = { active:'badge-success', critical:'badge-danger', inactive:'badge-gray', discharged:'badge-purple' };
    return m[s] || 'badge-gray';
  };

  const columns = [
    { header: 'Patient', render: p => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold">
          {p.firstName[0]}{p.lastName[0]}
        </div>
        <div>
          <div className="font-semibold text-slate-800 text-sm">{p.firstName} {p.lastName}</div>
          <div className="text-xs text-slate-400">{p.email}</div>
        </div>
      </div>
    )},
    { header: 'ID', render: p => <code className="text-xs bg-slate-100 px-2 py-0.5 rounded font-mono">{p.patientId}</code> },
    { header: 'Age/Gender', render: p => <span className="text-sm">{p.age} yrs / <span className="capitalize">{p.gender}</span></span> },
    { header: 'Blood', render: p => <span className="badge badge-info">{p.bloodGroup}</span> },
    { header: 'Phone', render: p => <span className="text-sm text-slate-600">{p.phone}</span> },
    { header: 'Status', render: p => <span className={`badge capitalize ${statusBadge(p.status)}`}>{p.status}</span> },
    { header: 'Doctor', render: p => p.assignedDoctor
      ? <span className="text-xs text-slate-600">Dr. {p.assignedDoctor.firstName} {p.assignedDoctor.lastName}</span>
      : <span className="text-xs text-slate-400">Unassigned</span>
    },
    { header: 'Actions', render: p => (
      <div className="flex gap-1.5">
        <button className="btn btn-secondary btn-icon btn-sm" onClick={()=>openView(p)} title="View"><Eye size={13} /></button>
        {user?.role !== 'patient' && <>
          <button className="btn btn-secondary btn-icon btn-sm" onClick={()=>openEdit(p)} title="Edit"><Edit2 size={13} /></button>
          {user?.role === 'admin' &&
            <button className="btn btn-danger btn-icon btn-sm" onClick={()=>handleDelete(p)} title="Delete"><Trash2 size={13} /></button>
          }
        </>}
      </div>
    )},
  ];

  const totalPages = Math.ceil(total / 10);

  return (
    <div>
      <Header title="Patients" subtitle={`${total} total patients`} />
      <div className="p-6 space-y-5">

        {/* Toolbar */}
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-3 flex-1 min-w-0">
            <div className="relative flex-1 max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="form-control pl-9" placeholder="Search patients..."
                value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} />
            </div>
            <select className="form-control w-36" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}>
              <option value="">All Status</option>
              {STATUS_OPTS.map(s=><option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
          </div>
          {user?.role !== 'patient' && (
            <button className="btn btn-primary" onClick={openAdd}>
              <Plus size={16} /> Add Patient
            </button>
          )}
        </div>

        {/* Table */}
        <div className="card">
          <Table columns={columns} data={patients} loading={loading} emptyMessage="No patients found. Add your first patient." />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
              <span className="text-xs text-slate-400">Showing {(page-1)*10+1}–{Math.min(page*10,total)} of {total}</span>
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
        title={modal==='add'?'Register New Patient':'Edit Patient'}
        size="lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : modal==='add' ? 'Register Patient' : 'Save Changes'}
            </button>
          </>
        }>
        <PatientForm form={form} setForm={setForm} doctors={doctors} />
      </Modal>

      {/* View Modal */}
      <Modal isOpen={modal==='view'} onClose={closeModal} title="Patient Details" size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xl font-bold">
                {selected.firstName[0]}{selected.lastName[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{selected.firstName} {selected.lastName}</h2>
                <div className="flex gap-2 mt-1">
                  <code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{selected.patientId}</code>
                  <span className={`badge capitalize ${
                    selected.status==='active'?'badge-success':selected.status==='critical'?'badge-danger':'badge-gray'
                  }`}>{selected.status}</span>
                  <span className="badge badge-info">{selected.bloodGroup}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Email', selected.email],
                ['Phone', selected.phone],
                ['Age', `${selected.age} years`],
                ['Gender', selected.gender],
                ['DOB', selected.dateOfBirth ? format(new Date(selected.dateOfBirth),'MMM d, yyyy') : '—'],
                ['City', selected.address?.city || '—'],
              ].map(([k,v]) => (
                <div key={k}>
                  <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{k}</div>
                  <div className="font-semibold text-slate-800 capitalize mt-0.5">{v}</div>
                </div>
              ))}
            </div>
            {selected.allergies?.length > 0 && (
              <div>
                <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Allergies</div>
                <div className="flex flex-wrap gap-2">
                  {selected.allergies.map((a,i)=><span key={i} className="badge badge-danger">{a}</span>)}
                </div>
              </div>
            )}
            {selected.currentMedications?.length > 0 && (
              <div>
                <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Current Medications</div>
                <div className="flex flex-wrap gap-2">
                  {selected.currentMedications.map((m,i)=><span key={i} className="badge badge-info">{m}</span>)}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
