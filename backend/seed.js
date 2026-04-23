require('dotenv').config();
const mongoose = require('mongoose');
const User         = require('./models/User');
const Doctor       = require('./models/Doctor');
const Patient      = require('./models/Patient');
const Appointment  = require('./models/Appointment');
const Prescription = require('./models/Prescription');
const Bill         = require('./models/Bill');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hms_db');
  console.log('✅ MongoDB connected for seeding');
};

// ── Seed Data ──────────────────────────────────────────────────────

const usersData = [
  { name: 'Admin User',      email: 'admin@hms.com',   password: 'admin123',   role: 'admin',   phone: '9000000001' },
  { name: 'Dr. Arjun Sharma',email: 'arjun@hms.com',  password: 'doctor123',  role: 'doctor',  phone: '9000000002' },
  { name: 'Dr. Priya Verma', email: 'priya@hms.com',  password: 'doctor123',  role: 'doctor',  phone: '9000000003' },
  { name: 'Dr. Ravi Kumar',  email: 'ravi@hms.com',   password: 'doctor123',  role: 'doctor',  phone: '9000000004' },
  { name: 'Dr. Sunita Patel',email: 'sunita@hms.com', password: 'doctor123',  role: 'doctor',  phone: '9000000005' },
  { name: 'Dr. Vikram Singh',email: 'vikram@hms.com', password: 'doctor123',  role: 'doctor',  phone: '9000000006' },
  { name: 'Amit Gupta',      email: 'amit@hms.com',   password: 'patient123', role: 'patient', phone: '9000000007' },
  { name: 'Kavya Reddy',     email: 'kavya@hms.com',  password: 'patient123', role: 'patient', phone: '9000000008' },
];

const doctorsData = [
  {
    firstName: 'Arjun', lastName: 'Sharma',
    email: 'arjun@hms.com', phone: '9000000002',
    specialization: 'Cardiology', department: 'Cardiology',
    qualification: ['MBBS', 'MD Cardiology', 'DM'],
    experience: 12, licenseNumber: 'MCI-12345',
    consultationFee: 800, isAvailable: true,
    bio: 'Senior cardiologist with 12 years of experience in interventional cardiology.',
    schedule: [
      { day: 'monday',    startTime: '09:00', endTime: '17:00', maxPatients: 15 },
      { day: 'tuesday',   startTime: '09:00', endTime: '17:00', maxPatients: 15 },
      { day: 'wednesday', startTime: '09:00', endTime: '13:00', maxPatients: 8  },
      { day: 'thursday',  startTime: '09:00', endTime: '17:00', maxPatients: 15 },
      { day: 'friday',    startTime: '09:00', endTime: '15:00', maxPatients: 12 },
    ]
  },
  {
    firstName: 'Priya', lastName: 'Verma',
    email: 'priya@hms.com', phone: '9000000003',
    specialization: 'Neurology', department: 'Neurology',
    qualification: ['MBBS', 'MD Neurology'],
    experience: 8, licenseNumber: 'MCI-23456',
    consultationFee: 700, isAvailable: true,
    bio: 'Expert neurologist specializing in stroke and epilepsy management.',
    schedule: [
      { day: 'monday',   startTime: '10:00', endTime: '18:00', maxPatients: 12 },
      { day: 'wednesday',startTime: '10:00', endTime: '18:00', maxPatients: 12 },
      { day: 'friday',   startTime: '10:00', endTime: '16:00', maxPatients: 10 },
    ]
  },
  {
    firstName: 'Ravi', lastName: 'Kumar',
    email: 'ravi@hms.com', phone: '9000000004',
    specialization: 'Orthopedics', department: 'Orthopedics',
    qualification: ['MBBS', 'MS Orthopedics'],
    experience: 15, licenseNumber: 'MCI-34567',
    consultationFee: 600, isAvailable: true,
    bio: 'Orthopedic surgeon specializing in joint replacement and sports injuries.',
    schedule: [
      { day: 'tuesday',  startTime: '08:00', endTime: '16:00', maxPatients: 14 },
      { day: 'thursday', startTime: '08:00', endTime: '16:00', maxPatients: 14 },
      { day: 'saturday', startTime: '09:00', endTime: '13:00', maxPatients: 8  },
    ]
  },
  {
    firstName: 'Sunita', lastName: 'Patel',
    email: 'sunita@hms.com', phone: '9000000005',
    specialization: 'Pediatrics', department: 'Pediatrics',
    qualification: ['MBBS', 'MD Pediatrics'],
    experience: 10, licenseNumber: 'MCI-45678',
    consultationFee: 500, isAvailable: true,
    bio: 'Dedicated pediatrician with expertise in child development and immunology.',
    schedule: [
      { day: 'monday',    startTime: '09:00', endTime: '17:00', maxPatients: 20 },
      { day: 'tuesday',   startTime: '09:00', endTime: '17:00', maxPatients: 20 },
      { day: 'thursday',  startTime: '09:00', endTime: '17:00', maxPatients: 20 },
      { day: 'friday',    startTime: '09:00', endTime: '13:00', maxPatients: 10 },
    ]
  },
  {
    firstName: 'Vikram', lastName: 'Singh',
    email: 'vikram@hms.com', phone: '9000000006',
    specialization: 'General Medicine', department: 'Internal Medicine',
    qualification: ['MBBS', 'MD Internal Medicine'],
    experience: 6, licenseNumber: 'MCI-56789',
    consultationFee: 400, isAvailable: true,
    bio: 'General physician with broad expertise in diagnosing and managing complex conditions.',
    schedule: [
      { day: 'monday',    startTime: '09:00', endTime: '18:00', maxPatients: 25 },
      { day: 'tuesday',   startTime: '09:00', endTime: '18:00', maxPatients: 25 },
      { day: 'wednesday', startTime: '09:00', endTime: '18:00', maxPatients: 25 },
      { day: 'thursday',  startTime: '09:00', endTime: '18:00', maxPatients: 25 },
      { day: 'friday',    startTime: '09:00', endTime: '18:00', maxPatients: 25 },
    ]
  }
];

