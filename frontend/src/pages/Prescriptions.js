import React, { useState, useEffect, useCallback } from 'react';
import { prescriptionAPI, patientAPI, doctorAPI, appointmentAPI, aiAPI } from '../api/axios';
import Header from '../components/shared/Header';
import Modal from '../components/shared/Modal';
import Table from '../components/shared/Table';
import InputField from '../components/forms/InputField';
import toast from 'react-hot-toast';
import { Plus, Trash2, Eye, Edit2, FileText, Pill, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const emptyMedicine = { name: '', dosage: '', frequency: '', duration: '', notes: '' };

const emptyForm = {
  patient: '', doctor: '', appointment: '',
  diagnosis: '', instructions: '', tests: '',
  followUpDate: '', medicines: [{ ...emptyMedicine }]
};

function MedicineRow({ med, idx, onChange, onRemove, canRemove }) {
  const set = (field, val) => onChange(idx, field, val);
  return (
    <div className="grid grid-cols-12 gap-2 items-start bg-slate-50 rounded-xl p-3 border border-slate-100">
      <div className="col-span-3">
        <input className="form-control text-xs py-2" placeholder="Medicine name *"
          value={med.name} onChange={e => set('name', e.target.value)} required />
      </div>
      <div className="col-span-2">
        <input className="form-control text-xs py-2" placeholder="Dosage *"
          value={med.dosage} onChange={e => set('dosage', e.target.value)} required />
      </div>
      <div className="col-span-2">
        <input className="form-control text-xs py-2" placeholder="Frequency *"
          value={med.frequency} onChange={e => set('frequency', e.target.value)} required />
      </div>
      <div className="col-span-2">
        <input className="form-control text-xs py-2" placeholder="Duration *"
          value={med.duration} onChange={e => set('duration', e.target.value)} required />
      </div>
      <div className="col-span-2">
        <input className="form-control text-xs py-2" placeholder="Notes"
          value={med.notes} onChange={e => set('notes', e.target.value)} />
      </div>
      <div className="col-span-1 flex justify-center pt-1">
        {canRemove && (
          <button type="button" onClick={() => onRemove(idx)}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

function PrescriptionForm({ form, setForm, patients, doctors, appointments, userRole }) {
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const isDoctor = userRole === 'doctor';

  const updateMed = (idx, field, val) => {
    const medicines = [...form.medicines];
    medicines[idx] = { ...medicines[idx], [field]: val };
    setForm(f => ({ ...f, medicines }));
  };

  const addMed    = () => setForm(f => ({ ...f, medicines: [...f.medicines, { ...emptyMedicine }] }));
  const removeMed = (idx) => setForm(f => ({ ...f, medicines: f.medicines.filter((_, i) => i !== idx) }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <InputField label="Patient" type="select" value={form.patient}
          onChange={e => set('patient', e.target.value)} required
          options={patients.map(p => ({ value: p._id, label: `${p.firstName} ${p.lastName} (${p.patientId})` }))} />
        {/* Doctor field — hidden for doctors (backend enforces their own ID) */}
        {!isDoctor && (
          <InputField label="Doctor" type="select" value={form.doctor}
            onChange={e => set('doctor', e.target.value)} required
            options={doctors.map(d => ({ value: d._id, label: `Dr. ${d.firstName} ${d.lastName}` }))} />
        )}
        <InputField label="Linked Appointment (optional)" type="select" value={form.appointment}
          onChange={e => set('appointment', e.target.value)}
          options={appointments.map(a => ({ value: a._id, label: `${a.appointmentId} — ${a.patient?.firstName} ${a.patient?.lastName}` }))} />
        <InputField label="Follow-up Date" type="date" value={form.followUpDate}
          onChange={e => set('followUpDate', e.target.value)} />
      </div>

      <InputField label="Diagnosis *" type="textarea" value={form.diagnosis}
        onChange={e => set('diagnosis', e.target.value)} rows={2} required />

      {/* Medicines */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="form-label mb-0">Medicines *</label>
          <button type="button" onClick={addMed}
            className="btn btn-outline btn-sm text-green-700 border-green-200 hover:bg-green-50">
            <Plus size={13} /> Add Medicine
          </button>
        </div>
        {/* Column headers */}
        <div className="grid grid-cols-12 gap-2 px-3 mb-1.5 text-xs font-bold text-slate-400 uppercase tracking-wide">
          <div className="col-span-3">Name</div>
          <div className="col-span-2">Dosage</div>
          <div className="col-span-2">Frequency</div>
          <div className="col-span-2">Duration</div>
          <div className="col-span-2">Notes</div>
          <div className="col-span-1"></div>
        </div>
        <div className="space-y-2">
          {form.medicines.map((med, idx) => (
            <MedicineRow key={idx} med={med} idx={idx}
              onChange={updateMed} onRemove={removeMed} canRemove={form.medicines.length > 1} />
          ))}
        </div>
      </div>

      <InputField label="Recommended Tests (comma-separated)" value={form.tests}
        onChange={e => set('tests', e.target.value)} hint="e.g. CBC, Blood Sugar, Lipid Profile" />

      <InputField label="Special Instructions" type="textarea" value={form.instructions}
        onChange={e => set('instructions', e.target.value)} rows={2}
        hint="Dietary advice, activity restrictions, etc." />
    </div>
  );
}

function PrescriptionView({ rx }) {
  if (!rx) return null;
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between pb-4 border-b">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileText size={18} className="text-green-600" />
            <h3 className="font-bold text-slate-900 text-lg">Prescription</h3>
          </div>
          <code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{rx.prescriptionId}</code>
        </div>
        <div className="text-right text-sm text-slate-500">
          <div className="font-semibold text-slate-800">
            {rx.createdAt ? format(new Date(rx.createdAt), 'MMM d, yyyy') : '—'}
          </div>
          <div className="text-xs">Date issued</div>
        </div>
      </div>

      {/* Patient & Doctor */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Patient</div>
          <div className="font-bold text-slate-800">{rx.patient?.firstName} {rx.patient?.lastName}</div>
          <div className="text-sm text-slate-500">{rx.patient?.patientId}</div>
          {rx.patient?.bloodGroup && <div className="text-xs text-blue-600 mt-1">Blood: {rx.patient.bloodGroup}</div>}
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <div className="text-xs font-bold text-green-600 uppercase tracking-wider mb-2">Doctor</div>
          <div className="font-bold text-slate-800">Dr. {rx.doctor?.firstName} {rx.doctor?.lastName}</div>
          <div className="text-sm text-slate-500">{rx.doctor?.specialization}</div>
          {rx.doctor?.licenseNumber && <div className="text-xs text-green-600 mt-1">Lic: {rx.doctor.licenseNumber}</div>}
        </div>
      </div>

      {/* Diagnosis */}
      <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
        <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Diagnosis</div>
        <div className="text-slate-800 font-semibold">{rx.diagnosis}</div>
      </div>

      {/* Medicines */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Pill size={15} className="text-green-600" />
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prescribed Medicines</div>
        </div>
        <div className="space-y-2">
          {rx.medicines?.map((m, i) => (
            <div key={i} className="flex items-start gap-4 bg-slate-50 rounded-xl p-3 border border-slate-100">
              <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold flex-shrink-0">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="font-bold text-slate-800">{m.name}</div>
                <div className="flex flex-wrap gap-3 mt-1">
                  <span className="text-xs text-slate-500"><span className="font-semibold">Dose:</span> {m.dosage}</span>
                  <span className="text-xs text-slate-500"><span className="font-semibold">Freq:</span> {m.frequency}</span>
                  <span className="text-xs text-slate-500"><span className="font-semibold">Duration:</span> {m.duration}</span>
                </div>
                {m.notes && <div className="text-xs text-slate-400 mt-1 italic">{m.notes}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tests */}
      {rx.tests?.length > 0 && (
        <div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Recommended Tests</div>
          <div className="flex flex-wrap gap-2">
            {rx.tests.map((t, i) => <span key={i} className="badge badge-info">{t}</span>)}
          </div>
        </div>
      )}

      {/* Instructions */}
      {rx.instructions && (
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Special Instructions</div>
          <div className="text-sm text-slate-700">{rx.instructions}</div>
        </div>
      )}

      {/* Follow-up */}
      {rx.followUpDate && (
        <div className="flex items-center gap-2 text-sm text-slate-600 bg-purple-50 rounded-xl p-3 border border-purple-100">
          <span className="font-bold text-purple-700">Follow-up Date:</span>
          {format(new Date(rx.followUpDate), 'MMMM d, yyyy')}
        </div>
      )}
    </div>
  );
}

export default function Prescriptions() {
  const { user } = useAuth();
  const canWrite = ['admin', 'doctor'].includes(user?.role);

  const [prescriptions, setPrescriptions] = useState([]);
  const [patients,      setPatients]      = useState([]);
  const [doctors,       setDoctors]       = useState([]);
  const [appointments,  setAppointments]  = useState([]);
  const [total,         setTotal]         = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [page,          setPage]          = useState(1);
  const [modal,         setModal]         = useState(null);
  const [selected,      setSelected]      = useState(null);
  const [form,          setForm]          = useState(emptyForm);
  const [saving,        setSaving]        = useState(false);
  const [aiLoading,     setAiLoading]     = useState(false); // AI prescription assistant

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await prescriptionAPI.getAll({ page, limit: 10 });
      setPrescriptions(data.prescriptions || []);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load prescriptions'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    patientAPI.getAll({ limit: 200 }).then(d => setPatients(d.patients || []));
    doctorAPI.getAll().then(d => setDoctors(d.doctors || []));
    appointmentAPI.getAll({ limit: 200, status: 'completed' }).then(d => setAppointments(d.appointments || []));
  }, []);

  const openAdd  = () => { setForm(emptyForm); setModal('add'); };
  const openEdit = (rx) => {
    setSelected(rx);
    setForm({
      ...rx,
      patient:     rx.patient?._id || '',
      doctor:      rx.doctor?._id  || '',
      appointment: rx.appointment?._id || '',
      followUpDate: rx.followUpDate ? rx.followUpDate.slice(0, 10) : '',
      tests: (rx.tests || []).join(', '),
      medicines: rx.medicines?.length ? rx.medicines : [{ ...emptyMedicine }]
    });
    setModal('edit');
  };
  const openView = async (rx) => {
    try {
      const data = await prescriptionAPI.getById(rx._id);
      setSelected(data.prescription);
      setModal('view');
    } catch { toast.error('Failed to load prescription'); }
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.medicines.some(m => m.name.trim())) {
      toast.error('Add at least one medicine');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        tests: form.tests ? form.tests.split(',').map(s => s.trim()).filter(Boolean) : [],
        medicines: form.medicines.filter(m => m.name.trim()),
        appointment: form.appointment || undefined,
      };
      if (modal === 'add') {
        await prescriptionAPI.create(payload);
        toast.success('Prescription created');
      } else {
        await prescriptionAPI.update(selected._id, payload);
        toast.success('Prescription updated');
      }
      closeModal();
      fetchAll();
    } catch (err) {
      toast.error(err.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  // AI Prescription Assistant — fills medicines from symptoms/diagnosis
  const handleAISuggest = async () => {
    if (!form.diagnosis && !form.symptoms) {
      toast.error('Enter a diagnosis or symptoms first before using AI assist.');
      return;
    }
    setAiLoading(true);
    try {
      const data = await aiAPI.prescriptionAI({
        symptoms:          form.symptoms || '',
        diagnosis:         form.diagnosis || '',
        patientAge:        '',
        patientAllergies:  '',
      });
      const s = data.suggestion;
      // Merge AI suggested medicines with existing ones
      const aiMeds = (s.suggestedMedicines || []).map(m => ({
        name:      m.name || '',
        dosage:    m.dosage || '',
        frequency: m.frequency || '',
        duration:  m.duration || '',
        notes:     m.notes || '',
      }));
      setForm(f => ({
        ...f,
        medicines:    [...(f.medicines.filter(m => m.name.trim())), ...aiMeds],
        instructions: s.generalInstructions || f.instructions,
        tests:        (s.recommendedTests || []).join(', ') || f.tests,
        followUpDate: s.followUpDays
          ? new Date(Date.now() + s.followUpDays * 86400000).toISOString().slice(0, 10)
          : f.followUpDate,
      }));
      toast.success(`AI suggested ${aiMeds.length} medicine(s). Review before saving.`);
    } catch (err) {
      if (err.error?.includes('not configured')) {
        toast.error('AI not configured. Add GEMINI_API_KEY to backend .env');
      } else {
        toast.error('AI assist failed. Try again.');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleDelete = async (rx) => {
    if (!window.confirm('Delete this prescription?')) return;
    try {
      await prescriptionAPI.delete(rx._id);
      toast.success('Deleted');
      fetchAll();
    } catch (err) { toast.error(err.error || 'Failed'); }
  };

  const columns = [
    { header: 'Rx ID', render: rx => <code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{rx.prescriptionId}</code> },
    { header: 'Patient', render: rx => (
      <div>
        <div className="font-semibold text-sm text-slate-800">{rx.patient?.firstName} {rx.patient?.lastName}</div>
        <div className="text-xs text-slate-400">{rx.patient?.patientId}</div>
      </div>
    )},
    { header: 'Doctor', render: rx => (
      <div className="text-sm">
        <div className="font-semibold">Dr. {rx.doctor?.firstName} {rx.doctor?.lastName}</div>
        <div className="text-xs text-slate-400">{rx.doctor?.specialization}</div>
      </div>
    )},
    { header: 'Diagnosis', render: rx => (
      <span className="text-sm text-slate-600 line-clamp-1 max-w-xs">{rx.diagnosis}</span>
    )},
    { header: 'Medicines', render: rx => (
      <span className="badge badge-success">{rx.medicines?.length || 0} medicine{rx.medicines?.length !== 1 ? 's' : ''}</span>
    )},
    { header: 'Date', render: rx => (
      <span className="text-xs text-slate-500">{rx.createdAt ? format(new Date(rx.createdAt), 'MMM d, yyyy') : '—'}</span>
    )},
    { header: 'Actions', render: rx => (
      <div className="flex gap-1.5">
        <button className="btn btn-secondary btn-icon btn-sm" onClick={() => openView(rx)} title="View"><Eye size={13} /></button>
        {canWrite && (
          <button className="btn btn-secondary btn-icon btn-sm" onClick={() => openEdit(rx)} title="Edit"><Edit2 size={13} /></button>
        )}
        {user?.role === 'admin' && (
          <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(rx)} title="Delete"><Trash2 size={13} /></button>
        )}
      </div>
    )},
  ];

  const totalPages = Math.ceil(total / 10);

  return (
    <div>
      <Header title="Prescriptions" subtitle={`${total} total prescriptions`} />
      <div className="p-6 space-y-5">

        <div className="flex justify-end">
          {canWrite && (
            <button className="btn btn-primary" onClick={openAdd}>
              <Plus size={16} /> New Prescription
            </button>
          )}
        </div>

        <div className="card">
          <Table columns={columns} data={prescriptions} loading={loading} emptyMessage="No prescriptions found." />
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
              <span className="text-xs text-slate-400">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                <button className="btn btn-secondary btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modal === 'add' || modal === 'edit'} onClose={closeModal}
        title={modal === 'add' ? 'New Prescription' : 'Edit Prescription'} size="xl"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            {canWrite && (
              <button className="btn btn-outline border-purple-200 text-purple-600 hover:bg-purple-50 flex items-center gap-1.5"
                onClick={handleAISuggest} disabled={aiLoading} type="button">
                {aiLoading
                  ? <><div className="w-3.5 h-3.5 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin" /> AI thinking...</>
                  : <><Sparkles size={14} /> AI Assist</>}
              </button>
            )}
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : modal === 'add' ? 'Create Prescription' : 'Save Changes'}
            </button>
          </>
        }>
        <PrescriptionForm form={form} setForm={setForm}
          patients={patients} doctors={doctors} appointments={appointments} userRole={user?.role} />
      </Modal>

      {/* View Modal */}
      <Modal isOpen={modal === 'view'} onClose={closeModal} title="Prescription Details" size="lg">
        <PrescriptionView rx={selected} />
      </Modal>
    </div>
  );
}
