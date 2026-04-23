/**
 * Notification.js — Notification Model
 * Stores persistent notifications for users
 */
const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // Optional: broadcast to a role (admin, doctor, patient)
  recipientRole: {
    type: String,
    enum: ['admin', 'doctor', 'patient', 'all'],
    default: null,
  },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['appointment', 'prescription', 'billing', 'system', 'ai'],
    default: 'system',
  },
  isRead:  { type: Boolean, default: false },
  link:    { type: String, default: '' }, // optional frontend route
  meta:    { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