const patientsData = [
  {
    firstName: 'Amit', lastName: 'Gupta',
    email: 'amit@hms.com', phone: '9000000007',
    dateOfBirth: new Date('1985-06-15'),
    gender: 'male', bloodGroup: 'B+',
    address: { street: '12 MG Road', city: 'Mathura', state: 'UP', zip: '281001' },
    emergencyContact: { name: 'Rekha Gupta', relationship: 'Wife', phone: '9111111111' },
    allergies: ['Penicillin'],
    currentMedications: ['Metformin 500mg', 'Atorvastatin 10mg'],
    medicalHistory: [
      { condition: 'Type 2 Diabetes', diagnosedOn: new Date('2018-03-10'), status: 'chronic', notes: 'Controlled with medication' },
      { condition: 'Hypertension', diagnosedOn: new Date('2020-07-22'), status: 'active' }
    ],
    vitals: [{ bloodPressure: '130/85', heartRate: 78, temperature: 37.1, weight: 74, height: 172, oxygenSaturation: 97 }],
    status: 'active', insuranceProvider: 'Star Health'
  },
  {
    firstName: 'Kavya', lastName: 'Reddy',
    email: 'kavya@hms.com', phone: '9000000008',
    dateOfBirth: new Date('1992-11-28'),
    gender: 'female', bloodGroup: 'O+',
    address: { street: '45 Civil Lines', city: 'Agra', state: 'UP', zip: '282001' },
    emergencyContact: { name: 'Ramesh Reddy', relationship: 'Father', phone: '9222222222' },
    allergies: [],
    currentMedications: [],
    status: 'active'
  },
  {
    firstName: 'Rohit', lastName: 'Mehta',
    email: 'rohit@example.com', phone: '9333333333',
    dateOfBirth: new Date('1978-03-05'),
    gender: 'male', bloodGroup: 'A-',
    address: { street: '7 Subhash Nagar', city: 'Mathura', state: 'UP', zip: '281004' },
    emergencyContact: { name: 'Sunita Mehta', relationship: 'Wife', phone: '9444444444' },
    allergies: ['Aspirin', 'Sulfa drugs'],
    currentMedications: ['Lisinopril 10mg'],
    medicalHistory: [{ condition: 'Coronary Artery Disease', diagnosedOn: new Date('2021-01-15'), status: 'active' }],
    vitals: [{ bloodPressure: '140/90', heartRate: 88, temperature: 37.3, weight: 82, height: 175, oxygenSaturation: 95 }],
    status: 'critical', insuranceProvider: 'HDFC Ergo'
  },
  {
    firstName: 'Anjali', lastName: 'Singh',
    email: 'anjali@example.com', phone: '9555555555',
    dateOfBirth: new Date('2000-08-19'),
    gender: 'female', bloodGroup: 'AB+',
    address: { street: '23 Vrindavan Road', city: 'Mathura', state: 'UP', zip: '281003' },
    emergencyContact: { name: 'Rajesh Singh', relationship: 'Father', phone: '9666666666' },
    allergies: [],
    status: 'active'
  },
  {
    firstName: 'Suresh', lastName: 'Iyer',
    email: 'suresh@example.com', phone: '9777777777',
    dateOfBirth: new Date('1960-12-01'),
    gender: 'male', bloodGroup: 'O-',
    address: { street: '88 Dampier Nagar', city: 'Mathura', state: 'UP', zip: '281001' },
    emergencyContact: { name: 'Meera Iyer', relationship: 'Wife', phone: '9888888888' },
    allergies: ['Ibuprofen'],
    medicalHistory: [
      { condition: 'Parkinson\'s Disease', diagnosedOn: new Date('2019-05-20'), status: 'chronic' },
      { condition: 'Hypertension', status: 'chronic' }
    ],
    vitals: [{ bloodPressure: '145/95', heartRate: 70, temperature: 36.8, weight: 68, height: 168, oxygenSaturation: 96 }],
    status: 'active', insuranceProvider: 'LIC Health'
  },
  {
    firstName: 'Meera', lastName: 'Joshi',
    email: 'meera@example.com', phone: '9999999999',
    dateOfBirth: new Date('1995-04-14'),
    gender: 'female', bloodGroup: 'B-',
    address: { street: '3 Holi Gate', city: 'Mathura', state: 'UP', zip: '281001' },
    emergencyContact: { name: 'Anil Joshi', relationship: 'Father', phone: '9100000001' },
    status: 'active'
  }
];

