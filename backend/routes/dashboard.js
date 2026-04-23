const express = require('express');
const router = express.Router();
const Patient     = require('../models/Patient');
const Doctor      = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Bill        = require('../models/Bill');
const { protect } = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [
      totalPatients,
      activePatients,
      criticalPatients,
      totalDoctors,
      availableDoctors,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
      totalRevenue,
      pendingBills
    ] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ status: 'active' }),
      Patient.countDocuments({ status: 'critical' }),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isAvailable: true }),
      Appointment.countDocuments({ appointmentDate: { $gte: today, $lte: todayEnd } }),
      Appointment.countDocuments({ status: 'scheduled' }),
      Appointment.countDocuments({ status: 'completed' }),
      Bill.aggregate([{ $group: { _id: null, total: { $sum: '$paidAmount' } } }]),
      Bill.countDocuments({ paymentStatus: 'pending' })
    ]);

    res.json({
      success: true,
      stats: {
        patients:     { total: totalPatients, active: activePatients, critical: criticalPatients },
        doctors:      { total: totalDoctors, available: availableDoctors },
        appointments: { today: todayAppointments, pending: pendingAppointments, completed: completedAppointments },
        billing:      { totalRevenue: totalRevenue[0]?.total || 0, pendingBills }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/dashboard/charts
router.get('/charts', protect, async (req, res) => {
  try {
    // Last 7 days appointments
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d    = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
      const dEnd = new Date(d); dEnd.setHours(23, 59, 59, 999);
      const count = await Appointment.countDocuments({ appointmentDate: { $gte: d, $lte: dEnd } });
      last7Days.push({
        date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        appointments: count
      });
    }

    // Appointments by status
    const byStatus = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Patients by status
    const patientsByStatus = await Patient.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Revenue last 6 months
    const revenueData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end   = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const result = await Bill.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end }, paymentStatus: 'paid' } },
        { $group: { _id: null, revenue: { $sum: '$paidAmount' } } }
      ]);
      revenueData.push({
        month: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        revenue: result[0]?.revenue || 0
      });
    }

    // Top departments
    const topDepts = await Doctor.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      charts: {
        weeklyAppointments: last7Days,
        appointmentsByStatus: byStatus.map(s => ({ name: s._id, value: s.count })),
        patientsByStatus:     patientsByStatus.map(s => ({ name: s._id, value: s.count })),
        revenueByMonth:       revenueData,
        topDepartments:       topDepts.map(d => ({ name: d._id, doctors: d.count }))
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/dashboard/recent
router.get('/recent', protect, async (req, res) => {
  try {
    const [recentPatients, recentAppointments, recentBills] = await Promise.all([
      Patient.find().sort({ createdAt: -1 }).limit(5).select('firstName lastName patientId status createdAt'),
      Appointment.find().sort({ createdAt: -1 }).limit(5)
        .populate('patient', 'firstName lastName')
        .populate('doctor', 'firstName lastName specialization'),
      Bill.find().sort({ createdAt: -1 }).limit(5)
        .populate('patient', 'firstName lastName')
    ]);

    res.json({ success: true, recentPatients, recentAppointments, recentBills });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
