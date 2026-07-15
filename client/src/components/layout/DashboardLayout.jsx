import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useMedicines } from '../../context/MedicineContext';
import { getUploadsUrl } from '../../services/api';
import { 
  LayoutDashboard, 
  Pill, 
  CalendarCheck, 
  LogOut, 
  Menu, 
  X, 
  Search, 
  Bell, 
  Plus, 
  AlertTriangle,
  Activity,
  History
} from 'lucide-react';

const DashboardLayout = ({ children, onOpenAddModal }) => {
  const { user, logout } = useAuth();
  const { lowStockMedicines, upcomingReminders } = useMedicines();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const { medicines } = useMedicines();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Medicines', path: '/medicines', icon: Pill },
    { name: 'Schedule Tracker', path: '/schedule', icon: CalendarCheck },
    { name: 'Medicine History', path: '/history', icon: History },
  ];



  const filteredMedicines = React.useMemo(() => {
    return searchQuery.trim() === '' 
      ? [] 
      : medicines.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, medicines]);

  const handleAddClick = () => {
    if (location.pathname !== '/medicines') {
      navigate('/medicines');
    }
    setTimeout(() => {
      onOpenAddModal();
    }, 80);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090a0f] text-zinc-200 font-sans antialiased">
      
      {/* COMMAND PALETTE SEARCH MODAL */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-[#020204]/80 backdrop-blur-md z-50 flex items-start justify-center pt-24 px-4">
          <div className="bg-[#0c0d12] rounded-xl shadow-[0_10px_50px_rgba(0,0,0,0.8)] border border-[#1e2030] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center px-4 border-b border-[#161722]">
              <Search className="w-4 h-4 text-zinc-500 mr-3" />
              <input
                type="text"
                placeholder="Search medicines by name or instructions..."
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-4 bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none text-sm"
              />
              <button 
                onClick={() => { setShowSearchModal(false); setSearchQuery(''); }}
                className="text-[9px] bg-zinc-900 text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded font-mono uppercase"
              >
                close
              </button>
            </div>
            
            {searchQuery.trim() !== '' && (
              <div className="max-h-72 overflow-y-auto p-2 bg-[#0c0d12]">
                {filteredMedicines.length > 0 ? (
                  filteredMedicines.map(m => (
                    <div 
                      key={m.id}
                      onClick={() => {
                        setShowSearchModal(false);
                        setSearchQuery('');
                        navigate('/medicines');
                      }}
                      className="flex items-center justify-between p-3 hover:bg-[#151724] border border-transparent hover:border-[#22243a] rounded-lg cursor-pointer transition duration-150"
                    >
                      <div>
                        <div className="font-semibold text-xs text-zinc-200">{m.name}</div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">{m.dosage} • {m.frequency}</div>
                      </div>
                      <span className="text-[10px] text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">View</span>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-zinc-500 text-xs font-medium">
                    No medicines match your search query.
                  </div>
                )}
              </div>
            )}
            
            <div className="bg-[#08090d]/60 px-4 py-2.5 border-t border-[#161722] flex items-center justify-between text-[10px] text-zinc-500">
              <span>Quick search tool</span>
              <span className="font-mono text-[9px]">⌘K</span>
            </div>
          </div>
        </div>
      )}

      {/* STICKY UPPER NAVIGATION HEADER */}
      <header className="bg-[#121824]/85 backdrop-blur-md border-b border-[#1b1c28] sticky top-0 z-40 shrink-0 select-none">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          
          {/* Logo Block (Left Side) */}
          <div className="flex items-center space-x-3 shrink-0">
            {/* Hamburger button on mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-zinc-400 hover:text-zinc-200 transition p-1.5 rounded-lg hover:bg-zinc-900 border border-[#1b1c28]/40"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Logo */}
            <Link to="/dashboard" className="flex items-center space-x-2.5">
              <div className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 p-1.5 rounded-lg flex items-center justify-center shadow-sm">
                <Activity className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold text-zinc-100 tracking-tight text-[14px]">MediTrack</span>
            </Link>
          </div>

          {/* Desktop Centered Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition duration-150
                    ${isActive 
                      ? 'bg-[#13141f] text-zinc-100 border border-[#212333]/85 shadow-[0_2px_10px_rgba(0,0,0,0.3)]' 
                      : 'text-zinc-400 hover:text-zinc-200 border border-transparent'}
                  `}
                >
                  <Icon className="w-3.5 h-3.5 opacity-80" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Action blocks */}
          <div className="flex items-center space-x-4 shrink-0">
            
            {/* Status alerts indicators group */}
            {(lowStockMedicines.length > 0 || upcomingReminders.length > 0) && (
              <div className="flex items-center space-x-1.5 bg-[#090a0f] border border-[#1b1c28] rounded-xl px-2 py-1">
                {lowStockMedicines.length > 0 && (
                  <Link 
                    to="/medicines" 
                    className="flex items-center space-x-1 text-rose-400 hover:text-rose-300 p-1 rounded-md transition"
                    title={`${lowStockMedicines.length} medicine(s) running low!`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span className="text-[9px] font-bold bg-rose-500 text-zinc-950 px-1.5 py-0.2 rounded-full leading-none">
                      {lowStockMedicines.length}
                    </span>
                  </Link>
                )}

                {upcomingReminders.length > 0 && (
                  <Link 
                    to="/schedule" 
                    className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 p-1 rounded-md transition animate-pulse"
                    title={`${upcomingReminders.length} dose(s) left today`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span className="text-[9px] font-bold bg-indigo-500 text-zinc-950 px-1.5 py-0.2 rounded-full leading-none">
                      {upcomingReminders.length}
                    </span>
                  </Link>
                )}
              </div>
            )}

            {/* Search launcher */}
            <button 
              onClick={() => setShowSearchModal(true)}
              className="flex items-center space-x-2 text-[11px] text-zinc-400 bg-[#090a0f] border border-[#1a1b26] hover:border-zinc-700 hover:text-zinc-200 px-3 py-1.5 rounded-lg transition duration-150"
            >
              <Search className="w-3.5 h-3.5 text-zinc-500" />
              <span className="hidden sm:inline">Search...</span>
              <span className="hidden md:inline font-mono text-[8px] bg-[#141520] border border-[#202232] px-1 py-0.2 rounded text-zinc-400">⌘K</span>
            </button>

            {/* Quick add */}
            {location.pathname !== '/medicines' && (
              <>
                <button
                  onClick={handleAddClick}
                  className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-[0_0_20px_rgba(99,102,241,0.2)] transition hover:shadow-lg duration-150 hover:-translate-y-[0.5px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Add Medicine</span>
                </button>
                <span className="h-4 border-r border-[#181a25]" />
              </>
            )}

            {/* Profile Avatar & Interactive Logout */}
            <div className="flex items-center space-x-3">
              <Link 
                to="/profile" 
                className="w-8 h-8 rounded-full overflow-hidden border border-indigo-500/20 hover:border-indigo-500/40 shadow-sm flex items-center justify-center shrink-0 cursor-pointer transition duration-150"
                title="View & Edit Profile"
              >
                {user?.profile_picture ? (
                  <img 
                    src={getUploadsUrl(user.profile_picture)} 
                    alt="Profile Avatar" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-indigo-950/80 text-indigo-400 flex items-center justify-center font-bold text-xs">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                )}
              </Link>
            </div>

          </div>
        </div>

        {/* MOBILE MENU NAV DROPDOWN */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0c0d12] border-t border-[#12131b] px-4 py-3 space-y-1.5 animate-in slide-in-from-top duration-150">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-semibold transition duration-150
                    ${isActive 
                      ? 'bg-[#13141f] text-zinc-100 border border-[#212333]/80' 
                      : 'text-zinc-400 hover:text-zinc-200'}
                  `}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
            
            <span className="block border-t border-[#161722] my-2" />
            
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 w-full px-3 py-2 text-xs font-semibold text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/5 transition duration-150"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </header>

      {/* WORKSPACE CONTENT */}
      <main className="flex-1 overflow-y-auto bg-[#090a0f] p-6">
        <div className="max-w-6xl mx-auto animate-in fade-in duration-300">
          {children}
        </div>
      </main>

    </div>
  );
};

export default DashboardLayout;
