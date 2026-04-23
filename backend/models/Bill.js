const mongoose = require('mongoose');

const BillItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['consultation', 'medicine', 'lab-test', 'procedure', 'room', 'other'],
    default: 'other'
  },
  quantity: { type: Number, default: 1 },
  unitPrice: { type: Number, required: true },
  total: { type: Number, required: true }
});

const BillSchema = new mongoose.Schema({
  billId: {
    type: String,
    unique: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor'
  },
  items:       { type: [BillItemSchema], required: true },
  subtotal:    { type: Number, required: true },
  discount:    { type: Number, default: 0 },
  tax:         { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paidAmount:  { type: Number, default: 0 },
  dueAmount:   { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'overdue', 'waived'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'insurance', 'online', 'pending'],
    default: 'pending'
  },
  paymentDate: { type: Date },
  dueDate:     { type: Date },
  notes:       { type: String, default: '' },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Auto-generate billId
BillSchema.pre('save', async function (next) {
  if (!this.billId) {
    const count = await mongoose.model('Bill').countDocuments();
    this.billId = `BILL${String(count + 1).padStart(5, '0')}`;
  }
  // Calculate due amount
  this.dueAmount = this.totalAmount - this.paidAmount;
  next();
});

module.exports = mongoose.model('Bill', BillSchema);
