/**
 * prescriptions.js — Prescription Routes
 * Role rules:
 *   admin  → full CRUD
 *   doctor → creates ONLY for themselves (doctor field forced from JWT), views only theirs
 *   patient→ read-only, sees only their own
 */
const express = require('express');
const router  = express.Router();
const Prescription = require('../models/Prescription');
const Patient      = require('../models/Patient');
const Doctor       = require('../models/Doctor');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// ── GET /api/prescriptions ────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const { patient, doctor, page = 1, limit = 10 } = req.query;
    let query = {};

    if (req.user.role === 'patient') {
      const pat = await Patient.findOne({ user: req.user._id });
      if (!pat) return res.json({ success: true, total: 0, prescriptions: [] });
      query.patient = pat._id;
    } else if (req.user.role === 'doctor') {
      // Doctor sees ONLY what they wrote — server-enforced
      const doc = await Doctor.findOne({ user: req.user._id });
      if (!doc) return res.json({ success: true, total: 0, prescriptions: [] });
      query.doctor = doc._id;
    } else {
      // Admin: optional filters
      if (patient) query.patient = patient;
      if (doctor)  query.doctor  = doctor;
    }

    const total = await Prescription.countDocuments(query);
    const prescriptions = await Prescription.find(query)
      .populate('patient', 'firstName lastName patientId bloodGroup')
      .populate('doctor',  'firstName lastName specialization')
      .populate('appointment', 'appointmentId appointmentDate')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, total, prescriptions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/prescriptions/:id ────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'firstName lastName patientId dateOfBirth bloodGroup allergies')
      .populate('doctor',  'firstName lastName specialization licenseNumber')
      .populate('appointment');
    if (!prescription) return res.status(404).json({ success: false, error: 'Prescription not found.' });
    res.json({ success: true, prescription });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/prescriptions — admin & doctor only ─────────────────────
router.post('/', protect, authorize('admin', 'doctor'), async (req, res) => {
  try {
    let data = { ...req.body };

    // CRITICAL: doctor field is ALWAYS taken from JWT, never from the request body
    if (req.user.role === 'doctor') {
      const doc = await Doctor.findOne({ user: req.user._id });
      if (!doc) return res.status(400).json({ success: false, error: 'Doctor profile not found.' });
      data.doctor = doc._id; // override whatever the client sent
    }

    const prescription = await Prescription.create(data);
    await prescription.populate('patient', 'firstName lastName patientId');
    await prescription.populate('doctor',  'firstName lastName specialization');

    res.status(201).json({ success: true, prescription });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT /api/prescriptions/:id — admin & doctor only ─────────────────
router.put('/:id', protect, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Doctor cannot reassign the prescription to another doctor
    if (req.user.role === 'doctor') delete updateData.doctor;

    const prescription = await Prescription.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('patient', 'firstName lastName')
      .populate('doctor',  'firstName lastName');
    if (!prescription) return res.status(404).json({ success: false, error: 'Prescription not found.' });

    res.json({ success: true, prescription });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/prescriptions/:id — admin only ────────────────────────
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Prescription.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Prescription deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
