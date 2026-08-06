import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { PRESET_GENERIC_AVATARS } from '../../utils/avatarUtils';
import {
  User as UserIcon,
  Mail,
  MapPin,
  Shield,
  Award,
  FileCheck2,
  CheckCircle2,
  Save,
  Sparkles,
  Building,
  BadgeCheck,
  Check,
  UploadCloud,
  Camera,
  Image as ImageIcon
} from 'lucide-react';

const AVATAR_PRESETS = PRESET_GENERIC_AVATARS;

const WARD_OPTIONS = [
  'Ward 82 - Anna Nagar',
  'Ward 45 - T. Nagar',
  'Ward 12 - Adyar',
  'Ward 90 - Velachery',
  'Ward 34 - Mylapore',
  'Ward 15 - Royapettah',
  'Ward 60 - Kodambakkam'
];

export const UserProfileView: React.FC = () => {
  const { user, updateUserProfile, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [ward, setWard] = useState(user.ward || 'Ward 82 - Anna Nagar');
  const [avatar, setAvatar] = useState(user.avatar || AVATAR_PRESETS[0]);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [designation, setDesignation] = useState(user.designation || 'Civic Participant');
  const [isSaved, setIsSaved] = useState(false);
  const [isUploaded, setIsUploaded] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const dataUrl = event.target.result as string;
          setAvatar(dataUrl);
          setCustomAvatarUrl('');
          setIsUploaded(true);
          updateUserProfile({ avatar: dataUrl });
          showToast('Profile picture uploaded successfully!', 'success');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedAvatar = customAvatarUrl.trim() ? customAvatarUrl.trim() : avatar;

    updateUserProfile({
      name,
      email,
      ward,
      avatar: selectedAvatar,
      designation
    });

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Hidden File Input for Device Photo Selection */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500 text-white p-6 sm:p-8 shadow-xl shadow-blue-500/10">
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="relative group cursor-pointer"
            title="Click to upload new profile picture from device"
          >
            <img
              src={avatar}
              alt={user.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-4 ring-white/30 shadow-2xl transition-transform group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-slate-950/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white backdrop-blur-[1px]">
              <Camera className="w-6 h-6 text-white" />
              <span className="text-[10px] font-extrabold mt-1">Upload Photo</span>
            </div>
            <div className="absolute -bottom-2 -right-2 p-2 bg-blue-600 text-white rounded-xl shadow-lg border-2 border-white">
              <Camera className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{user.role.toUpperCase()} PROFILE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{user.name}</h1>
            <p className="text-xs sm:text-sm text-blue-100 flex items-center justify-center sm:justify-start gap-2">
              <MapPin className="w-3.5 h-3.5" />
              <span>{user.ward || 'Anna Nagar'}</span>
              <span>•</span>
              <span>{user.badge}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Civic Credentials Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400">Trust Score</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{user.trustScore || 92} / 100</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400">Reward Points</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{user.rewardPoints} PTS</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-teal-500/10 text-teal-500 rounded-xl">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400">Reports Submitted</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{user.reportsSubmitted}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400">Resolved Work</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{user.reportsResolved}</p>
          </div>
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Personal Information & Account Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update your name, primary contact email, ward assignment, and public profile image.
            </p>
          </div>
        </div>

        {/* Avatar Picker & Device File Upload Box */}
        <div className="space-y-4">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Profile Picture Selection</label>
          
          {/* File Upload Box */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 border-blue-500 shadow-md">
              <img src={avatar} alt="Current Profile" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-1.5 flex-1">
              <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                Upload Photo from Device (JPG, PNG, WEBP)
              </p>
              <p className="text-[11px] text-slate-500">
                Choose any photo file from your computer or phone to use as your profile picture.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-extrabold text-xs shadow-md flex items-center gap-2 transition-all"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Photo File</span>
                </button>
                {isUploaded && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Uploaded Photo Active
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Preset Avatars */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-slate-500">Or Select from Default Avatars:</p>
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {AVATAR_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setAvatar(preset);
                    setCustomAvatarUrl('');
                    setIsUploaded(false);
                  }}
                  className={`relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 transition-all ${
                    avatar === preset && !customAvatarUrl
                      ? 'ring-4 ring-blue-600 scale-105'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={preset} alt={`Avatar preset ${idx + 1}`} className="w-full h-full object-cover" />
                  {avatar === preset && !customAvatarUrl && (
                    <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Avatar URL */}
          <div className="space-y-1 pt-1">
            <label className="block text-[11px] font-semibold text-slate-500">Or enter custom avatar image URL</label>
            <input
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={customAvatarUrl}
              onChange={(e) => setCustomAvatarUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Name & Email Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <UserIcon className="w-3.5 h-3.5 text-blue-500" />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-blue-500" />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Ward & Designation Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-blue-500" />
              <span>Assigned Ward / Neighborhood</span>
            </label>
            <select
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            >
              {WARD_OPTIONS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Building className="w-3.5 h-3.5 text-blue-500" />
              <span>Designation / Role Title</span>
            </label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Resident Volunteer, Field Engineer"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="submit"
            className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Profile Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
