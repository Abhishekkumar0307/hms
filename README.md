# MediCore HMS — Hospital Management System
### Full-Stack MERN + Tailwind CSS | College Project

A complete, production-grade Hospital Management System with role-based access, billing, prescriptions, and real-time analytics.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | React Hot Toast |

---

## Features

### Modules
| Module | Features |
|--------|---------|
| **Auth** | JWT login, role-based access (Admin/Doctor/Patient) |
| **Dashboard** | Stats cards, charts, recent activity |
| **Patients** | Full CRUD, search, filter, vitals, medical history |
| **Doctors** | Full CRUD, schedule management, specializations |
| **Appointments** | Book/cancel, time slots, status tracking |
| **Prescriptions** | Multi-medicine prescriptions, tests, instructions |
| **Billing** | Invoice generation, payment tracking, revenue analytics |

### Role Permissions
| Feature | Admin | Doctor | Patient |
|---------|-------|--------|---------|
| Dashboard | ✅ Full | ✅ Full | ✅ Limited |
| Patients | ✅ CRUD | ✅ View/Edit | ❌ |
| Doctors | ✅ CRUD | ✅ View | ✅ View |
| Appointments | ✅ CRUD | ✅ CRUD | ✅ View |
| Prescriptions | ✅ CRUD | ✅ Write | ✅ View |
| Billing | ✅ CRUD | ✅ Create | ❌ |

---

## Project Structure

```
hms/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── models/
│   │   ├── User.js               # Auth users
│   │   ├── Patient.js            # Patient records
│   │   ├── Doctor.js             # Doctor profiles
│   │   ├── Appointment.js        # Appointments
│   │   ├── Prescription.js       # Prescriptions
│   │   └── Bill.js               # Invoices
│   ├── routes/
│   │   ├── auth.js               # Login/Register
│   │   ├── patients.js           # Patient CRUD
│   │   ├── doctors.js            # Doctor CRUD
│   │   ├── appointments.js       # Appointment CRUD
│   │   ├── prescriptions.js      # Prescription CRUD
│   │   ├── bills.js              # Billing CRUD
│   │   └── dashboard.js          # Analytics
│   ├── middleware/
│   │   ├── auth.js               # JWT verification
│   │   └── roles.js              # Role-based access
│   ├── server.js                 # Express entry point
│   ├── seed.js                   # Dummy data seeder
│   └── .env                      # Environment variables
│
└── frontend/
    └── src/
        ├── api/axios.js          # Axios + all API methods
        ├── context/AuthContext.js # Global auth state
        ├── components/
        │   ├── shared/           # Layout, Modal, Table, Header
        │   ├── dashboard/        # StatCard
        │   └── forms/            # InputField
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Patients.js
            ├── Doctors.js
            ├── Appointments.js
            ├── Prescriptions.js
            └── Billing.js
```

---

## Setup Instructions

### Prerequisites
```bash
node -v       # v18 or higher
npm -v        # v9 or higher
mongod --version  # MongoDB installed
```

### Step 1 — Start MongoDB
**Windows (CMD as Administrator):**
```cmd
net start MongoDB
```
**Mac:**
```bash
brew services start mongodb-community
```
**Linux:**
```bash
sudo systemctl start mongod
```

### Step 2 — Setup Backend
```bash
cd backend
npm install
```

Create your `.env` file (already included):
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hms_db
JWT_SECRET=hms_super_secret_jwt_key_2024
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

Seed the database with dummy data:
```bash
node seed.js
```

Start the backend:
```bash
node server.js
# or for auto-restart:
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running on http://localhost:5000
```

### Step 3 — Setup Frontend
Open a **new terminal**:
```bash
cd frontend
npm install
npm start
```

Browser opens at `http://localhost:3000`

---

## Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@hms.com | admin123 |
| **Doctor** | arjun@hms.com | doctor123 |
| **Patient** | amit@hms.com | patient123 |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Patients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patients` | List (search, filter, paginate) |
| GET | `/api/patients/:id` | Get patient |
| POST | `/api/patients` | Create patient |
| PUT | `/api/patients/:id` | Update patient |
| DELETE | `/api/patients/:id` | Delete patient |
| POST | `/api/patients/:id/vitals` | Add vitals |

### Doctors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List doctors |
| POST | `/api/doctors` | Add doctor (admin only) |
| PUT | `/api/doctors/:id` | Update (admin only) |
| DELETE | `/api/doctors/:id` | Delete (admin only) |
| GET | `/api/doctors/:id/slots` | Get time slots |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/appointments` | List with filters |
| GET | `/api/appointments/today` | Today's appointments |
| POST | `/api/appointments` | Create appointment |
| PUT | `/api/appointments/:id` | Update appointment |
| PUT | `/api/appointments/:id/cancel` | Cancel appointment |

### Prescriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/prescriptions` | List prescriptions |
| GET | `/api/prescriptions/:id` | Get prescription |
| POST | `/api/prescriptions` | Create (doctor/admin) |
| PUT | `/api/prescriptions/:id` | Update |

### Bills
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bills` | List invoices |
| GET | `/api/bills/:id` | Get invoice |
| POST | `/api/bills` | Create invoice |
| PUT | `/api/bills/:id/pay` | Record payment |
| DELETE | `/api/bills/:id` | Delete invoice |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Summary statistics |
| GET | `/api/dashboard/charts` | Chart data |
| GET | `/api/dashboard/recent` | Recent activity |

---

## Database Schema

### User
```
name, email, password (hashed), role (admin/doctor/patient),
phone, avatar, isActive, lastLogin
```

### Patient
```
patientId (auto), firstName, lastName, email, phone,
dateOfBirth, gender, bloodGroup, address, emergencyContact,
allergies[], currentMedications[], medicalHistory[], vitals[],
insuranceInfo, status, assignedDoctor
```

### Doctor
```
doctorId (auto), user (ref), firstName, lastName, email, phone,
specialization, department, qualification[], experience,
licenseNumber, schedule[], consultationFee, rating, isAvailable, bio
```

### Appointment
```
appointmentId (auto), patient (ref), doctor (ref),
appointmentDate, appointmentTime, duration, type, status,
symptoms[], diagnosis, notes, fee, isPaid
```

### Prescription
```
prescriptionId (auto), appointment (ref), patient (ref), doctor (ref),
diagnosis, medicines[{name, dosage, frequency, duration, notes}],
instructions, tests[], followUpDate
```

### Bill
```
billId (auto), patient (ref), appointment (ref), doctor (ref),
items[{description, category, quantity, unitPrice, total}],
subtotal, discount, tax, totalAmount, paidAmount, dueAmount,
paymentStatus, paymentMethod, paymentDate
```

---

## Common Issues & Fixes

**MongoDB not running:**
```cmd
net start MongoDB  (Windows, run CMD as admin)
```

**Port already in use:**
Change `PORT=5001` in `.env`, then update proxy in `frontend/package.json`

**npm install fails:**
```bash
npm install --legacy-peer-deps
```

**JWT error on login:**
Make sure `.env` file is inside the `backend/` folder and `require('dotenv').config()` is the first line in `server.js`

---

*Built as a college project using MERN stack + Tailwind CSS*
