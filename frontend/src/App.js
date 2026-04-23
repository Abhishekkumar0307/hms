/**
 * App.js — MediCore HMS v2 Router
 * Roles: admin → full access | doctor → own data | patient → own portal
 */
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import Sidebar         from './components/shared/Sidebar';
import AIChatbot       from './components/shared/AIChatbot';
import Login           from './pages/Login';
import Register        from './pages/Register';
import Dashboard       from './pages/Dashboard';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard  from './pages/DoctorDashboard';
import Patients        from './pages/Patients';
import Doctors         from './pages/Doctors';
import Appointments    from './pages/Appointments';
import Prescriptions   from './pages/Prescriptions';
import Billing         from './pages/Billing';
import SymptomChecker  from './pages/SymptomChecker';

import './index.css';

const Loader = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-3 border-slate-700 border-t-green-500 rounded-full animate-spin" />
      <p className="text-slate-400 text-sm font-medium">Loading MediCore...</p>
    </div>
  </div>
);

const ProtectedLayout = () => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user)   return <Navigate to="/login" replace />;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto"><Outlet /></main>
      </div>
      {/* AI Chatbot — shown only to patients */}
      {user.role === 'patient' && <AIChatbot />}
    </div>
  );
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (user)    return <Navigate to="/dashboard" replace />;
  return children;
};

const RoleRoute = ({ roles, children }) => {
  const { user } = useAuth();
  if (!roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

// Smart dashboard — each role sees their own view
const SmartDashboard = () => {
  const { user } = useAuth();
  if (user?.role === 'patient') return <PatientDashboard />;
  if (user?.role === 'doctor')  return <DoctorDashboard />;
  return <Dashboard />;
};

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

            {/* Protected */}
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard"      element={<SmartDashboard />} />
              <Route path="/appointments"   element={<Appointments />} />
              <Route path="/doctors"        element={<Doctors />} />
              <Route path="/prescriptions"  element={<Prescriptions />} />
              <Route path="/symptoms"       element={<SymptomChecker />} />

              {/* Admin + Doctor only */}
              <Route path="/patients" element={
                <RoleRoute roles={['admin','doctor']}><Patients /></RoleRoute>
              } />
              <Route path="/billing" element={
                <RoleRoute roles={['admin','doctor']}><Billing /></RoleRoute>
              } />
            </Route>

            <Route path="/"  element={<Navigate to="/dashboard" replace />} />
            <Route path="*"  element={<Navigate to="/dashboard" replace />} />
          </Routes>

          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontFamily: 'Inter, sans-serif', fontSize: '13.5px', fontWeight: 500 },
              success: { duration: 3000, iconTheme: { primary: '#16a34a', secondary: '#fff' } },
              error:   { duration: 5000 },
            }}
          />
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
