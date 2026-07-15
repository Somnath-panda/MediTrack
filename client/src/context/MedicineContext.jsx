import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const MedicineContext = createContext(null);

export const MedicineProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [medicines, setMedicines] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // Storage keys unique to the logged-in user
  const medicinesKey = user ? `meditrack_medicines_${user.id}` : null;
  const historyKey = user ? `meditrack_history_${user.id}` : null;

  // Initial load
  useEffect(() => {
    if (!user) {
      setMedicines([]);
      setHistory([]);
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      let loadedMedicines = [];
      let loadedHistory = [];
      let backendFailed = false;

      // 1. Try to load from backend API
      try {
        const medRes = await api.get('/medicines');
        loadedMedicines = medRes.data;
        
        const histRes = await api.get('/history');
        loadedHistory = histRes.data;
        setIsOffline(false);
      } catch (err) {
        console.warn('Backend API not available, falling back to LocalStorage:', err.message);
        backendFailed = true;
        setIsOffline(true);
      }

      // 2. LocalStorage fallback if backend failed or if we want to sync/initialize
      if (backendFailed && medicinesKey && historyKey) {
        const localMeds = localStorage.getItem(medicinesKey);
        const localHist = localStorage.getItem(historyKey);

        if (localMeds) {
          loadedMedicines = JSON.parse(localMeds);
        } else {
          // Seed initial demo data for a professional look if empty
          loadedMedicines = [
            {
              id: 'med-1',
              name: 'Amoxicillin',
              dosage: '500mg',
              frequency: 'Three times daily',
              instructions: 'Take with food, complete full course',
              start_date: new Date().toISOString().split('T')[0],
              end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              stock: 12,
              threshold: 5,
              schedules: ['08:00', '14:00', '20:00']
            },
            {
              id: 'med-2',
              name: 'Lisinopril',
              dosage: '10mg',
              frequency: 'Once daily',
              instructions: 'Take in the morning on an empty stomach',
              start_date: new Date().toISOString().split('T')[0],
              end_date: '',
              stock: 3,
              threshold: 7,
              schedules: ['09:00']
            },
            {
              id: 'med-3',
              name: 'Atorvastatin',
              dosage: '20mg',
              frequency: 'Once daily',
              instructions: 'Take in the evening before bedtime',
              start_date: new Date().toISOString().split('T')[0],
              end_date: '',
              stock: 28,
              threshold: 5,
              schedules: ['21:00']
            },
            {
              id: 'med-4',
              name: 'Ibuprofen',
              dosage: '400mg',
              frequency: 'Twice daily',
              instructions: 'Take after meals as needed for pain',
              start_date: new Date().toISOString().split('T')[0],
              end_date: '',
              stock: 15,
              threshold: 4,
              schedules: ['12:00', '20:00']
            }
          ];
          localStorage.setItem(medicinesKey, JSON.stringify(loadedMedicines));
        }

        if (localHist) {
          loadedHistory = JSON.parse(localHist);
        } else {
          // Seed some past history for visual completeness
          const yesterdayStr = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
          loadedHistory = [
            {
              id: 'hist-1',
              medicine_id: 'med-1',
              medicine_name: 'Amoxicillin',
              dosage: '500mg',
              dosage_time: '08:00',
              taken_at: new Date(yesterdayStr + ' 08:05:00').toISOString(),
              status: 'taken',
              notes: 'Punctual dose'
            },
            {
              id: 'hist-2',
              medicine_id: 'med-2',
              medicine_name: 'Lisinopril',
              dosage: '10mg',
              dosage_time: '09:00',
              taken_at: new Date(yesterdayStr + ' 09:12:00').toISOString(),
              status: 'taken',
              notes: ''
            },
            {
              id: 'hist-3',
              medicine_id: 'med-1',
              medicine_name: 'Amoxicillin',
              dosage: '500mg',
              dosage_time: '14:00',
              taken_at: new Date(yesterdayStr + ' 14:10:00').toISOString(),
              status: 'taken',
              notes: ''
            },
            {
              id: 'hist-4',
              medicine_id: 'med-4',
              medicine_name: 'Ibuprofen',
              dosage: '400mg',
              dosage_time: '12:00',
              taken_at: new Date(yesterdayStr + ' 12:30:00').toISOString(),
              status: 'taken',
              notes: 'For mild headache'
            },
            {
              id: 'hist-5',
              medicine_id: 'med-1',
              medicine_name: 'Amoxicillin',
              dosage: '500mg',
              dosage_time: '20:00',
              taken_at: new Date(yesterdayStr + ' 20:30:00').toISOString(),
              status: 'taken',
              notes: ''
            },
            {
              id: 'hist-6',
              medicine_id: 'med-3',
              medicine_name: 'Atorvastatin',
              dosage: '20mg',
              dosage_time: '21:00',
              status: 'missed',
              taken_at: new Date(yesterdayStr + ' 23:59:00').toISOString(),
              notes: 'Forgot before sleeping'
            }
          ];
          localStorage.setItem(historyKey, JSON.stringify(loadedHistory));
        }
      }

      setMedicines(loadedMedicines);
      setHistory(loadedHistory);
      setLoading(false);
    };

    loadData();
  }, [user, medicinesKey, historyKey]);

  // Save to LocalStorage whenever state changes in offline mode
  useEffect(() => {
    if (isOffline && user && medicinesKey) {
      localStorage.setItem(medicinesKey, JSON.stringify(medicines));
    }
  }, [medicines, isOffline, user, medicinesKey]);

  useEffect(() => {
    if (isOffline && user && historyKey) {
      localStorage.setItem(historyKey, JSON.stringify(history));
    }
  }, [history, isOffline, user, historyKey]);

  // 1. ADD MEDICINE
  const addMedicine = React.useCallback(async (medicineData) => {
    const newMed = {
      ...medicineData,
      stock: Number(medicineData.stock) || 0,
      threshold: Number(medicineData.threshold) || 0,
      schedules: Array.isArray(medicineData.schedules) ? medicineData.schedules : []
    };

    if (!isOffline) {
      try {
        const res = await api.post('/medicines', newMed);
        setMedicines((prev) => [res.data, ...prev]);
        return res.data;
      } catch (err) {
        console.error('Failed to save to backend, falling back locally', err);
      }
    }

    // Local/Offline Mode
    const localNewMed = {
      ...newMed,
      id: `med-${Date.now()}`
    };
    setMedicines((prev) => [localNewMed, ...prev]);
    return localNewMed;
  }, [isOffline]);

  // 2. UPDATE MEDICINE
  const updateMedicine = React.useCallback(async (id, medicineData) => {
    const updatedFields = {
      ...medicineData,
      stock: Number(medicineData.stock) || 0,
      threshold: Number(medicineData.threshold) || 0,
      schedules: Array.isArray(medicineData.schedules) ? medicineData.schedules : []
    };

    if (!isOffline) {
      try {
        const res = await api.put(`/medicines/${id}`, updatedFields);
        setMedicines((prev) => prev.map((med) => (med.id === id ? res.data : med)));
        return res.data;
      } catch (err) {
        console.error('Failed to update on backend, updating locally', err);
      }
    }

    setMedicines((prev) =>
      prev.map((med) => (med.id === id ? { ...med, ...updatedFields } : med))
    );
  }, [isOffline]);

  // 3. DELETE MEDICINE
  const deleteMedicine = React.useCallback(async (id) => {
    if (!isOffline) {
      try {
        await api.delete(`/medicines/${id}`);
        setMedicines((prev) => prev.filter((med) => med.id !== id));
        setHistory((prev) => prev.filter((hist) => hist.medicine_id !== id));
        return true;
      } catch (err) {
        console.error('Failed to delete from backend, deleting locally', err);
      }
    }

    setMedicines((prev) => prev.filter((med) => med.id !== id));
    setHistory((prev) => prev.filter((hist) => hist.medicine_id !== id));
    return true;
  }, [isOffline]);

  // 4. TAKE DOSE
  const takeDose = React.useCallback(async (medicineId, dosageTime, status = 'taken', notes = '') => {
    const medicine = medicines.find((m) => m.id === medicineId);
    if (!medicine) return;

    // Decrement stock if status is 'taken'
    let updatedStock = medicine.stock;
    if (status === 'taken' && medicine.stock > 0) {
      updatedStock = medicine.stock - 1;
    }

    const logEntry = {
      medicine_id: medicineId,
      medicine_name: medicine.name,
      dosage: medicine.dosage,
      dosage_time: dosageTime,
      taken_at: new Date().toISOString(),
      status,
      notes
    };

    // 1. First update the local UI states for speed
    setMedicines((prev) =>
      prev.map((med) => (med.id === medicineId ? { ...med, stock: updatedStock } : med))
    );
    showToast(`${medicine.name} marked as ${status}.`, 'success');

    if (!isOffline) {
      try {
        // Log history entry and update medicine stock in backend
        const histRes = await api.post('/history', logEntry);
        const medRes = await api.put(`/medicines/${medicineId}`, { ...medicine, stock: updatedStock });
        
        setHistory((prev) => [histRes.data, ...prev]);
        setMedicines((prev) => prev.map((med) => (med.id === medicineId ? medRes.data : med)));
        return;
      } catch (err) {
        console.error('Failed to record on backend, using local store', err);
      }
    }

    // Offline recording
    const localLog = {
      ...logEntry,
      id: `hist-${Date.now()}`
    };
    setHistory((prev) => [localLog, ...prev]);
  }, [isOffline, medicines, showToast]);

  // 5. REFILL MEDICINE
  const refillMedicine = React.useCallback(async (medicineId, amount) => {
    const medicine = medicines.find((m) => m.id === medicineId);
    if (!medicine) return;

    const newStock = medicine.stock + Number(amount);
    showToast(`${medicine.name} stock refilled with ${amount} doses.`, 'success');

    if (!isOffline) {
      try {
        const res = await api.put(`/medicines/${medicineId}`, { ...medicine, stock: newStock });
        setMedicines((prev) => prev.map((med) => (med.id === medicineId ? res.data : med)));
        return;
      } catch (err) {
        console.error('Failed to refill on backend, updating locally', err);
      }
    }

    setMedicines((prev) =>
      prev.map((med) => (med.id === medicineId ? { ...med, stock: newStock } : med))
    );
  }, [isOffline, medicines, showToast]);

  // --- DERIVED METRICS ---

  // Total Medicines
  const totalMedicines = React.useMemo(() => medicines.length, [medicines]);

  // Helper to determine if medicine is active today
  const isMedicineActiveToday = React.useCallback((med) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(med.start_date);
    start.setHours(0, 0, 0, 0);
    if (today < start) return false;

    if (med.end_date) {
      const end = new Date(med.end_date);
      end.setHours(0, 0, 0, 0);
      if (today > end) return false;
    }
    return true;
  }, []);

  // Helper to find history log for a specific medicine and dose time today
  const getLoggedDoseForToday = React.useCallback((medicineId, dosageTime) => {
    const todayStr = new Date().toDateString();
    return history.find(
      (h) =>
        h.medicine_id === medicineId &&
        h.dosage_time === dosageTime &&
        new Date(h.taken_at).toDateString() === todayStr
    );
  }, [history]);

  // Today's Schedules (checklist items)
  const todaySchedules = React.useMemo(() => {
    return medicines
      .filter(isMedicineActiveToday)
      .flatMap((med) =>
        (med.schedules || []).map((time) => {
          const logged = getLoggedDoseForToday(med.id, time);
          return {
            id: `${med.id}-${time}`,
            medicine_id: med.id,
            name: med.name,
            dosage: med.dosage,
            instructions: med.instructions,
            dosage_time: time,
            stock: med.stock,
            threshold: med.threshold,
            status: logged ? logged.status : 'pending', // 'pending', 'taken', 'skipped', 'missed'
            logged_at: logged ? logged.taken_at : null,
            notes: logged ? logged.notes : ''
          };
        })
      )
      .sort((a, b) => a.dosage_time.localeCompare(b.dosage_time));
  }, [medicines, isMedicineActiveToday, getLoggedDoseForToday]);

  // Low Stock Medicines
  const lowStockMedicines = React.useMemo(() => {
    return medicines.filter((med) => med.stock <= med.threshold);
  }, [medicines]);

  // Upcoming Reminders (remaining schedules today that are pending/upcoming)
  const upcomingReminders = React.useMemo(() => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();
    const currentTimeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;

    return todaySchedules
      .filter((sched) => sched.status === 'pending' && sched.dosage_time >= currentTimeStr)
      .sort((a, b) => a.dosage_time.localeCompare(b.dosage_time));
  }, [todaySchedules]);

  const value = React.useMemo(() => ({
    medicines,
    history,
    loading,
    isOffline,
    totalMedicines,
    todaySchedules,
    lowStockMedicines,
    upcomingReminders,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    takeDose,
    refillMedicine,
    refreshData: () => {} // can implement for manually refetching backend
  }), [
    medicines,
    history,
    loading,
    isOffline,
    totalMedicines,
    todaySchedules,
    lowStockMedicines,
    upcomingReminders,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    takeDose,
    refillMedicine
  ]);

  return <MedicineContext.Provider value={value}>{children}</MedicineContext.Provider>;
};

export const useMedicines = () => {
  const context = useContext(MedicineContext);
  if (!context) {
    throw new Error('useMedicines must be used within a MedicineProvider');
  }
  return context;
};
