import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMedicines } from '../context/MedicineContext';
import { useAuth } from '../context/AuthContext';
import { formatTime } from '../utils/formatters';
import { 
  Pill, 
  CalendarCheck, 
  AlertTriangle, 
  Bell, 
  Check, 
  X, 
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const { 
    totalMedicines, 
    todaySchedules, 
    lowStockMedicines, 
    upcomingReminders, 
    takeDose, 
    refillMedicine,
    history
  } = useMedicines();

  const [refillAmounts, setRefillAmounts] = useState({});
  const [refillLoading, setRefillLoading] = useState({});
  const [actionLoading, setActionLoading] = useState({});

  const totalToday = todaySchedules.length;
  const takenToday = todaySchedules.filter(s => s.status === 'taken').length;
  const skippedToday = todaySchedules.filter(s => s.status === 'skipped').length;
  const compliancePercentage = totalToday > 0 ? Math.round((takenToday / totalToday) * 100) : 100;

  const handleRefillSubmit = async (e, medId) => {
    e.preventDefault();
    const amount = Number(refillAmounts[medId]) || 30;
    setRefillLoading(prev => ({ ...prev, [medId]: true }));
    try {
      await refillMedicine(medId, amount);
      setRefillAmounts(prev => ({ ...prev, [medId]: '' }));
    } finally {
      setRefillLoading(prev => ({ ...prev, [medId]: false }));
    }
  };

  const handleChecklistAction = async (medicineId, dosageTime, status) => {
    const key = `${medicineId}-${dosageTime}`;
    setActionLoading(prev => ({ ...prev, [key]: true }));
    try {
      await takeDose(medicineId, dosageTime, status);
    } finally {
      setActionLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const nextReminder = upcomingReminders[0];

  // Helper to format time (imported from utils)

  const getRelativeTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome header */}
      <div>
        <h1 className="text-lg font-bold text-zinc-100 tracking-tight flex items-center space-x-2">
          <span>My Dashboard</span>
          <span className="text-zinc-700">/</span>
          <span className="text-zinc-400 font-medium text-sm">Hello, {user?.name || 'User'}</span>
        </h1>
        <p className="text-[11px] text-zinc-500 mt-1">
          Here is your medicine tracker checklist and updates for today.
        </p>
      </div>

      {/* 4 CARDS WITH SIMPLE LABELS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
        
        {/* Card 1: My Medicines */}
        <Link to="/medicines" className="bg-gradient-to-b from-[#111218] to-[#0a0b0e] border border-[#1b1d28]/80 hover:border-[#2b2d3c] rounded-xl p-4 flex flex-col justify-between shadow-lg transition duration-200 group cursor-pointer select-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">My Medicines</span>
            <div className="w-7 h-7 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md flex items-center justify-center shadow-xs">
              <Pill className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-zinc-100 tracking-tight group-hover:text-indigo-400 transition">{totalMedicines}</span>
            <span className="text-[10px] text-zinc-500 block mt-0.5">medicines active</span>
          </div>
        </Link>

        {/* Card 2: Today's Progress */}
        <Link to="/schedule" className="bg-gradient-to-b from-[#111218] to-[#0a0b0e] border border-[#1b1d28]/80 hover:border-[#2b2d3c] rounded-xl p-4 flex flex-col justify-between shadow-lg transition duration-200 group cursor-pointer select-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Doses Taken Today</span>
            <div className="w-7 h-7 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md flex items-center justify-center shadow-xs">
              <CalendarCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <span className="text-2xl font-bold text-zinc-100 tracking-tight group-hover:text-emerald-400 transition">
                {takenToday}/{totalToday}
              </span>
              <span className="text-[10px] text-zinc-500 block mt-0.5">
                {skippedToday > 0 ? `${skippedToday} skipped today` : 'completed'}
              </span>
            </div>
            {/* progress indicator */}
            <div className="relative w-9 h-9 shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  className="stroke-[#191b26] fill-none"
                  strokeWidth="3.5"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  className="stroke-emerald-400 fill-none transition-all duration-500 ease-out"
                  strokeWidth="3.5"
                  strokeDasharray={`${2 * Math.PI * 14}`}
                  strokeDashoffset={`${2 * Math.PI * 14 * (1 - compliancePercentage / 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-emerald-400">
                {compliancePercentage}%
              </div>
            </div>
          </div>
        </Link>

        {/* Card 3: Low Supply Alerts */}
        <Link to="/medicines" className={`
          bg-gradient-to-b border rounded-xl p-4 flex flex-col justify-between shadow-lg transition duration-200 group cursor-pointer select-none
          ${lowStockMedicines.length > 0 
            ? 'from-[#1a1215] to-[#0e0b0c] border-rose-500/35 hover:border-rose-500/50' 
            : 'from-[#111218] to-[#0a0b0e] border-[#1b1d28]/80 hover:border-[#2b2d3c]'}
        `}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Low Supply Alerts</span>
            <div className={`
              w-7 h-7 rounded-md flex items-center justify-center border shadow-xs
              ${lowStockMedicines.length > 0 
                ? 'bg-rose-500/10 border-rose-500/25 text-rose-400' 
                : 'bg-zinc-50/5 border-zinc-800 text-zinc-500'}
            `}>
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <span className={`text-2xl font-bold tracking-tight transition ${lowStockMedicines.length > 0 ? 'text-rose-400 group-hover:text-rose-300' : 'text-zinc-100'}`}>
              {lowStockMedicines.length}
            </span>
            <span className="text-[10px] text-zinc-500 block mt-0.5">
              {lowStockMedicines.length > 0 ? 'medicines running out' : 'stocks are sufficient'}
            </span>
          </div>
        </Link>

        {/* Card 4: Upcoming Reminders */}
        <Link to="/schedule" className="bg-gradient-to-b from-[#111218] to-[#0a0b0e] border border-[#1b1d28]/80 hover:border-[#2b2d3c] rounded-xl p-4 flex flex-col justify-between shadow-lg transition duration-200 group cursor-pointer select-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Next Dose</span>
            <div className="w-7 h-7 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-md flex items-center justify-center shadow-xs">
              <Bell className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            {nextReminder ? (
              <div>
                <span className="text-[13px] font-bold text-zinc-100 tracking-tight block truncate group-hover:text-[#a78bfa] transition">
                  {nextReminder.name}
                </span>
                <div className="flex items-center text-[10px] text-zinc-500 mt-1">
                  <Clock className="w-3 h-3 text-violet-400 mr-1.5 shrink-0" />
                  <span>Take at {formatTime(nextReminder.dosage_time)} ({nextReminder.dosage})</span>
                </div>
              </div>
            ) : (
              <div>
                <span className="text-[11px] font-medium text-zinc-500 block">
                  All done for today!
                </span>
                <span className="text-[9px] text-zinc-600 block mt-1">No upcoming doses</span>
              </div>
            )}
          </div>
        </Link>

      </div>

      {/* DASHBOARD CORE SPLIT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
        
        {/* Left Side: Checklist */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#161723] flex items-center justify-between bg-[#0e1017]/85">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300">Today's Medicine Checklist</h2>
                <p className="text-[10px] text-zinc-500 mt-0.5">Please mark each medicine as Taken or Skipped as you take them</p>
              </div>
              <span className="text-[9px] font-bold bg-[#141522] text-[#818cf8] border border-[#202235] px-2.5 py-0.5 rounded-full select-none">
                {takenToday}/{totalToday} Completed
              </span>
            </div>

            <div className="divide-y divide-[#161723] bg-[#0c0d12]/20">
              {todaySchedules.length > 0 ? (
                todaySchedules.map((item) => (
                  <div 
                    key={item.id}
                    className={`
                      flex items-center justify-between p-4 transition-all duration-150
                      ${item.status === 'taken' ? 'bg-[#10b981]/[0.02]' : ''}
                      ${item.status === 'skipped' ? 'opacity-50' : ''}
                    `}
                  >
                    <div className="flex items-start space-x-3.5 min-w-0 flex-1 pr-3">
                      <div className={`
                        w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-150
                        ${item.status === 'taken' 
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]' 
                          : item.status === 'skipped' 
                            ? 'bg-zinc-900 border-zinc-800 text-zinc-600' 
                            : 'bg-[#090a0f] border-[#222436] text-zinc-500'}
                      `}>
                        {item.status === 'taken' ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : item.status === 'skipped' ? (
                          <X className="w-3.5 h-3.5 stroke-[2.5]" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                      </div>
                      
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className={`text-[12.5px] font-bold leading-none ${item.status === 'taken' ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}>
                            {item.name}
                          </span>
                          <span className="text-[9px] bg-[#141522] text-zinc-400 border border-[#202235] px-1.5 py-0.2 rounded font-medium select-none">
                            {item.dosage}
                          </span>
                          {item.stock <= item.threshold && (
                            <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 rounded flex items-center font-semibold animate-pulse">
                              Low stock ({item.stock} left)
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-1.5 font-medium flex items-center">
                          <Clock className="w-3 h-3 text-zinc-600 mr-1" />
                          Time: {formatTime(item.dosage_time)} 
                          {item.instructions && (
                            <>
                              <span className="mx-1.5 text-zinc-700">•</span>
                              <span className="truncate italic text-zinc-500">How to take: "{item.instructions}"</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="shrink-0 flex items-center space-x-1.5">
                      {item.status === 'pending' ? (
                        <>
                          <button
                            disabled={actionLoading[`${item.medicine_id}-${item.dosage_time}`]}
                            onClick={() => handleChecklistAction(item.medicine_id, item.dosage_time, 'skipped')}
                            className="text-zinc-500 hover:text-zinc-300 hover:bg-[#13141f] p-1.5 rounded-lg border border-[#1b1d28]/80 hover:border-[#2b2d3c] transition duration-150 disabled:opacity-50"
                            title="Skip this dose"
                          >
                            <span className="text-[10px] font-semibold px-1">Skip</span>
                          </button>
                          <button
                            disabled={actionLoading[`${item.medicine_id}-${item.dosage_time}`]}
                            onClick={() => handleChecklistAction(item.medicine_id, item.dosage_time, 'taken')}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-[10.5px] font-bold shadow-[0_2px_15px_rgba(99,102,241,0.15)] transition duration-150 hover:-translate-y-[0.5px] disabled:opacity-50 flex items-center justify-center space-x-1.5 min-w-[90px]"
                          >
                            {actionLoading[`${item.medicine_id}-${item.dosage_time}`] ? (
                              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <span>Mark Taken</span>
                            )}
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className={`
                            text-[8.5px] font-bold px-2.5 py-0.5 border rounded-full uppercase tracking-wider select-none
                            ${item.status === 'taken' 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : 'bg-zinc-900 text-zinc-500 border-zinc-800'}
                          `}>
                            {item.status === 'taken' ? 'Taken' : 'Skipped'}
                          </span>
                          <span className="text-[9px] text-zinc-500 font-mono">
                            {item.logged_at ? new Date(item.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center text-zinc-500 text-xs">
                  <Pill className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
                  <p className="font-semibold text-zinc-400">No medicines scheduled for today</p>
                  <p className="text-[10px] text-zinc-600 mt-1">To add a medicine, click the "Add Medicine" button above</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Alerts & History */}
        <div className="space-y-6">

          {/* Today's Reminders panel */}
          <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl shadow-xl p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Today's Reminders
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5 mb-4">Schedules compared with current time:</p>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {todaySchedules.length > 0 ? (
                todaySchedules.map((sched) => {
                  const now = new Date();
                  const [hour, min] = sched.dosage_time.split(':');
                  const schedTime = new Date();
                  schedTime.setHours(parseInt(hour, 10), parseInt(min, 10), 0, 0);

                  let statusText = 'Upcoming';
                  let statusStyle = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';

                  if (sched.status === 'taken') {
                    statusText = 'Taken';
                    statusStyle = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                  } else if (sched.status === 'skipped') {
                    statusText = 'Skipped';
                    statusStyle = 'bg-zinc-900 text-zinc-500 border-zinc-800';
                  } else if (now > schedTime) {
                    statusText = 'Overdue';
                    statusStyle = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                  }

                  return (
                    <div key={sched.id} className="p-3 bg-[#08090d]/60 border border-[#1a1b28] rounded-lg flex items-center justify-between text-xs">
                      <div className="min-w-0 pr-2 flex-1">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-zinc-200 truncate">{sched.name}</span>
                          <span className="text-[9px] bg-[#141522] text-zinc-400 border border-[#202235] px-1 py-0.2 rounded font-medium select-none shrink-0">{sched.dosage}</span>
                        </div>
                        <p className="text-[9.5px] text-zinc-500 mt-1 flex items-center font-medium">
                          <Clock className="w-3 h-3 text-zinc-600 mr-1" />
                          Scheduled: {formatTime(sched.dosage_time)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 shrink-0">
                        <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${statusStyle}`}>
                          {statusText}
                        </span>
                        {sched.status === 'pending' && (
                          <button
                            disabled={actionLoading[`${sched.medicine_id}-${sched.dosage_time}`]}
                            onClick={() => handleChecklistAction(sched.medicine_id, sched.dosage_time, 'taken')}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg text-[9.5px] font-bold shadow-[0_2px_10px_rgba(99,102,241,0.2)] transition duration-150 disabled:opacity-50 flex items-center justify-center space-x-1 min-w-[70px]"
                          >
                            {actionLoading[`${sched.medicine_id}-${sched.dosage_time}`] ? (
                              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <span>Mark Taken</span>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center p-8 bg-[#090a0f]/50 border border-dashed border-[#1f2130] rounded-xl text-zinc-500 text-[11px]">
                  <span>No reminders scheduled for today</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Inventory Alerts panel */}
          <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl shadow-xl p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Refill Reminders
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5 mb-4">These medicines are running low. Add more doses below:</p>

            {lowStockMedicines.length > 0 ? (
              <div className="space-y-3">
                {lowStockMedicines.map((med) => (
                  <div key={med.id} className="p-3 bg-[#08090d]/60 border border-[#1a1b28] rounded-lg flex flex-col space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 pr-1">
                        <span className="text-xs font-bold text-zinc-200 block truncate">{med.name}</span>
                        <span className="text-[10px] text-zinc-500 mt-0.5 block">Strength: {med.dosage}</span>
                      </div>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded border shrink-0 ${med.stock === 0 ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                        {med.stock} doses left
                      </span>
                    </div>
                    {/* form */}
                    <form onSubmit={(e) => handleRefillSubmit(e, med.id)} className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="1"
                        placeholder="Number of doses to add"
                        value={refillAmounts[med.id] || ''}
                        onChange={(e) => setRefillAmounts(prev => ({ ...prev, [med.id]: e.target.value }))}
                        className="bg-[#090a0f] border border-[#222436] text-[10.5px] text-zinc-200 px-2 py-1.5 rounded-lg w-full focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500/50"
                        required
                      />
                      <button
                        type="submit"
                        disabled={refillLoading[med.id]}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition duration-150 shrink-0 flex items-center justify-center space-x-1"
                        title="Add supply"
                      >
                        {refillLoading[med.id] ? (
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <span>Add</span>
                        )}
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 bg-[#090a0f]/50 border border-dashed border-[#1f2130] rounded-xl text-zinc-500 text-[11px]">
                <Check className="w-4 h-4 text-emerald-400 mx-auto mb-2" />
                <span>All medicine stocks are sufficient!</span>
              </div>
            )}
          </div>

          {/* Activity Logs Timeline */}
          <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl shadow-xl p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300">Dose History</h2>
            <p className="text-[10px] text-zinc-500 mt-0.5 mb-4">List of recently logged doses</p>

            <div className="space-y-4">
              {history.length > 0 ? (
                <div className="relative border-l border-[#191a27] pl-4 space-y-4 ml-1.5 py-1">
                  {history.slice(0, 5).map((log) => (
                    <div key={log.id} className="relative text-xs">
                      {/* dot */}
                      <div className={`
                        absolute -left-[21.5px] top-1 w-2 h-2 rounded-full border bg-[#090a0f]
                        ${log.status === 'taken' ? 'border-emerald-500' : 'border-zinc-700'}
                      `} />
                      
                      <div className="flex items-center justify-between text-[11px] leading-none">
                        <span className="font-semibold text-zinc-200">{log.medicine_name}</span>
                        <span className="text-[9px] text-zinc-500 font-mono">{getRelativeTime(log.taken_at)}</span>
                      </div>
                      
                      <p className="text-[10px] text-zinc-500 mt-1 leading-normal">
                        {log.status === 'taken' ? 'Took dose' : 'Skipped dose'} scheduled at {formatTime(log.dosage_time)} ({log.dosage})
                      </p>
                      
                      {log.notes && (
                        <p className="text-[9.5px] text-zinc-400 italic mt-1 bg-[#090a0f] px-2 py-0.5 rounded border border-[#161723] font-medium">
                          Notes: "{log.notes}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8 bg-[#090a0f]/50 border border-dashed border-[#1f2130] rounded-xl text-zinc-500 text-[11px]">
                  <span>No doses logged yet</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
