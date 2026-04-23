const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  dosage:    { type: String, required: true },
  frequency: { type: String, required: true },
  duration:  { type: String, required: true },
  notes:     { type: String, default: '' }
});

const PrescriptionSchema = new mongoose.Schema({
  prescriptionId: {
    type: String,
    unique: true
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  diagnosis:    { type: String, required: true },
  medicines:    { type: [MedicineSchema], required: true },
  instructions: { type: String, default: '' },
  tests:        { type: [String], default: [] },
  followUpDate: { type: Date },
  isActive:     { type: Boolean, default: true }
}, { timestamps: true });

// Auto-generate prescriptionId
PrescriptionSchema.pre('save', async function (next) {
  if (!this.prescriptionId) {
    const count = await mongoose.model('Prescription').countDocuments();
    this.prescriptionId = `RX${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Prescription', PrescriptionSchema);
