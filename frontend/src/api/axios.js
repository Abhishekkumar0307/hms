import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hms_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hms_token');
      localStorage.removeItem('hms_user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || { error: 'Network error. Please try again.' });
  }
);

// ── Auth ──────────────────────────────────────────────────────────────
export const authAPI = {
  login:          (data) => api.post('/auth/login', data),
  register:       (data) => api.post('/auth/register', data),
  getMe:          ()     => api.get('/auth/me'),
  getMyProfile:   ()     => api.get('/auth/my-profile'),
  updateProfile:  (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ── Patients ──────────────────────────────────────────────────────────
export const patientAPI = {
  getAll:    (params)    => api.get('/patients', { params }),
  getById:   (id)        => api.get(`/patients/${id}`),
  create:    (data)      => api.post('/patients', data),
  update:    (id, data)  => api.put(`/patients/${id}`, data),
  delete:    (id)        => api.delete(`/patients/${id}`),
  addVitals: (id, data)  => api.post(`/patients/${id}/vitals`, data),
};

// ── Doctors ───────────────────────────────────────────────────────────
export const doctorAPI = {
  getAll:   (params)    => api.get('/doctors', { params }),
  getById:  (id)        => api.get(`/doctors/${id}`),
  create:   (data)      => api.post('/doctors', data),
  update:   (id, data)  => api.put(`/doctors/${id}`, data),
  delete:   (id)        => api.delete(`/doctors/${id}`),
  getSlots: (id, date)  => api.get(`/doctors/${id}/slots`, { params: { date } }),
};

// ── Appointments ──────────────────────────────────────────────────────
export const appointmentAPI = {
  getAll:   (params)      => api.get('/appointments', { params }),
  getToday: ()            => api.get('/appointments/today'),
  getById:  (id)          => api.get(`/appointments/${id}`),
  create:   (data)        => api.post('/appointments', data),
  update:   (id, data)    => api.put(`/appointments/${id}`, data),
  cancel:   (id, reason)  => api.put(`/appointments/${id}/cancel`, { reason }),
  delete:   (id)          => api.delete(`/appointments/${id}`),
};

// ── Prescriptions ─────────────────────────────────────────────────────
export const prescriptionAPI = {
  getAll:  (params)    => api.get('/prescriptions', { params }),
  getById: (id)        => api.get(`/prescriptions/${id}`),
  create:  (data)      => api.post('/prescriptions', data),
  update:  (id, data)  => api.put(`/prescriptions/${id}`, data),
  delete:  (id)        => api.delete(`/prescriptions/${id}`),
};

// ── Bills ─────────────────────────────────────────────────────────────
export const billAPI = {
  getAll:  (params)    => api.get('/bills', { params }),
  getById: (id)        => api.get(`/bills/${id}`),
  create:  (data)      => api.post('/bills', data),
  update:  (id, data)  => api.put(`/bills/${id}`, data),
  pay:     (id, data)  => api.put(`/bills/${id}/pay`, data),
  delete:  (id)        => api.delete(`/bills/${id}`),
};

// ── Dashboard ─────────────────────────────────────────────────────────
export const dashboardAPI = {
  getStats:  () => api.get('/dashboard/stats'),
  getCharts: () => api.get('/dashboard/charts'),
  getRecent: () => api.get('/dashboard/recent'),
};

// ── My Profile (patient/doctor linked doc) ────────────────────────────
export const myProfileAPI = {
  get: () => api.get('/auth/my-profile'),
};

// ── Notifications ─────────────────────────────────────────────────────
export const notificationAPI = {
  getAll:   ()    => api.get('/notifications'),
  markRead: (id)  => api.put(`/notifications/${id}/read`),
  markAll:  ()    => api.put('/notifications/read-all'),
  remove:   (id)  => api.delete(`/notifications/${id}`),
};

// ── AI ────────────────────────────────────────────────────────────────
export const aiAPI = {
  checkSymptoms:  (data) => api.post('/ai/symptoms', data),
  chat:           (data) => api.post('/ai/chat', data),
  prescriptionAI: (data) => api.post('/ai/prescription', data),
};

export default api;
