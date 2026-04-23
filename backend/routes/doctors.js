const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// GET /api/doctors
router.get('/', protect, async (req, res) => {
  try {
    const { search, specialization, department } = req.query;
    let query = {};

    if (specialization) query.specialization = new RegExp(specialization, 'i');
    if (department)     query.department = new RegExp(department, 'i');
    if (search) {
      query.$or = [
        { firstName:      new RegExp(search, 'i') },
        { lastName:       new RegExp(search, 'i') },
        { specialization: new RegExp(search, 'i') },
        { doctorId:       new RegExp(search, 'i') }
      ];
    }

    const doctors = await Doctor.find(query).populate('user', 'email avatar isActive');
    res.json({ success: true, doctors });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/doctors/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'email avatar');
    if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found.' });
    res.json({ success: true, doctor });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/doctors — admin only, creates user + doctor profile
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, phone, ...doctorData } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, error: 'Email already registered.' });

    // Create login account
    const user = await User.create({ name, email, password: password || 'doctor123', role: 'doctor', phone });

    // Create doctor profile
    const doctor = await Doctor.create({ ...doctorData, user: user._id, email, phone: phone || doctorData.phone });

    res.status(201).json({ success: true, doctor });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT /api/doctors/:id — admin only
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found.' });
    res.json({ success: true, doctor });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// DELETE /api/doctors/:id — admin only
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found.' });
    res.json({ success: true, message: 'Doctor deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/doctors/:id/slots
router.get('/:id/slots', protect, async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found.' });

    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const daySchedule = doctor.schedule.find(s => s.day === dayName);

    if (!daySchedule) return res.json({ success: true, slots: [] });

    // Generate 30-min slots
    const slots = [];
    const [sh, sm] = daySchedule.startTime.split(':').map(Number);
    const [eh, em] = daySchedule.endTime.split(':').map(Number);
    let cur = sh * 60 + sm;
    const end = eh * 60 + em;

    while (cur < end) {
      const h = String(Math.floor(cur / 60)).padStart(2, '0');
      const m = String(cur % 60).padStart(2, '0');
      slots.push(`${h}:${m}`);
      cur += 30;
    }

    res.json({ success: true, slots });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
