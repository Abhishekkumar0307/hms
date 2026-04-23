/**
 * server.js — MediCore HMS Backend Entry Point
 * Includes Socket.io for real-time notifications
 */
require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const morgan     = require('morgan');
const http       = require('http');
const { Server } = require('socket.io');
const connectDB  = require('./config/db');

// ── Routes ────────────────────────────────────────────────────────────
const authRoutes         = require('./routes/auth');
const patientRoutes      = require('./routes/patients');
const doctorRoutes       = require('./routes/doctors');
const appointmentRoutes  = require('./routes/appointments');
const prescriptionRoutes = require('./routes/prescriptions');
const billRoutes         = require('./routes/bills');
const dashboardRoutes    = require('./routes/dashboard');
const aiRoutes           = require('./routes/ai');
const notificationRoutes = require('./routes/notifications');

connectDB();

const app    = express();
const server = http.createServer(app);

// ── Socket.io setup ───────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Make io available in routes via req.app.get('io')
app.set('io', io);

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Client sends their userId to join a personal room
  socket.on('join', (userId) => {
    if (userId) {
      socket.join(`user:${userId}`);
      console.log(`  → User ${userId} joined room user:${userId}`);
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// ── Middleware ────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ── API Routes ────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/patients',      patientRoutes);
app.use('/api/doctors',       doctorRoutes);
app.use('/api/appointments',  appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/bills',         billRoutes);
app.use('/api/dashboard',     dashboardRoutes);
app.use('/api/ai',            aiRoutes);
app.use('/api/notifications', notificationRoutes);

// ── Health check ──────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date(), version: '2.0.0' });
});

// ── 404 ───────────────────────────────────────────────────────────────
app.use('*', (req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.originalUrl} not found.` });
});

// ── Global error handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔌 Socket.io ready`);
  console.log(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
});
