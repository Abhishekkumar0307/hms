import React, { useState, useEffect, useCallback } from 'react';
import { billAPI, patientAPI, doctorAPI, appointmentAPI } from '../api/axios';
import Header from '../components/shared/Header';
import Modal from '../components/shared/Modal';
import Table from '../components/shared/Table';
import InputField from '../components/forms/InputField';
import toast from 'react-hot-toast';
import { Plus, Trash2, Eye, DollarSign, CheckCircle, Printer } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const CATEGORIES     = ['consultation', 'medicine', 'lab-test', 'procedure', 'room', 'other'];
const PAY_METHODS    = ['cash', 'card', 'upi', 'insurance', 'online'];
const PAY_STATUSES   = ['pending', 'partial', 'paid', 'overdue', 'waived'];

const emptyItem = { description: '', category: 'consultation', quantity: 1, unitPrice: 0, total: 0 };
const emptyForm = {
  patient: '', doctor: '', appointment: '',
  items: [{ ...emptyItem }],
  discount: 0, tax: 0, notes: '',
  paymentMethod: 'cash', dueDate: ''
};

const payStatusBadge = (s) => {
  const m = { paid: 'badge-success', pending: 'badge-warning', partial: 'badge-info', overdue: 'badge-danger', waived: 'badge-gray' };
  return m[s] || 'badge-gray';
};

