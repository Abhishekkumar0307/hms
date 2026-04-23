/**
 * bills.js — Billing Routes
 * Role rules:
 *   admin  → full CRUD
 *   doctor → READ ONLY (view bills for their patients, cannot create/edit/delete)
 *   patient→ no access (handled by RoleRoute in frontend + 403 here)
 */
const express = require('express');
const router  = express.Router();
const Bill    = require('../models/Bill');
const Doctor  = require('../models/Doctor');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// ── GET /api/bills — admin sees all; doctor sees only their patient bills ──
router.get('/', protect, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const { patient, paymentStatus, page = 1, limit = 10 } = req.query;
    let query = {};
    if (paymentStatus) query.paymentStatus = paymentStatus;

    if (req.user.role === 'doctor') {
      // Doctor sees bills related to their own patients
      const doc = await Doctor.findOne({ user: req.user._id });
      if (!doc) return res.json({ success: true, total: 0, pages: 0, bills: [] });
      query.doctor = doc._id;
    } else {
      // Admin: optional patient filter
      if (patient) query.patient = patient;
    }

    const total = await Bill.countDocuments(query);
    const bills = await Bill.find(query)
      .populate('patient', 'firstName lastName patientId')
      .populate('doctor',  'firstName lastName specialization')
      .populate('appointment', 'appointmentId appointmentDate')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, total, pages: Math.ceil(total / limit), bills });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/bills/:id ────────────────────────────────────────────────
router.get('/:id', protect, authorize('admin', 'doctor'), async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('patient', 'firstName lastName patientId email phone address')
      .populate('doctor',  'firstName lastName specialization')
      .populate('appointment');
    if (!bill) return res.status(404).json({ success: false, error: 'Bill not found.' });
    res.json({ success: true, bill });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/bills — ADMIN ONLY ──────────────────────────────────────
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { items, discount = 0, tax = 0 } = req.body;
    const subtotal    = items.reduce((sum, item) => sum + item.total, 0);
    const totalAmount = subtotal - discount + tax;

    const bill = await Bill.create({
      ...req.body,
      subtotal,
      totalAmount,
      dueAmount:  totalAmount - (req.body.paidAmount || 0),
      createdBy:  req.user._id,
    });

    await bill.populate('patient', 'firstName lastName patientId');
    await bill.populate('doctor',  'firstName lastName');
    res.status(201).json({ success: true, bill });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT /api/bills/:id — ADMIN ONLY ──────────────────────────────────
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('patient', 'firstName lastName')
      .populate('doctor',  'firstName lastName');
    if (!bill) return res.status(404).json({ success: false, error: 'Bill not found.' });
    res.json({ success: true, bill });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT /api/bills/:id/pay — ADMIN ONLY ──────────────────────────────
router.put('/:id/pay', protect, authorize('admin'), async (req, res) => {
  try {
    const { paidAmount, paymentMethod } = req.body;
    const bill = await Bill.findById(req.params.id);
    if (!bill) return res.status(404).json({ success: false, error: 'Bill not found.' });

    bill.paidAmount    = paidAmount;
    bill.dueAmount     = bill.totalAmount - paidAmount;
    bill.paymentMethod = paymentMethod;
    bill.paymentDate   = new Date();
    bill.paymentStatus = bill.dueAmount <= 0 ? 'paid' : 'partial';
    await bill.save();

    res.json({ success: true, bill });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/bills/:id — ADMIN ONLY ───────────────────────────────
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Bill.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Bill deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
