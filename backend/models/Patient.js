const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  patientId: {
    type: String,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true
  },
  phone: {
    type: String,
    required: [true, 'Phone is required']
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
    default: 'Unknown'
  },
  address: {
    street: { type: String, default: '' },
    city:   { type: String, default: '' },
    state:  { type: String, default: '' },
    zip:    { type: String, default: '' }
  },
  emergencyContact: {
    name:         { type: String, default: '' },
    relationship: { type: String, default: '' },
    phone:        { type: String, default: '' }
  },
  allergies:          { type: [String], default: [] },
  currentMedications: { type: [String], default: [] },
  medicalHistory: [{
    condition:    { type: String },
    diagnosedOn:  { type: Date },
    status:       { type: String, enum: ['active', 'resolved', 'chronic'], default: 'active' },
    notes:        { type: String }
  }],
  vitals: [{
    bloodPressure:     { type: String },
    heartRate:         { type: Number },
    temperature:       { type: Number },
    weight:            { type: Number },
    height:            { type: Number },
    oxygenSaturation:  { type: Number },
    recordedAt:        { type: Date, default: Date.now }
  }],
  insuranceProvider:  { type: String, default: '' },
  insuranceNumber:    { type: String, default: '' },
  status: {
    type: String,
    enum: ['active', 'inactive', 'critical', 'discharged'],
    default: 'active'
  },
  assignedDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor'
  }
}, { timestamps: true });

// Auto-generate patientId
PatientSchema.pre('save', async function (next) {
  if (!this.patientId) {
    const count = await mongoose.model('Patient').countDocuments();
    this.patientId = `PAT${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

// Virtual: full name
PatientSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual: age
PatientSchema.virtual('age').get(function () {
  if (!this.dateOfBirth) return null;
  const diff = Date.now() - new Date(this.dateOfBirth).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
});

PatientSchema.set('toJSON', { virtuals: true });
PatientSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Patient', PatientSchema);