function BillItemRow({ item, idx, onChange, onRemove, canRemove }) {
  const set = (field, val) => {
    const updated = { ...item, [field]: val };
    if (field === 'quantity' || field === 'unitPrice') {
      updated.total = (field === 'quantity' ? +val : item.quantity) * (field === 'unitPrice' ? +val : item.unitPrice);
    }
    onChange(idx, updated);
  };

  return (
    <div className="grid grid-cols-12 gap-2 items-start bg-slate-50 rounded-xl p-3 border border-slate-100">
      <div className="col-span-4">
        <input className="form-control text-xs py-2" placeholder="Description *"
          value={item.description} onChange={e => set('description', e.target.value)} required />
      </div>
      <div className="col-span-2">
        <select className="form-control text-xs py-2" value={item.category} onChange={e => set('category', e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
        </select>
      </div>
      <div className="col-span-1">
        <input type="number" min="1" className="form-control text-xs py-2" placeholder="Qty"
          value={item.quantity} onChange={e => set('quantity', +e.target.value)} />
      </div>
      <div className="col-span-2">
        <input type="number" min="0" className="form-control text-xs py-2" placeholder="Unit Price"
          value={item.unitPrice} onChange={e => set('unitPrice', +e.target.value)} />
      </div>
      <div className="col-span-2">
        <div className="form-control text-xs py-2 bg-slate-100 font-semibold text-slate-700">
          ₹{item.total.toLocaleString()}
        </div>
      </div>
      <div className="col-span-1 flex justify-center pt-1">
        {canRemove && (
          <button type="button" onClick={() => onRemove(idx)}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100">
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

function BillForm({ form, setForm, patients, doctors, appointments }) {
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const updateItem = (idx, updated) => {
    const items = [...form.items];
    items[idx] = updated;
    setForm(f => ({ ...f, items }));
  };
  const addItem    = () => setForm(f => ({ ...f, items: [...f.items, { ...emptyItem }] }));
  const removeItem = (idx) => setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

  const subtotal    = form.items.reduce((s, i) => s + (i.total || 0), 0);
  const totalAmount = subtotal - (Number(form.discount) || 0) + (Number(form.tax) || 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <InputField label="Patient *" type="select" value={form.patient}
          onChange={e => set('patient', e.target.value)} required
          options={patients.map(p => ({ value: p._id, label: `${p.firstName} ${p.lastName} (${p.patientId})` }))} />
        <InputField label="Doctor" type="select" value={form.doctor}
          onChange={e => set('doctor', e.target.value)}
          options={doctors.map(d => ({ value: d._id, label: `Dr. ${d.firstName} ${d.lastName}` }))} />
        <InputField label="Appointment" type="select" value={form.appointment}
          onChange={e => set('appointment', e.target.value)}
          options={appointments.map(a => ({ value: a._id, label: `${a.appointmentId}` }))} />
      </div>

      {/* Items */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="form-label mb-0">Bill Items *</label>
          <button type="button" onClick={addItem}
            className="btn btn-outline btn-sm text-green-700 border-green-200 hover:bg-green-50">
            <Plus size={13} /> Add Item
          </button>
        </div>
        {/* Header */}
        <div className="grid grid-cols-12 gap-2 px-3 mb-1.5 text-xs font-bold text-slate-400 uppercase tracking-wide">
          <div className="col-span-4">Description</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-1">Qty</div>
          <div className="col-span-2">Unit Price</div>
          <div className="col-span-2">Total</div>
          <div className="col-span-1"></div>
        </div>
        <div className="space-y-2">
          {form.items.map((item, idx) => (
            <BillItemRow key={idx} item={item} idx={idx}
              onChange={updateItem} onRemove={removeItem} canRemove={form.items.length > 1} />
          ))}
        </div>
      </div>

      {/* Totals */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="form-label">Discount (₹)</label>
            <input type="number" min="0" className="form-control" value={form.discount}
              onChange={e => set('discount', +e.target.value)} />
          </div>
          <div>
            <label className="form-label">Tax (₹)</label>
            <input type="number" min="0" className="form-control" value={form.tax}
              onChange={e => set('tax', +e.target.value)} />
          </div>
          <div>
            <label className="form-label">Due Date</label>
            <input type="date" className="form-control" value={form.dueDate}
              onChange={e => set('dueDate', e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5 text-sm border-t border-slate-200 pt-3">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span>
          </div>
          {form.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span><span>-₹{Number(form.discount).toLocaleString()}</span>
            </div>
          )}
          {form.tax > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Tax</span><span>+₹{Number(form.tax).toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between font-extrabold text-slate-900 text-base border-t border-slate-200 pt-2">
            <span>Total Amount</span><span>₹{totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InputField label="Payment Method" type="select" value={form.paymentMethod}
          onChange={e => set('paymentMethod', e.target.value)}
          options={PAY_METHODS.map(m => ({ value: m, label: m.toUpperCase() }))} />
        <InputField label="Notes" value={form.notes} onChange={e => set('notes', e.target.value)} />
      </div>
    </div>
  );
}

function BillView({ bill }) {
  if (!bill) return null;

  return (
    <div className="space-y-5">
      {/* Invoice Header */}
      <div className="flex items-start justify-between pb-5 border-b">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <DollarSign size={18} className="text-green-600" />
            <h3 className="font-bold text-slate-900 text-lg">Invoice</h3>
          </div>
          <code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{bill.billId}</code>
          <div className="mt-2">
            <span className={`badge capitalize ${payStatusBadge(bill.paymentStatus)}`}>{bill.paymentStatus}</span>
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-bold text-slate-800 text-base">MediCore HMS</div>
          <div className="text-slate-400 text-xs mt-1">
            Date: {bill.createdAt ? format(new Date(bill.createdAt), 'MMM d, yyyy') : '—'}
          </div>
          {bill.dueDate && (
            <div className="text-red-500 text-xs mt-0.5">
              Due: {format(new Date(bill.dueDate), 'MMM d, yyyy')}
            </div>
          )}
        </div>
      </div>

      {/* Patient & Doctor */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Bill To</div>
          <div className="font-bold text-slate-800">{bill.patient?.firstName} {bill.patient?.lastName}</div>
          <div className="text-sm text-slate-500">{bill.patient?.patientId}</div>
          {bill.patient?.phone && <div className="text-xs text-slate-400 mt-1">{bill.patient.phone}</div>}
          {bill.patient?.email && <div className="text-xs text-slate-400">{bill.patient.email}</div>}
        </div>
        {bill.doctor && (
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Doctor</div>
            <div className="font-bold text-slate-800">Dr. {bill.doctor?.firstName} {bill.doctor?.lastName}</div>
            <div className="text-sm text-slate-500">{bill.doctor?.specialization}</div>
          </div>
        )}
      </div>

      {/* Items Table */}
      <div>
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Services & Items</div>
        <div className="border border-slate-100 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-bold text-slate-500 uppercase">Description</th>
                <th className="text-center px-4 py-2.5 text-xs font-bold text-slate-500 uppercase">Category</th>
                <th className="text-center px-4 py-2.5 text-xs font-bold text-slate-500 uppercase">Qty</th>
                <th className="text-right px-4 py-2.5 text-xs font-bold text-slate-500 uppercase">Unit Price</th>
                <th className="text-right px-4 py-2.5 text-xs font-bold text-slate-500 uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {bill.items?.map((item, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{item.description}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="badge badge-gray capitalize text-xs">{item.category}</span>
                  </td>
                  <td className="px-4 py-3 text-center text-slate-600">{item.quantity}</td>
                  <td className="px-4 py-3 text-right text-slate-600">₹{item.unitPrice.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800">₹{item.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span><span>₹{bill.subtotal?.toLocaleString()}</span>
        </div>
        {bill.discount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount</span><span>-₹{bill.discount?.toLocaleString()}</span>
          </div>
        )}
        {bill.tax > 0 && (
          <div className="flex justify-between text-slate-600">
            <span>Tax</span><span>+₹{bill.tax?.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between font-extrabold text-slate-900 text-base border-t border-slate-200 pt-2">
          <span>Total Amount</span><span>₹{bill.totalAmount?.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-green-600 font-semibold">
          <span>Paid Amount</span><span>₹{bill.paidAmount?.toLocaleString()}</span>
        </div>
        {bill.dueAmount > 0 && (
          <div className="flex justify-between text-red-600 font-bold">
            <span>Due Amount</span><span>₹{bill.dueAmount?.toLocaleString()}</span>
          </div>
        )}
      </div>

      {bill.paymentMethod !== 'pending' && (
        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-xl p-3 border border-green-100">
          <CheckCircle size={15} />
          <span>Paid via <strong className="uppercase">{bill.paymentMethod}</strong></span>
          {bill.paymentDate && <span className="text-slate-400">on {format(new Date(bill.paymentDate), 'MMM d, yyyy')}</span>}
        </div>
      )}

      {bill.notes && (
        <div className="text-sm text-slate-500 italic bg-slate-50 rounded-lg p-3 border border-slate-100">
          <strong>Notes:</strong> {bill.notes}
        </div>
      )}
    </div>
  );
}

function PayModal({ bill, onClose, onPaid }) {
  const [paidAmount,   setPaidAmount]   = useState(bill?.dueAmount || 0);
  const [paymentMethod,setPaymentMethod]= useState('cash');
  const [saving,       setSaving]       = useState(false);

  const handlePay = async () => {
    setSaving(true);
    try {
      await billAPI.pay(bill._id, { paidAmount: +paidAmount, paymentMethod });
      toast.success('Payment recorded successfully');
      onPaid();
    } catch (err) {
      toast.error(err.error || 'Payment failed');
    } finally { setSaving(false); }
  };

  return (
    <Modal isOpen onClose={onClose} title="Record Payment" size="sm"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handlePay} disabled={saving}>
            {saving ? 'Processing...' : 'Record Payment'}
          </button>
        </>
      }>
      <div className="space-y-4">
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 text-sm">
          <div className="flex justify-between mb-1">
            <span className="text-slate-600">Total Amount</span>
            <span className="font-bold">₹{bill?.totalAmount?.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Due Amount</span>
            <span className="font-bold text-red-600">₹{bill?.dueAmount?.toLocaleString()}</span>
          </div>
        </div>
        <div>
          <label className="form-label">Amount Received (₹) *</label>
          <input type="number" className="form-control" value={paidAmount}
            onChange={e => setPaidAmount(e.target.value)} max={bill?.dueAmount} required />
        </div>
        <div>
          <label className="form-label">Payment Method *</label>
          <select className="form-control" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
            {PAY_METHODS.map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  );
}

export default function Billing() {
  const { user }   = useAuth();
  const isAdmin    = user?.role === 'admin';

  const [bills,        setBills]        = useState([]);
  const [patients,     setPatients]     = useState([]);
  const [doctors,      setDoctors]      = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [total,        setTotal]        = useState(0);
  const [loading,      setLoading]      = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page,         setPage]         = useState(1);
  const [modal,        setModal]        = useState(null);
  const [selected,     setSelected]     = useState(null);
  const [form,         setForm]         = useState(emptyForm);
  const [saving,       setSaving]       = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await billAPI.getAll({ paymentStatus: statusFilter, page, limit: 10 });
      setBills(data.bills || []);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load bills'); }
    finally { setLoading(false); }
  }, [statusFilter, page]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    patientAPI.getAll({ limit: 200 }).then(d => setPatients(d.patients || []));
    doctorAPI.getAll().then(d => setDoctors(d.doctors || []));
    appointmentAPI.getAll({ limit: 200 }).then(d => setAppointments(d.appointments || []));
  }, []);

  const openAdd  = () => { setForm(emptyForm); setModal('add'); };
  const openView = async (bill) => {
    try {
      const data = await billAPI.getById(bill._id);
      setSelected(data.bill);
      setModal('view');
    } catch { toast.error('Failed to load bill'); }
  };
  const openPay  = (bill) => { setSelected(bill); setModal('pay'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.items.some(i => i.description.trim())) {
      toast.error('Add at least one item');
      return;
    }
    setSaving(true);
    try {
      const items      = form.items.filter(i => i.description.trim());
      const subtotal   = items.reduce((s, i) => s + i.total, 0);
      const totalAmount= subtotal - (+form.discount || 0) + (+form.tax || 0);

      await billAPI.create({
        ...form,
        items,
        subtotal,
        totalAmount,
        paidAmount: form.paymentMethod !== 'pending' ? totalAmount : 0,
        appointment: form.appointment || undefined,
        doctor: form.doctor || undefined,
      });
      toast.success('Bill created successfully');
      closeModal();
      fetchAll();
    } catch (err) {
      toast.error(err.error || 'Failed to create bill');
    } finally { setSaving(false); }
  };

  const handleDelete = async (bill) => {
    if (!window.confirm('Delete this bill?')) return;
    try { await billAPI.delete(bill._id); toast.success('Bill deleted'); fetchAll(); }
    catch (err) { toast.error(err.error || 'Failed'); }
  };

  const columns = [
    { header: 'Bill ID', render: b => <code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{b.billId}</code> },
    { header: 'Patient', render: b => (
      <div>
        <div className="font-semibold text-sm text-slate-800">{b.patient?.firstName} {b.patient?.lastName}</div>
        <div className="text-xs text-slate-400">{b.patient?.patientId}</div>
      </div>
    )},
    { header: 'Total', render: b => (
      <span className="font-bold text-slate-800">₹{b.totalAmount?.toLocaleString()}</span>
    )},
    { header: 'Paid', render: b => (
      <span className="text-green-600 font-semibold">₹{b.paidAmount?.toLocaleString()}</span>
    )},
    { header: 'Due', render: b => (
      <span className={`font-semibold ${b.dueAmount > 0 ? 'text-red-600' : 'text-slate-400'}`}>
        ₹{b.dueAmount?.toLocaleString()}
      </span>
    )},
    { header: 'Status', render: b => (
      <span className={`badge capitalize ${payStatusBadge(b.paymentStatus)}`}>{b.paymentStatus}</span>
    )},
    { header: 'Date', render: b => (
      <span className="text-xs text-slate-500">{b.createdAt ? format(new Date(b.createdAt), 'MMM d, yyyy') : '—'}</span>
    )},
    { header: 'Actions', render: b => (
      <div className="flex gap-1.5">
        <button className="btn btn-secondary btn-icon btn-sm" onClick={() => openView(b)} title="View Invoice">
          <Eye size={13} />
        </button>
        {isAdmin && b.paymentStatus !== 'paid' && b.paymentStatus !== 'waived' && (
          <button className="btn btn-outline btn-icon btn-sm text-green-700 border-green-200 hover:bg-green-50"
            onClick={() => openPay(b)} title="Record Payment">
            <CheckCircle size={13} />
          </button>
        )}
        {isAdmin && (
          <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(b)} title="Delete">
            <Trash2 size={13} />
          </button>
        )}
      </div>
    )},
  ];

  const totalPages = Math.ceil(total / 10);

  // Summary stats
  const totalRevenue = bills.reduce((s, b) => s + (b.paidAmount || 0), 0);
  const totalDue     = bills.reduce((s, b) => s + (b.dueAmount  || 0), 0);
  const pendingCount = bills.filter(b => b.paymentStatus === 'pending').length;

  return (
    <div>
      <Header title="Billing" subtitle={`${total} total invoices`} />
      <div className="p-6 space-y-5">

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Revenue (this page)', value: `₹${totalRevenue.toLocaleString()}`, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Due Amount',          value: `₹${totalDue.toLocaleString()}`,     color: 'text-red-600',   bg: 'bg-red-50' },
            { label: 'Pending Bills',       value: pendingCount,                          color: 'text-amber-600', bg: 'bg-amber-50' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-xl p-4 border border-slate-100`}>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</div>
              <div className={`text-2xl font-extrabold ${color}`}>{value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-between">
          <select className="form-control w-40" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            {PAY_STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <button className="btn btn-primary" onClick={openAdd} style={{ display: isAdmin ? '' : 'none' }}>
            <Plus size={16} /> Create Invoice
          </button>
        </div>

        <div className="card">
          <Table columns={columns} data={bills} loading={loading} emptyMessage="No invoices found." />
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

      {/* Create Bill Modal */}
      <Modal isOpen={modal === 'add'} onClose={closeModal} title="Create Invoice" size="xl"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Creating...' : 'Create Invoice'}
            </button>
          </>
        }>
        <BillForm form={form} setForm={setForm}
          patients={patients} doctors={doctors} appointments={appointments} />
      </Modal>

      {/* View Invoice Modal */}
      <Modal isOpen={modal === 'view'} onClose={closeModal} title="Invoice Details" size="lg">
        <BillView bill={selected} />
      </Modal>

      {/* Pay Modal */}
      {modal === 'pay' && selected && (
        <PayModal bill={selected} onClose={closeModal} onPaid={() => { closeModal(); fetchAll(); }} />
      )}
    </div>
  );
}
