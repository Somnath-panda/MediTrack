import React, { useState } from 'react';
import { useMedicines } from '../context/MedicineContext';
import { formatTime } from '../utils/formatters';
import { 
  Clock, 
  Check, 
  X, 
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const Schedule = () => {
  const { todaySchedules, takeDose, history } = useMedicines();
  const [selectedDayOffset, setSelectedDayOffset] = useState(0); 
  const [actionLoading, setActionLoading] = useState({});

  const handleAction = async (medicineId, dosageTime, status) => {
    const key = `${medicineId}-${dosageTime}`;
    setActionLoading(prev => ({ ...prev, [key]: true }));
    try {
      await takeDose(medicineId, dosageTime, status);
    } finally {
      setActionLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const timelineHours = Array.from({ length: 16 }, (_, i) => i + 7); // 7 AM to 10 PM

  const formatHour = (hour) => {
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h = hour % 12 || 12;
    return `${h}:00 ${ampm}`;
  };

  // Helper to format time (imported from utils)

  const getSchedulesForHour = (hour) => {
    return todaySchedules.filter(sched => {
      const schedHour = parseInt(sched.dosage_time.split(':')[0], 10);
      return schedHour === hour;
    });
  };

  const getActiveDayName = () => {
    if (selectedDayOffset === 0) return "Today's Schedule";
    if (selectedDayOffset === -1) return "Yesterday's Schedule";
    
    const date = new Date();
    date.setDate(date.getDate() + selectedDayOffset);
    return date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  };

  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();

      const dayLogs = history.filter(h => new Date(h.taken_at).toDateString() === dateStr);
      const taken = dayLogs.filter(h => h.status === 'taken').length;
      const total = dayLogs.length;

      days.push({
        name: date.toLocaleDateString([], { weekday: 'short' }).substring(0, 2),
        dayNum: date.getDate(),
        isToday: i === 0,
        taken,
        total,
        status: total === 0 ? 'empty' : (taken === total ? 'perfect' : (taken > 0 ? 'partial' : 'missed'))
      });
    }
    return days;
  };

  const weeklyAdherence = getLast7Days();

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold text-zinc-100 tracking-tight">My Schedule</h1>
        <p className="text-xs text-zinc-500 mt-0.5">View your hourly daily list and check off doses as you take them.</p>
      </div>

      {/* WEEK TRACKER STRIP */}
      <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl p-5 shadow-lg">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center mb-4">
          <CalendarDays className="w-4 h-4 text-indigo-400 mr-2" />
          Last 7 Days Progress
        </h2>
        
        <div className="grid grid-cols-7 gap-2">
          {weeklyAdherence.map((day, idx) => (
            <div 
              key={idx} 
              className={`
                flex flex-col items-center p-3 rounded-lg border text-center transition duration-150
                ${day.isToday 
                  ? 'bg-indigo-600/90 border-indigo-500 text-white shadow-md' 
                  : 'bg-[#08090d]/60 border-[#1a1b28] text-zinc-400 hover:bg-[#12131d]'}
              `}
            >
              <span className={`text-[9px] uppercase font-bold tracking-wider ${day.isToday ? 'text-indigo-200' : 'text-zinc-500'}`}>
                {day.name}
              </span>
              <span className="text-xs font-bold tracking-tight mt-1">{day.dayNum}</span>
              
              {/* status dots */}
              <div className="mt-3.5">
                {day.status === 'perfect' && (
                  <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-zinc-950 shadow-[0_0_8px_rgba(16,185,129,0.3)]" title="All doses taken!">
                    <Check className="w-3 h-3 stroke-[3.5]" />
                  </div>
                )}
                {day.status === 'partial' && (
                  <div className="w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-zinc-950 shadow-[0_0_8px_rgba(245,158,11,0.3)]" title="Some doses taken or skipped">
                    <Clock className="w-3 h-3 stroke-[3.5]" />
                  </div>
                )}
                {day.status === 'missed' && (
                  <div className="w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center text-zinc-950 shadow-[0_0_8px_rgba(239,68,68,0.3)]" title="Missed some doses">
                    <X className="w-3 h-3 stroke-[3.5]" />
                  </div>
                )}
                {day.status === 'empty' && (
                  <div className={`w-5 h-5 rounded-full border border-dashed flex items-center justify-center ${day.isToday ? 'border-indigo-400' : 'border-zinc-800'}`}>
                    <span className="text-[8px] text-zinc-600">-</span>
                  </div>
                )}
              </div>

              {day.total > 0 && (
                <span className={`text-[8.5px] mt-2 font-bold ${day.isToday ? 'text-indigo-200' : 'text-zinc-500'}`}>
                  {day.taken}/{day.total} taken
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* DAILY TIMELINE CARDS */}
      <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl shadow-lg overflow-hidden">
        
        {/* Navigation control */}
        <div className="px-5 py-4 border-b border-[#161723] flex items-center justify-between bg-[#0e1017]/85">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300">{getActiveDayName()}</h2>
          <div className="flex items-center space-x-1.5">
            <button 
              disabled={selectedDayOffset <= -7}
              onClick={() => setSelectedDayOffset(prev => prev - 1)}
              className="p-1.5 rounded-lg border border-[#222436] bg-[#0c0d12] hover:bg-[#151724] text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => setSelectedDayOffset(0)}
              className="px-2.5 py-1 text-[10px] font-bold border border-[#222436] bg-[#0c0d12] hover:bg-[#151724] text-zinc-400 hover:text-zinc-200 rounded-lg transition"
            >
              Today
            </button>
            <button 
              disabled={selectedDayOffset >= 0}
              onClick={() => setSelectedDayOffset(prev => prev + 1)}
              className="p-1.5 rounded-lg border border-[#222436] bg-[#0c0d12] hover:bg-[#151724] text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Hours timeline content */}
        <div className="p-5 space-y-4 max-h-[580px] overflow-y-auto bg-[#0c0d12]/20">
          {selectedDayOffset === 0 ? (
            <div className="relative border-l border-[#1b1c28] pl-6 space-y-6 ml-[65px] py-2">
              {timelineHours.map((hour) => {
                const hourSchedules = getSchedulesForHour(hour);
                return (
                  <div key={hour} className="relative min-h-[48px] flex items-start">
                    
                    {/* Time value label */}
                    <div className="absolute -left-[85px] w-[65px] text-right text-[10px] font-bold text-zinc-500 uppercase select-none">
                      {formatHour(hour)}
                    </div>
                    
                    {/* Circle timeline point */}
                    <div className={`
                      absolute -left-[31px] top-1.5 w-2 h-2 rounded-full border bg-[#090a0f] z-10
                      ${hourSchedules.length > 0 ? 'border-indigo-500 bg-indigo-950 shadow-[0_0_8px_rgba(99,102,241,0.4)]' : 'border-zinc-800'}
                    `} />

                    {/* Hourly items list */}
                    <div className="w-full space-y-2">
                      {hourSchedules.length > 0 ? (
                        hourSchedules.map((item) => (
                          <div 
                            key={item.id} 
                            className={`
                              p-3.5 border rounded-xl flex items-center justify-between shadow-xs transition duration-150
                              ${item.status === 'taken' 
                                ? 'bg-emerald-500/[0.02] border-emerald-500/20' 
                                : item.status === 'skipped' 
                                  ? 'bg-zinc-950/40 border-[#1a1b28] opacity-60' 
                                  : 'bg-[#0e1017] border-[#1b1c28] hover:border-[#2b2d3c]'}
                            `}
                          >
                            <div className="min-w-0 pr-3">
                              <div className="flex items-center space-x-2">
                                <span className={`text-[12.5px] font-bold leading-none ${item.status === 'taken' ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                                  {item.name}
                                </span>
                                <span className="text-[9px] bg-[#141522] text-zinc-400 border border-[#202235] px-1.5 py-0.2 rounded font-medium select-none">
                                  {item.dosage}
                                </span>
                                <span className="text-[10px] text-zinc-500 font-semibold flex items-center">
                                  <Clock className="w-3 h-3 mr-1 text-zinc-600" />
                                  Time: {formatTime(item.dosage_time)}
                                </span>
                              </div>
                              {item.instructions && (
                                <p className="text-[10px] text-zinc-500 mt-1 italic">How to take: "{item.instructions}"</p>
                              )}
                            </div>

                            {/* Actions block */}
                            <div>
                              {item.status === 'pending' ? (
                                <div className="flex items-center space-x-1.5">
                                  <button
                                    disabled={actionLoading[`${item.medicine_id}-${item.dosage_time}`]}
                                    onClick={() => handleAction(item.medicine_id, item.dosage_time, 'skipped')}
                                    className="text-zinc-500 hover:text-zinc-300 hover:bg-[#13141f] p-1.5 rounded-lg border border-[#1b1d28]/80 hover:border-[#2b2d3c] transition duration-150 disabled:opacity-50"
                                    title="Skip dose"
                                  >
                                    <span className="text-[9.5px] px-1">Skip</span>
                                  </button>
                                  <button
                                    disabled={actionLoading[`${item.medicine_id}-${item.dosage_time}`]}
                                    onClick={() => handleAction(item.medicine_id, item.dosage_time, 'taken')}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-[10.5px] font-bold shadow-[0_2px_10px_rgba(99,102,241,0.15)] transition duration-150 disabled:opacity-50 flex items-center justify-center space-x-1.5 min-w-[90px]"
                                  >
                                    {actionLoading[`${item.medicine_id}-${item.dosage_time}`] ? (
                                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                      <span>Mark Taken</span>
                                    )}
                                  </button>
                                </div>
                              ) : (
                                <span className={`
                                  text-[8px] font-bold px-2 py-0.5 border rounded-full uppercase tracking-wider select-none
                                  ${item.status === 'taken' 
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                    : 'bg-zinc-900 text-zinc-500 border-zinc-800'}
                                `}>
                                  {item.status === 'taken' ? 'Taken' : 'Skipped'}
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <span className="text-zinc-700 text-[9px] font-bold select-none block py-1.5 uppercase tracking-wider">No medicines scheduled at this hour</span>
                      )}
                    </div>
                    
                  </div>
                );
              })}
            </div>
          ) : (
            // Old history display
            <div className="space-y-3 max-w-xl mx-auto py-2">
              {history.filter(h => {
                const targetDate = new Date();
                targetDate.setDate(targetDate.getDate() + selectedDayOffset);
                return new Date(h.taken_at).toDateString() === targetDate.toDateString();
              }).length > 0 ? (
                history.filter(h => {
                  const targetDate = new Date();
                  targetDate.setDate(targetDate.getDate() + selectedDayOffset);
                  return new Date(h.taken_at).toDateString() === targetDate.toDateString();
                }).map((log) => (
                  <div key={log.id} className="p-4 bg-[#0e1017] border border-[#1b1c28] rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-zinc-200">{log.medicine_name}</span>
                        <span className="text-[9px] bg-[#141522] text-zinc-400 border border-[#202235] px-1.5 rounded select-none">{log.dosage}</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1">Dose scheduled at {formatTime(log.dosage_time)}</p>
                    </div>
                    <span className={`
                      text-[8px] font-bold px-2.5 py-0.5 border rounded-full uppercase tracking-wider select-none
                      ${log.status === 'taken' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-zinc-900 text-zinc-500 border-zinc-800'}
                    `}>
                      {log.status === 'taken' ? 'Taken' : 'Skipped'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center p-12 bg-[#090a0f]/50 border border-dashed border-[#1f2130] rounded-xl text-zinc-500 text-xs">
                  <AlertCircle className="w-5 h-5 text-zinc-700 mx-auto mb-2" />
                  <span>No log records logged for this day</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Schedule;
