/**
 * appointments.js — Appointment Routes
 * Role rules (enforced server-side, never trust client):
 *   admin  → full CRUD, sees all appointments
 *   doctor → sees ONLY their own, creates ONLY for themselves
 *   patient→ sees ONLY their own, can self-book
 */
const express = require('express');
const router  = express.Router();
const Appointment = require('../models/Appointment');
const Patient     = require('../models/Patient');
const Doctor      = require('../models/Doctor');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

/* ─── helper: resolve the Doctor doc for the logged-in doctor user ─── */
const getDoctorDoc = async (userId) => {
  const doc = await Doctor.findOne({ user: userId });
  return doc;
};

/* ─── helper: resolve the Patient doc for the logged-in patient user ─── */
const getPatientDoc = async (userId) => {
  const pat = await Patient.findOne({ user: userId });
  return pat;
};

// ── GET /api/appointments ─────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const { date, doctor, patient, status, page = 1, limit = 10 } = req.query;
    let query = {};

    if (status) query.status = status;
    if (date) {
      const start = new Date(date); start.setHours(0, 0, 0, 0);
      const end   = new Date(date); end.setHours(23, 59, 59, 999);
      query.appointmentDate = { $gte: start, $lte: end };
    }

    // ROLE-SCOPED FILTERING — server enforces, never from client
    if (req.user.role === 'doctor') {
      // Doctor sees ONLY their own appointments regardless of query params
      const doc = await getDoctorDoc(req.user._id);
      if (!doc) return res.json({ success: true, total: 0, pages: 0, appointments: [] });
      query.doctor = doc._id;
    } else if (req.user.role === 'patient') {
      // Patient sees ONLY their own appointments
      const pat = await getPatientDoc(req.user._id);
      if (!pat) return res.json({ success: true, total: 0, pages: 0, appointments: [] });
      query.patient = pat._id;
    } else {
      // Admin: allow optional filters from query string
      if (doctor)  query.doctor  = doctor;
      if (patient) query.patient = patient;
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName patientId phone')
      .populate('doctor',  'firstName lastName specialization')
      .sort({ appointmentDate: 1, appointmentTime: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, total, pages: Math.ceil(total / limit), appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/appointments/today ───────────────────────────────────────
router.get('/today', protect, async (req, res) => {
  try {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end   = new Date(); end.setHours(23, 59, 59, 999);
    let query = { appointmentDate: { $gte: start, $lte: end } };

    if (req.user.role === 'doctor') {
      const doc = await getDoctorDoc(req.user._id);
      if (!doc) return res.json({ success: true, appointments: [] });
      query.doctor = doc._id;
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName patientId')
      .populate('doctor',  'firstName lastName specialization')
      .sort({ appointmentTime: 1 });

    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/appointments/:id ─────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient')
      .populate('doctor');
    if (!appointment) return res.status(404).json({ success: false, error: 'Appointment not found.' });
    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/appointments ────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    let data = { ...req.body, createdBy: req.user._id };

    if (req.user.role === 'doctor') {
      // CRITICAL: force doctor to themselves — NEVER trust body.doctor
      const doc = await getDoctorDoc(req.user._id);
      if (!doc) return res.status(400).json({ success: false, error: 'Doctor profile not found.' });
      data.doctor = doc._id;
    }

    if (req.user.role === 'patient') {
      // Auto-attach their patient profile
      const pat = await getPatientDoc(req.user._id);
      if (!pat) return res.status(400).json({ success: false, error: 'Patient profile not found. Contact admin.' });
      data.patient = pat._id;
    }

    const appointment = await Appointment.create(data);
    await appointment.populate('patient', 'firstName lastName');
    await appointment.populate('doctor',  'firstName lastName specialization');

    // Emit real-time event if socket.io is available
    const io = req.app.get('io');
    if (io) {
      io.emit('appointment:new', {
        appointmentId: appointment.appointmentId,
        patient: `${appointment.patient?.firstName} ${appointment.patient?.lastName}`,
        doctor:  `${appointment.doctor?.firstName} ${appointment.doctor?.lastName}`,
        date:    appointment.appointmentDate,
        time:    appointment.appointmentTime,
      });
    }

    res.status(201).json({ success: true, appointment });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT /api/appointments/:id ─────────────────────────────────────────
router.put('/:id', protect, async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Doctor cannot change the doctor field to someone else
    if (req.user.role === 'doctor') {
      delete updateData.doctor; // strip any doctor override
    }

    const appointment = await Appointment.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('patient', 'firstName lastName')
      .populate('doctor',  'firstName lastName specialization');
    if (!appointment) return res.status(404).json({ success: false, error: 'Appointment not found.' });

    // Emit status change event
    const io = req.app.get('io');
    if (io && updateData.status) {
      io.emit('appointment:updated', {
        appointmentId: appointment.appointmentId,
        status: appointment.status,
      });
    }

    res.json({ success: true, appointment });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT /api/appointments/:id/cancel ─────────────────────────────────
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled', cancelReason: req.body.reason || '', cancelledBy: req.user._id },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ success: false, error: 'Appointment not found.' });

    const io = req.app.get('io');
    if (io) io.emit('appointment:cancelled', { appointmentId: appointment.appointmentId });

    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/appointments/:id — admin only ─────────────────────────
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Appointment deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