async function seed() {
  try {
    await connectDB();

    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
      Appointment.deleteMany({}),
      Prescription.deleteMany({}),
      Bill.deleteMany({})
    ]);
    console.log('🗑️  Cleared all collections');

    // Create Users
    const createdUsers = [];
    for (const u of usersData) {
      const user = await User.create(u);
      createdUsers.push(user);
    }
    console.log(`👤 Created ${createdUsers.length} users`);

    // Map email → user
    const userMap = {};
    createdUsers.forEach(u => { userMap[u.email] = u; });

    // Create Doctors (linked to user accounts)
    const createdDoctors = [];
    for (const d of doctorsData) {
      const userAccount = userMap[d.email];
      const doctor = await Doctor.create({ ...d, user: userAccount._id });
      createdDoctors.push(doctor);
    }
    console.log(`👨‍⚕️ Created ${createdDoctors.length} doctors`);

    // Create Patients (link first 2 to patient user accounts)
    const createdPatients = [];
    for (let i = 0; i < patientsData.length; i++) {
      const p = patientsData[i];
      const userAccount = i === 0 ? userMap['amit@hms.com'] : i === 1 ? userMap['kavya@hms.com'] : null;
      const assignedDoctor = createdDoctors[i % createdDoctors.length];
      const patient = await Patient.create({
        ...p,
        user: userAccount?._id,
        assignedDoctor: assignedDoctor._id
      });
      createdPatients.push(patient);
    }
    console.log(`🧑‍⚕️ Created ${createdPatients.length} patients`);

    // Create Appointments
    const apptStatuses = ['completed', 'completed', 'scheduled', 'confirmed', 'cancelled', 'completed'];
    const apptTypes    = ['consultation', 'follow-up', 'routine-checkup', 'specialist', 'consultation', 'follow-up'];
    const createdAppointments = [];

    for (let i = 0; i < 18; i++) {
      const daysOffset = i < 10 ? -(i + 1) : (i - 10);
      const apptDate = new Date();
      apptDate.setDate(apptDate.getDate() + daysOffset);

      const patient = createdPatients[i % createdPatients.length];
      const doctor  = createdDoctors[i % createdDoctors.length];
      const status  = apptStatuses[i % apptStatuses.length];

      const apt = await Appointment.create({
        patient: patient._id,
        doctor:  doctor._id,
        appointmentDate: apptDate,
        appointmentTime: `${9 + (i % 8)}:00`,
        type:    apptTypes[i % apptTypes.length],
        status,
        symptoms: ['Headache', 'Fever'].slice(0, (i % 2) + 1),
        fee: doctor.consultationFee,
        isPaid: status === 'completed',
        createdBy: userMap['admin@hms.com']._id
      });
      createdAppointments.push(apt);
    }
    console.log(`📅 Created ${createdAppointments.length} appointments`);

    // Create Prescriptions for completed appointments
    const completedApts = createdAppointments.filter(a => a.status === 'completed');
    const medicines = [
      [{ name: 'Paracetamol', dosage: '500mg', frequency: 'Twice daily', duration: '5 days', notes: 'After meals' },
       { name: 'Amoxicillin', dosage: '250mg', frequency: 'Three times daily', duration: '7 days', notes: 'With water' }],
      [{ name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', duration: '30 days', notes: 'With meals' }],
      [{ name: 'Atorvastatin', dosage: '10mg', frequency: 'Once at night', duration: '30 days', notes: 'Avoid grapefruit' },
       { name: 'Aspirin', dosage: '75mg', frequency: 'Once daily', duration: '30 days', notes: 'After breakfast' }],
    ];

    const createdPrescriptions = [];
    for (let i = 0; i < completedApts.length; i++) {
      const apt = completedApts[i];
      const rx = await Prescription.create({
        appointment: apt._id,
        patient:     apt.patient,
        doctor:      apt.doctor,
        diagnosis:   ['Viral Fever', 'Type 2 Diabetes', 'Hyperlipidemia'][i % 3],
        medicines:   medicines[i % medicines.length],
        instructions:'Take medicines on time. Drink plenty of water. Rest well.',
        tests:       i % 2 === 0 ? ['CBC', 'Blood Sugar Fasting'] : ['Lipid Profile'],
        followUpDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
      });
      createdPrescriptions.push(rx);
    }
    console.log(`💊 Created ${createdPrescriptions.length} prescriptions`);

    // Create Bills
    const createdBills = [];
    for (let i = 0; i < completedApts.length; i++) {
      const apt     = completedApts[i];
      const patient = createdPatients.find(p => p._id.toString() === apt.patient.toString());
      const doctor  = createdDoctors.find(d => d._id.toString() === apt.doctor.toString());

      const items = [
        { description: 'Consultation Fee', category: 'consultation', quantity: 1, unitPrice: doctor.consultationFee, total: doctor.consultationFee },
        { description: 'Lab Tests',        category: 'lab-test',    quantity: 1, unitPrice: 300, total: 300 }
      ];
      if (i % 2 === 0) {
        items.push({ description: 'Medicines', category: 'medicine', quantity: 1, unitPrice: 200, total: 200 });
      }

      const subtotal    = items.reduce((s, item) => s + item.total, 0);
      const tax         = Math.round(subtotal * 0.05);
      const totalAmount = subtotal + tax;
      const isPaid      = i % 3 !== 0;

      const bill = await Bill.create({
        patient:       patient._id,
        appointment:   apt._id,
        doctor:        doctor._id,
        items,
        subtotal,
        tax,
        discount:      0,
        totalAmount,
        paidAmount:    isPaid ? totalAmount : 0,
        dueAmount:     isPaid ? 0 : totalAmount,
        paymentStatus: isPaid ? 'paid' : 'pending',
        paymentMethod: isPaid ? 'cash' : 'pending',
        paymentDate:   isPaid ? new Date() : null,
        createdBy:     userMap['admin@hms.com']._id
      });
      createdBills.push(bill);
    }
    console.log(`🧾 Created ${createdBills.length} bills`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔐 Login Credentials:');
    console.log('   Admin:   admin@hms.com    / admin123');
    console.log('   Doctor:  arjun@hms.com    / doctor123');
    console.log('   Patient: amit@hms.com     / patient123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
