import React, { useState } from 'react';
import { useMedicines } from '../context/MedicineContext';
import { useToast } from '../context/ToastContext';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { formatDate } from '../utils/formatters';
import { 
  Pill, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  AlertTriangle, 
  Clock, 
  X, 
  Calendar
} from 'lucide-react';

// formatDate is imported from utils/formatters

const Medicines = ({ showAddFormDirectly, onCloseAddForm }) => {
  const { medicines, addMedicine, updateMedicine, deleteMedicine } = useMedicines();
  const { showToast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [medToDelete, setMedToDelete] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    frequency: 'Once daily',
    instructions: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    stock: '30',
    threshold: '7',
    schedules: ['09:00']
  });

  const [formError, setFormError] = useState('');

  const openAddModal = () => {
    setEditingMed(null);
    setFormData({
      name: '',
      dosage: '',
      frequency: 'Once daily',
      instructions: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      stock: '30',
      threshold: '7',
      schedules: ['09:00']
    });
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (med) => {
    setEditingMed(med);
    setFormData({
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      instructions: med.instructions || '',
      start_date: med.start_date.substring(0, 10),
      end_date: med.end_date ? med.end_date.substring(0, 10) : '',
      stock: String(med.stock),
      threshold: String(med.threshold),
      schedules: med.schedules && med.schedules.length > 0 ? med.schedules : ['09:00']
    });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    if (showAddFormDirectly && onCloseAddForm) {
      onCloseAddForm();
    }
  };

  React.useEffect(() => {
    if (showAddFormDirectly) {
      openAddModal();
    }
  }, [showAddFormDirectly]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // 1. Basic empty checks
    if (!formData.name.trim()) {
      setFormError('Please enter the medicine name.');
      return;
    }
    const dosageTrimmed = formData.dosage.trim();
    if (!dosageTrimmed) {
      setFormError('Please enter the dose size (how much you take).');
      return;
    }

    // 1b. Check for negative or zero dosage values
    if (/-\s*\d+/.test(dosageTrimmed)) {
      setFormError('Dose size cannot contain negative numbers.');
      return;
    }
    const leadingNumberMatch = dosageTrimmed.match(/^[-+]?\d*\.?\d+/);
    if (leadingNumberMatch) {
      const leadingVal = parseFloat(leadingNumberMatch[0]);
      if (leadingVal <= 0) {
        setFormError('Dose size must be a positive amount (e.g., 500mg, 1 tablet).');
        return;
      }
    }

    // 2. Schedule times validation & normalization
    const schedules = formData.schedules
      .map(t => {
        const trimmed = t.trim();
        const parts = trimmed.split(':');
        if (parts.length === 2) {
          return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
        }
        return trimmed;
      })
      .filter(t => t !== '');

    if (schedules.length === 0) {
      setFormError('Please add at least one reminder time.');
      return;
    }

    const invalidTimes = [];
    for (const time of schedules) {
      if (!/^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
        invalidTimes.push(time);
      }
    }

    if (invalidTimes.length > 0) {
      setFormError(`Invalid reminder time format for: "${invalidTimes.join(', ')}". Please use 24-hour clock format (e.g., 08:00).`);
      return;
    }

    // 3. Stock supply and alert threshold validation
    const stockNum = Number(formData.stock);
    const thresholdNum = Number(formData.threshold);

    if (isNaN(stockNum) || stockNum < 0) {
      setFormError('Supply Left (doses) must be a non-negative number.');
      return;
    }
    if (isNaN(thresholdNum) || thresholdNum < 0) {
      setFormError('Alert threshold must be a non-negative number.');
      return;
    }

    // 4. Date validation
    if (!formData.start_date) {
      setFormError('Please select a starting date.');
      return;
    }

    if (formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      
      // Reset hours to perform correct date-only comparison
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);

      if (end < start) {
        setFormError('End Date cannot be earlier than the Start Date.');
        return;
      }
    }

    const payload = {
      name: formData.name.trim(),
      dosage: formData.dosage.trim(),
      frequency: formData.frequency,
      instructions: formData.instructions.trim(),
      start_date: formData.start_date,
      end_date: formData.end_date || null,
      stock: stockNum,
      threshold: thresholdNum,
      schedules
    };

    try {
      if (editingMed) {
        await updateMedicine(editingMed.id, payload);
        showToast('Medicine updated successfully!', 'success');
      } else {
        await addMedicine(payload);
        showToast('Medicine added successfully!', 'success');
      }
      closeModal();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save medicine. Please check your network connection.');
      showToast('Failed to save medicine.', 'error');
    }
  };

  const handleDelete = (id) => {
    setMedToDelete(id);
  };

  const filteredMeds = medicines.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.dosage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h1 className="text-lg font-bold text-zinc-100 tracking-tight">My Medicines</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Add and manage all your active medicines, schedule times, and refill warnings.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(99,102,241,0.2)] hover:shadow-lg transition duration-150 flex items-center justify-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Medicine</span>
        </button>
      </div>

      {/* FILTER SEARCH INPUT */}
      <div className="flex items-center bg-[#0e1017] border border-[#1b1c28] rounded-xl px-3 py-2 w-full max-w-sm shadow-md">
        <Search className="w-4 h-4 text-zinc-500 mr-2" />
        <input
          type="text"
          placeholder="Search medicines by name or strength..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-xs bg-transparent text-zinc-200 placeholder-zinc-500 focus:outline-none"
        />
      </div>

      {/* CARDS GRID */}
      {filteredMeds.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMeds.map((med) => {
            const isLowStock = med.stock <= med.threshold;
            return (
              <div 
                key={med.id}
                className={`
                  bg-[#0e1017] border rounded-xl overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.5)] flex flex-col justify-between
                  ${isLowStock ? 'border-rose-500/25 hover:border-rose-500/40' : 'border-[#1b1c28] hover:border-sky-500/30'}
                `}
              >
                {/* Header section */}
                <div className="p-5 border-b border-[#161723] flex items-start justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <span className="text-sm font-bold text-zinc-200 truncate block">{med.name}</span>
                      <span className="text-[9px] bg-[#141522] text-zinc-400 border border-[#202235] px-2 py-0.2 rounded font-medium select-none shrink-0">
                        {med.dosage}
                      </span>
                      {isLowStock && (
                        <span className="text-[8px] uppercase tracking-wider font-extrabold bg-rose-500/10 text-rose-400 border border-rose-500/25 px-1.5 py-0.2 rounded shrink-0 animate-pulse">
                          Low Stock
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-zinc-500 block mt-1 font-semibold">{med.frequency}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1 shrink-0">
                    <button 
                      onClick={() => openEditModal(med)}
                      className="p-1.5 text-zinc-500 hover:text-zinc-200 hover:bg-[#151724] border border-[#1b1d28]/60 hover:border-[#2b2d3c] rounded-lg transition duration-150"
                      title="Edit medicine details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(med.id)}
                      className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/5 border border-transparent hover:border-rose-500/10 rounded-lg transition duration-150"
                      title="Delete medicine"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Info body */}
                <div className="p-5 flex-1 space-y-4">
                  
                  {/* Stock remaining */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500 font-semibold">Supply Left</span>
                    <div className="flex items-center space-x-1.5">
                      <span className={`font-bold ${isLowStock ? 'text-rose-400' : 'text-zinc-300'}`}>
                        {med.stock} doses left
                      </span>
                      {isLowStock && (
                        <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-0.5 rounded-full shrink-0" title="Supply is running low!">
                          <AlertTriangle className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Schedule list */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block">Time(s) to Take</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(med.schedules || []).map((time) => (
                        <span key={time} className="flex items-center text-[10px] bg-[#090a0f] text-zinc-400 border border-[#202235] px-2 py-0.5 rounded-md font-medium">
                          <Clock className="w-2.5 h-2.5 mr-1 text-zinc-500" />
                          {time}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Instructions */}
                  {med.instructions && (
                    <div className="bg-[#090a0f]/50 border border-[#161723] rounded-lg p-2.5 text-xs text-zinc-500 italic">
                      <span className="font-bold text-zinc-500 text-[9px] uppercase block tracking-wider not-italic mb-0.5">How to Take</span>
                      "{med.instructions}"
                    </div>
                  )}
                </div>

                {/* Footer dates */}
                <div className="px-5 py-3.5 bg-[#0a0b0e] border-t border-[#161723] flex items-center justify-between text-[10px] text-zinc-500 font-medium">
                  <span className="flex items-center">
                    <Calendar className="w-3 h-3 text-zinc-600 mr-1.5" />
                    Start: {formatDate(med.start_date, '')}
                  </span>
                  {med.end_date && (
                    <span className="truncate">
                      End: {formatDate(med.end_date, '')}
                    </span>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl p-16 text-center shadow-lg">
          <Pill className="w-9 h-9 text-zinc-700 mx-auto mb-4" />
          <h3 className="font-bold text-zinc-300 text-sm">No medicines added yet</h3>
          <p className="text-xs text-zinc-500 mt-1.5 max-w-xs mx-auto">Create a medicine plan to start tracking doses and refill reminders.</p>
          <button
            onClick={openAddModal}
            className="mt-5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition duration-150 inline-flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Your First Medicine</span>
          </button>
        </div>
      )}

      {/* CREATE / EDIT MODAL SCREEN */}
      {showModal && (
        <div className="fixed inset-0 bg-[#020204]/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form 
            onSubmit={handleSubmit} 
            className="bg-[#0c0d12] border border-[#1e2030] rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[82vh]"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#161722] flex items-center justify-between shrink-0 bg-[#0c0d12]">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                {editingMed ? 'Edit Medicine Details' : 'Add New Medicine'}
              </h2>
              <button 
                type="button"
                onClick={closeModal}
                className="text-zinc-500 hover:text-zinc-300 transition p-1 hover:bg-[#1c1e2d] border border-transparent hover:border-[#2d2e3f] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4 pr-3.5 bg-[#0c0d12]">
              {formError && (
                <div className="bg-rose-500/10 border-l-4 border-rose-500 p-3 rounded text-[10.5px] text-rose-400 pr-8 font-semibold animate-fadeIn relative">
                  {formError}
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Medicine Name</label>
                <input
                  type="text"
                  placeholder="e.g. Aspirin, Vitamin C, Paracetamol"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>

              {/* Dosage */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Dose Size (How much do you take?)</label>
                <input
                  type="text"
                  placeholder="e.g. 500mg, 1 tablet, 2 drops, 5ml"
                  value={formData.dosage}
                  onChange={(e) => setFormData(prev => ({ ...prev, dosage: e.target.value }))}
                  className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>

              {/* Frequency */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">How often do you take it?</label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value }))}
                  className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-2.5 py-2 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Once daily">Once a day</option>
                  <option value="Twice daily">Twice a day</option>
                  <option value="Three times daily">Three times a day</option>
                  <option value="Four times daily">Four times a day</option>
                  <option value="As needed (PRN)">Only as needed (when required)</option>
                </select>
              </div>

              {/* Dynamic Reminder Times */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Reminder Times (Times of day to take)
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {formData.schedules.map((time, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData(prev => {
                            const newScheds = [...prev.schedules];
                            newScheds[index] = val;
                            return { ...prev, schedules: newScheds };
                          });
                        }}
                        className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                      {formData.schedules.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              schedules: prev.schedules.filter((_, idx) => idx !== index)
                            }));
                          }}
                          className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/5 border border-transparent hover:border-rose-500/10 rounded-lg transition shrink-0"
                          title="Remove reminder time"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      schedules: [...prev.schedules, '09:00']
                    }));
                  }}
                  className="text-indigo-400 hover:text-indigo-300 text-[11px] font-semibold flex items-center space-x-1 pt-0.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Reminder Time</span>
                </button>
              </div>

              {/* Stock settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Total Doses You Have Now</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 30"
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                    className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Alert Me When Doses Left Is Below</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 7"
                    value={formData.threshold}
                    onChange={(e) => setFormData(prev => ({ ...prev, threshold: e.target.value }))}
                    className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                    className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                    className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">How should you take it? (Special notes)</label>
                <textarea
                  rows="3"
                  placeholder="e.g. Take with warm food, avoid grapefruits, etc."
                  value={formData.instructions}
                  onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
                  className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none font-sans"
                />
              </div>
            </div>

            {/* Modal Footer Buttons */}
            <div className="px-5 py-3.5 bg-[#0a0b0e] border-t border-[#161722] flex items-center justify-end space-x-2 shrink-0">
              <button
                type="button"
                onClick={closeModal}
                className="bg-transparent border border-[#222436] text-zinc-400 hover:bg-[#151620] px-4 py-2 rounded-xl text-xs font-semibold transition duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-lg transition duration-150"
              >
                {editingMed ? 'Save Changes' : 'Save Medicine'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmationModal
        isOpen={!!medToDelete}
        title="Delete Medicine?"
        message="Are you sure you want to delete this medicine? This will permanently erase the schedule and all logged logs."
        confirmText="Yes, Delete"
        cancelText="Cancel"
        onCancel={() => setMedToDelete(null)}
        onConfirm={async () => {
          const id = medToDelete;
          setMedToDelete(null);
          try {
            await deleteMedicine(id);
            showToast('Medicine deleted successfully.', 'success');
          } catch (err) {
            console.error('Error deleting medicine:', err);
            showToast('Failed to delete medicine.', 'error');
          }
        }}
        type="danger"
      />

    </div>
  );
};

export default Medicines;
