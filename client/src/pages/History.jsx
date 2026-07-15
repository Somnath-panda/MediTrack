import React, { useState } from 'react';
import { useMedicines } from '../context/MedicineContext';
import { formatDate, formatTime } from '../utils/formatters';
import { 
  Search, 
  Calendar, 
  Clock, 
  FileText, 
  RefreshCw,
  AlertCircle
} from 'lucide-react';

const History = () => {
  const { history } = useMedicines();
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // formatTime and formatDate are imported from utils/formatters

  // Filter criteria logic
  const filteredHistory = history.filter((log) => {
    // 1. Search by name
    const matchesName = log.medicine_name.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Filter by status
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;

    // 3. Filter by date range
    let matchesDate = true;
    const logDate = new Date(log.taken_at);
    logDate.setHours(0, 0, 0, 0);

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      if (logDate < start) matchesDate = false;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(0, 0, 0, 0);
      if (logDate > end) matchesDate = false;
    }

    return matchesName && matchesStatus && matchesDate;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setStartDate('');
    setEndDate('');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Page Header */}
      <div>
        <h1 className="text-lg font-bold text-zinc-100 tracking-tight">Medicine History</h1>
        <p className="text-xs text-zinc-500 mt-0.5">Explore your historical dose records, searches, and skipped intakes.</p>
      </div>

      {/* FILTER SEARCH INPUTS AND CONTROLS */}
      <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl p-5 shadow-lg space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Text Search */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">Search Medicines</label>
            <div className="flex items-center bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2">
              <Search className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="e.g. Aspirin, Vitamin C"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none w-full"
              />
            </div>
          </div>

          {/* Status Dropdown */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">Intake Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Intakes</option>
              <option value="taken">Taken</option>
              <option value="skipped">Skipped</option>
              <option value="missed">Missed</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-400 focus:outline-none"
            />
          </div>

          {/* End Date */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2 text-xs text-zinc-400 focus:outline-none"
            />
          </div>

        </div>

        {/* Action button bar */}
        {(searchQuery || startDate || endDate || statusFilter !== 'all') && (
          <div className="flex items-center justify-between border-t border-[#161723] pt-4 text-xs font-semibold">
            <span className="text-zinc-500 text-[10px] uppercase font-bold">
              Showing {filteredHistory.length} matching logs
            </span>
            <button
              onClick={clearFilters}
              className="text-indigo-400 hover:text-indigo-300 transition flex items-center space-x-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* LOGS TABLE / TIMELINE */}
      <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl shadow-lg overflow-hidden">
        
        {filteredHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#090a0f]/80 border-b border-[#1b1c28] text-zinc-400 font-bold text-[10px] uppercase tracking-wider select-none">
                  <th className="px-5 py-4">Medicine details</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Logged Time</th>
                  <th className="px-5 py-4 hidden md:table-cell">Dose Time</th>
                  <th className="px-5 py-4 hidden lg:table-cell">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#161723]">
                {filteredHistory.map((log) => (
                  <tr key={log.id} className="hover:bg-[#13141e]/50 transition duration-150">
                    
                    {/* Name and Dosage */}
                    <td className="px-5 py-4">
                      <div>
                        <span className="font-bold text-zinc-200 block text-[13px]">{log.medicine_name}</span>
                        <span className="text-[10px] text-zinc-500 font-semibold block mt-0.5">{log.dosage}</span>
                        
                        {/* Mobile Stack Details */}
                        <div className="md:hidden text-[9.5px] text-zinc-500 mt-1.5 space-y-0.5 font-medium">
                          <div className="flex items-center">
                            <Clock className="w-2.5 h-2.5 mr-1" />
                            <span>Sched: {formatTime(log.dosage_time)}</span>
                          </div>
                          {log.notes && (
                            <div className="flex items-center text-zinc-400 italic">
                              <FileText className="w-2.5 h-2.5 mr-1" />
                              <span>"{log.notes}"</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="px-5 py-4">
                      <span className={`
                        text-[8px] font-bold px-2.5 py-0.5 border rounded-full uppercase tracking-wider select-none
                        ${log.status === 'taken' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : log.status === 'skipped'
                            ? 'bg-zinc-900 text-zinc-500 border-zinc-800'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}
                      `}>
                        {log.status}
                      </span>
                    </td>

                    {/* Logged Date/Time */}
                    <td className="px-5 py-4 text-zinc-300 font-medium font-sans">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-1.5 space-y-0.5 sm:space-y-0">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span>{formatDate(log.taken_at)}</span>
                        </div>
                        <span className="text-zinc-600 hidden sm:inline">•</span>
                        <span className="text-zinc-550 text-[10px]">
                          {new Date(log.taken_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>

                    {/* Scheduled Dose Time */}
                    <td className="px-5 py-4 text-zinc-400 font-medium hidden md:table-cell">
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span>{formatTime(log.dosage_time)}</span>
                      </div>
                    </td>

                    {/* Notes */}
                    <td className="px-5 py-4 text-zinc-500 italic max-w-xs truncate hidden lg:table-cell">
                      {log.notes ? (
                        <div className="flex items-center space-x-1 text-zinc-400">
                          <FileText className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span title={log.notes}>"{log.notes}"</span>
                        </div>
                      ) : (
                        <span className="text-zinc-700 font-medium not-italic">-</span>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center text-zinc-500">
            <AlertCircle className="w-9 h-9 text-zinc-700 mx-auto mb-4" />
            <h3 className="font-bold text-zinc-300 text-sm">No history records found</h3>
            <p className="text-xs text-zinc-500 mt-1.5 max-w-xs mx-auto">
              {searchQuery || startDate || endDate || statusFilter !== 'all' 
                ? 'No logs match your current search and filter settings. Try adjusting them.'
                : 'Take some doses from the dashboard checklist to populate the history logs.'}
            </p>
          </div>
        )}

      </div>

    </div>
  );
};

export default History;
