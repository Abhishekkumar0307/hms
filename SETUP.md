# MediCore HMS v2 — Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally
- (Optional) Google Gemini API key for AI features

---

### Backend

```bash
cd backend
npm install           # installs express, mongoose, socket.io, etc.
cp .env.example .env  # fill in your values
node seed.js          # seed demo data
npm run dev           # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install           # installs react, socket.io-client, etc.
npm start             # starts on http://localhost:3000
```

---

## 🔑 Demo Logins

| Role    | Email           | Password    |
|---------|-----------------|-------------|
| Admin   | admin@hms.com   | admin123    |
| Doctor  | arjun@hms.com   | doctor123   |
| Patient | amit@hms.com    | patient123  |

New patients → go to http://localhost:3000/register

---

## 🤖 Enable AI Features

1. Go to https://aistudio.google.com/app/apikey
2. Create a free API key
3. Add it to `backend/.env`:
   ```
   GEMINI_API_KEY=your_key_here
   ```
4. Restart backend

AI features:
- **Symptom Checker** — patients: sidebar → "Symptom Checker"
- **AI Chatbot** — patients: floating 💬 button (bottom-right)
- **AI Prescription Assistant** — doctors: "AI Assist" button in prescription modal

---

## 🔌 Real-time Notifications

Socket.io is auto-configured. No extra setup needed.
Events emitted:
- `appointment:new` — when appointment is booked
- `appointment:updated` — when status changes
- `appointment:cancelled` — when cancelled

---

## 📂 New Files Added

### Backend
| File | Purpose |
|------|---------|
| `routes/ai.js` | AI symptom checker, chatbot, prescription assist |
| `routes/notifications.js` | Notification CRUD |
| `models/Notification.js` | Notification DB schema |
| `server.js` | Updated with Socket.io + new routes |

### Frontend
| File | Purpose |
|------|---------|
| `pages/SymptomChecker.js` | AI symptom analysis page |
| `pages/Register.js` | Patient self-registration |
| `pages/PatientDashboard.js` | Patient portal with booking |
| `pages/DoctorDashboard.js` | Doctor portal |
| `components/shared/AIChatbot.js` | Floating AI chat (patients) |
| `components/shared/NotificationBell.js` | Header notification bell |
| `context/SocketContext.js` | Socket.io React context |

---

## 🔒 Security Fixes Applied

| Issue | Fix |
|-------|-----|
| Doctor could assign appts to any doctor | Backend forces `doctor = req.user` via JWT |
| Doctor could write prescriptions for any doctor | Backend strips `doctor` from body, uses JWT |
| Doctor could create/delete bills | `POST/PUT/DELETE /api/bills` locked to admin only |
| Doctor saw all appointments | GET /api/appointments scoped by doctor's own ID |
