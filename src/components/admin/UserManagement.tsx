import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_AVATAR_OFFICER, DEFAULT_AVATAR_FEMALE, DEFAULT_AVATAR_ADMIN, PRESET_GENERIC_AVATARS } from '../../utils/avatarUtils';
import {
  UserPlus,
  Users,
  Building2,
  MapPin,
  Phone,
  Star,
  CheckCircle2,
  X,
  Shield,
  Briefcase
} from 'lucide-react';

const DEPARTMENT_OPTIONS = [
  'Roads & Infrastructure',
  'Solid Waste Management',
  'Water Supply & Sewage (MWSSB)',
  'Electricity & Lighting (TANGEDCO)',
  'Parks & Forestry Department'
];

const WARD_OPTIONS = [
  'Ward 82 - Anna Nagar',
  'Ward 91 - T. Nagar',
  'Ward 105 - Velachery',
  'Ward 65 - Adyar',
  'Ward 34 - Mylapore',
  'Ward 15 - Royapettah',
  'Ward 48 - Ambattur'
];

export const UserManagement: React.FC = () => {
  const { officers, addOfficer } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENT_OPTIONS[0]);
  const [ward, setWard] = useState(WARD_OPTIONS[0]);
  const [phone, setPhone] = useState('');
  const [rating, setRating] = useState('4.8');
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_AVATAR_OFFICER);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addOfficer({
      name: name.trim(),
      department,
      ward,
      phone: phone.trim() || '+91 98401 00000',
      avatar: selectedAvatar,
      activeTasks: 0,
      rating: parseFloat(rating) || 4.8
    });

    // Reset Form & Close Modal
    setName('');
    setPhone('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-500" />
            <span>User & Role Permission Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage municipal engineers, ward officers, citizen reputation scores, and access permissions.
          </p>
        </div>

        {/* Add New Member Button */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-3 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white rounded-2xl font-extrabold text-xs shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all shrink-0 hover:scale-[1.02]"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add New Member</span>
        </button>
      </div>

      {/* Field Officers & Municipal Engineers Grid */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-blue-500" />
            <span>Field Officers & Municipal Engineers ({officers.length})</span>
          </h3>
          <span className="text-xs text-slate-400 font-semibold">Active GCC Personnel</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {officers.map((officer) => (
            <div
              key={officer.id}
              className="p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4 shadow-sm hover:border-blue-500/40 transition-all"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={officer.avatar}
                  alt={officer.name}
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-blue-500/40 shrink-0"
                />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-extrabold text-xs text-slate-900 dark:text-white truncate">{officer.name}</p>
                  <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 truncate">{officer.department}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{officer.ward}</span>
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  <span>{officer.rating}</span>
                </span>
                <p className="text-[9px] font-semibold text-slate-400">{officer.phone || '+91 98401 23456'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add New Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-5 shadow-2xl smooth-scale-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Add New Municipal Member</h3>
                  <p className="text-[11px] text-slate-400">Register new field engineer or ward officer</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center font-bold transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Member / Officer Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eng. Rajesh Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Department & Ward Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Municipal Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  >
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Assigned Ward Zone
                  </label>
                  <select
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  >
                    {WARD_OPTIONS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Contact Phone & Initial Rating */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Official Contact Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98401 23456"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Initial Rating Score
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="5.0">⭐ 5.0 (Excellent)</option>
                    <option value="4.8">⭐ 4.8 (High Performance)</option>
                    <option value="4.5">⭐ 4.5 (Good)</option>
                  </select>
                </div>
              </div>

              {/* Avatar Preset Selector */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Select Member Avatar Icon
                </label>
                <div className="flex items-center gap-3">
                  {[
                    { label: 'Male Officer', src: DEFAULT_AVATAR_OFFICER },
                    { label: 'Female Officer', src: DEFAULT_AVATAR_FEMALE },
                    { label: 'Chief Admin', src: DEFAULT_AVATAR_ADMIN }
                  ].map((av, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedAvatar(av.src)}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-bold transition-all ${
                        selectedAvatar === av.src
                          ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/20'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}
                    >
                      <img src={av.src} alt="" className="w-7 h-7 rounded-lg object-cover" />
                      <span className="text-[11px]">{av.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold shadow-md flex items-center gap-1.5 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Member</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
