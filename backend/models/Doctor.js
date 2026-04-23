const mongoose = require('mongoose');

const ScheduleSlotSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['monday','tuesday','wednesday','thursday','friday','saturday','sunday']
  },
  startTime: { type: String },
  endTime:   { type: String },
  maxPatients: { type: Number, default: 10 }
});

const DoctorSchema = new mongoose.Schema({
  doctorId: {
    type: String,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  firstName:      { type: String, required: true, trim: true },
  lastName:       { type: String, required: true, trim: true },
  email:          { type: String, required: true, lowercase: true },
  phone:          { type: String, required: true },
  specialization: { type: String, required: true },
  department:     { type: String, required: true },
  qualification:  { type: [String], default: [] },
  experience:     { type: Number, default: 0 },
  licenseNumber:  { type: String, default: '' },
  schedule:       { type: [ScheduleSlotSchema], default: [] },
  consultationFee:{ type: Number, default: 500 },
  rating:         { type: Number, default: 0, min: 0, max: 5 },
  isAvailable:    { type: Boolean, default: true },
  bio:            { type: String, default: '' }
}, { timestamps: true });

// Auto-generate doctorId
DoctorSchema.pre('save', async function (next) {
  if (!this.doctorId) {
    const count = await mongoose.model('Doctor').countDocuments();
    this.doctorId = `DOC${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

DoctorSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

DoctorSchema.set('toJSON', { virtuals: true });
DoctorSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Doctor', DoctorSchema);
