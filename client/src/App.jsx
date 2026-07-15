import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { MedicineProvider } from './context/MedicineContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './components/layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import Schedule from './pages/Schedule';
import History from './pages/History';
import Profile from './pages/Profile';
import { ToastProvider } from './context/ToastContext';
import { Activity } from 'lucide-react';

function App() {
  const { user, loading } = useAuth();
  const [addMedTrigger, setAddMedTrigger] = useState(0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090a0f] text-zinc-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="bg-sky-500/10 border border-sky-500/20 text-sky-400 p-3.5 rounded-2xl shadow-lg shadow-sky-950/20 animate-pulse-glow">
            <Activity className="w-8 h-8" />
          </div>
          <div className="flex flex-col items-center space-y-1.5">
            <span className="text-[10px] font-bold text-zinc-400 font-mono tracking-widest uppercase animate-pulse">Loading MediTrack</span>
            <div className="w-16 h-0.5 bg-zinc-800 rounded-full overflow-hidden relative">
              <div className="absolute top-0 left-0 h-full bg-sky-500 w-1/2 rounded-full animate-loading-bar"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleOpenAddModal = () => {
    setAddMedTrigger((prev) => prev + 1);
  };

  const handleCloseAddModal = () => {
    setAddMedTrigger(0);
  };

  return (
    <ToastProvider>
      <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <Register />}
      />

      {/* Protected dashboard routes */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MedicineProvider>
              <DashboardLayout onOpenAddModal={handleOpenAddModal}>
                <Routes>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route
                    path="/medicines"
                    element={
                      <Medicines
                        showAddFormDirectly={addMedTrigger}
                        onCloseAddForm={handleCloseAddModal}
                      />
                    }
                  />
                  <Route path="/schedule" element={<Schedule />} />
                  <Route path="/history" element={<History />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </DashboardLayout>
            </MedicineProvider>
          </ProtectedRoute>
        }
      />
      </Routes>
    </ToastProvider>
  );
}

export default App;
