import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getUploadsUrl } from '../services/api';
import { 
  User, 
  Lock, 
  Upload, 
  Camera,
  LogOut
} from 'lucide-react';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('File size must be less than 5MB.', 'error');
        return;
      }
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }

    if (password) {
      if (password.length < 6) {
        showToast('New password must be at least 6 characters.', 'error');
        return;
      }
      if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
      }
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      if (password) {
        formData.append('password', password);
      }
      if (selectedFile) {
        formData.append('profile_picture', selectedFile);
      }

      const res = await api.put('/auth/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Update local storage and context state
      updateUser(res.data.user);
      
      showToast('Profile updated successfully!', 'success');
      setPassword('');
      setConfirmPassword('');
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Profile image URL resolver
  const getAvatarUrl = () => {
    if (previewUrl) return previewUrl;
    return getUploadsUrl(user?.profile_picture) || null;
  };

  const avatarSrc = getAvatarUrl();

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold text-zinc-100 tracking-tight">Account Profile</h1>
        <p className="text-xs text-zinc-500 mt-0.5">Customize your personal profile settings and passwords.</p>
      </div>

      <div className="bg-[#0e1017] border border-[#1b1c28] rounded-xl p-6 shadow-xl space-y-6">
        
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Avatar Upload block */}
          <div className="flex flex-col items-center space-y-3 pb-2 border-b border-[#161723]">
            <div 
              onClick={handleAvatarClick}
              className="relative w-24 h-24 rounded-full overflow-hidden border border-[#2b2d42] cursor-pointer group transition duration-200 hover:border-indigo-500/50 flex items-center justify-center bg-[#07090d]"
            >
              {avatarSrc ? (
                <img 
                  src={avatarSrc} 
                  alt="Profile Avatar" 
                  className="w-full h-full object-cover transition group-hover:opacity-60 duration-200" 
                />
              ) : (
                <span className="text-2xl font-bold text-indigo-400 select-none transition group-hover:opacity-40 duration-200">
                  {user?.name ? user.name[0].toUpperCase() : 'U'}
                </span>
              )}
              
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 bg-zinc-950/20">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>
            
            <button
              type="button"
              onClick={handleAvatarClick}
              className="text-indigo-400 hover:text-indigo-300 text-[11px] font-semibold flex items-center space-x-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Change Profile Picture</span>
            </button>
            <span className="text-[9px] text-zinc-500">Supports JPG, PNG, WEBP (Max 5MB)</span>

            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept="image/*"
              className="hidden" 
            />
          </div>

          {/* Name Field */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">Full Name</label>
            <div className="flex items-center bg-[#090a0f] border border-[#222436] focus-within:border-sky-500/50 rounded-lg px-3 py-2">
              <User className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-transparent text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none w-full font-medium"
                required
              />
            </div>
          </div>

          {/* Email Read-only Field */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600">Email Address (Read-only)</label>
            <div className="flex items-center bg-[#090a0f]/40 border border-[#1b1c28] rounded-lg px-3 py-2 select-none opacity-60">
              <User className="w-4 h-4 text-zinc-600 mr-2 shrink-0" />
              <input
                type="email"
                value={user?.email || ''}
                readOnly
                className="bg-transparent text-xs text-zinc-400 focus:outline-none w-full font-medium cursor-not-allowed"
              />
            </div>
          </div>

          {/* Passwords */}
          <div className="pt-2 border-t border-[#161723] space-y-4">
            <h3 className="text-xs font-bold uppercase text-zinc-400">Change Password (Optional)</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* New Password */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">New Password</label>
                <div className="flex items-center bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2">
                  <Lock className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
                  <input
                    type="password"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-transparent text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none w-full"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">Confirm Password</label>
                <div className="flex items-center bg-[#090a0f] border border-[#222436] rounded-lg px-3 py-2">
                  <Lock className="w-4 h-4 text-zinc-500 mr-2 shrink-0" />
                  <input
                    type="password"
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-transparent text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none w-full"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white py-2.5 rounded-lg text-xs font-bold shadow-[0_2px_15px_rgba(99,102,241,0.2)] hover:shadow-lg transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Save Changes</span>
            )}
          </button>

        </form>

        {/* Logout Button */}
        <div className="pt-5 border-t border-[#161723] flex flex-col items-center">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 hover:border-rose-500/30 py-2.5 rounded-lg text-xs font-bold transition duration-150 flex items-center justify-center space-x-2 shadow-[0_2px_15px_rgba(244,63,94,0.05)]"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout from MediTrack</span>
          </button>
        </div>

      </div>

    </div>
  );
};

export default Profile;
