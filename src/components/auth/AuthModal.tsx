import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  Mail,
  Lock,
  User,
  MapPin,
  Building,
  X,
  Eye,
  EyeOff,
  ShieldCheck,
  Phone,
  ArrowRight,
  Clock,
  Sparkles,
  AlertCircle,
  LogIn,
  UserPlus,
  ShieldAlert,
  Zap
} from 'lucide-react';

const WARD_OPTIONS = [
  'Ward 82 - Anna Nagar',
  'Ward 45 - T. Nagar',
  'Ward 12 - Adyar',
  'Ward 90 - Velachery',
  'Ward 34 - Mylapore'
];

const DEPT_OPTIONS = [
  'Roads & Infrastructure',
  'Solid Waste Management',
  'Water Supply & Sewage',
  'Electrical & Streetlights',
  'Public Health & Safety'
];

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetViewAfterAuth?: string;
}

const CivicAILogoSVG = () => (
  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-teal-400 p-0.5 shadow-xl shadow-blue-500/30 mx-auto">
    <div className="h-full w-full bg-[#091e3a] rounded-[14px] flex items-center justify-center">
      <ShieldAlert className="w-7 h-7 text-teal-400" />
    </div>
  </div>
);

const PalaceLineArtSVG = () => (
  <svg viewBox="0 0 100 70" className="w-12 h-9 text-[#0b2545] stroke-current fill-none stroke-[2] mx-auto">
    <path d="M50 8 C45 8 40 15 40 22 L60 22 C60 15 55 8 50 8 Z" />
    <path d="M50 3 L50 8" />
    <rect x="15" y="36" width="70" height="28" rx="2" />
    <path d="M20 36 L20 22 C20 18 25 15 30 15 L30 36" />
    <path d="M80 36 L80 22 C80 18 75 15 70 15 L70 36" />
    <path d="M35 48 L35 64" />
    <path d="M50 44 L50 64" />
    <path d="M65 48 L65 64" />
    <path d="M42 64 C42 56 58 56 58 64" />
  </svg>
);

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { loginWithEmailPassword, registerUserWithEmailPassword, showToast } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('citizen');

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [ward, setWard] = useState(WARD_OPTIONS[0]);
  const [department, setDepartment] = useState(DEPT_OPTIONS[0]);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Reset form fields whenever modal opens or closes
  React.useEffect(() => {
    if (isOpen) {
      setEmail('');
      setPassword('');
      setName('');
      setAuthError(null);
      setShowPassword(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!email.trim() || !password.trim()) return;

    if (mode === 'login') {
      const result = loginWithEmailPassword(email, password);
      if (result.success) {
        setEmail('');
        setPassword('');
      } else {
        setAuthError(result.error || 'Authentication failed');
      }
    } else {
      if (!name.trim()) return;
      const result = registerUserWithEmailPassword(name, email, password, role, ward, department);
      if (result.success) {
        setEmail('');
        setPassword('');
        setName('');
      } else {
        setAuthError(result.error || 'Registration failed');
      }
    }
  };

  const handleQuickDemoLogin = (type: 'citizen' | 'admin1' | 'admin2') => {
    setAuthError(null);
    let targetEmail = 'resident@civicai.gov';
    if (type === 'admin1') {
      targetEmail = 'admin.chief@civicai.gov.in';
    } else if (type === 'admin2') {
      targetEmail = 'commissioner.office@civicai.gov.in';
    }
    const result = loginWithEmailPassword(targetEmail, 'password123');
    if (result.success) {
      setEmail('');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-hidden animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-5xl w-full max-h-[94vh] overflow-hidden my-auto relative flex flex-col lg:flex-row">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-full bg-slate-100 dark:bg-slate-800 transition-colors shadow-sm"
          title="Close Login Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT COLUMN: CivicAI Smart City Branding Banner (42% Width) */}
        <div className="lg:w-5/12 bg-[#091e3a] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden shrink-0">
          {/* Smart City Background Image at Bottom */}
          <div className="absolute inset-x-0 bottom-0 h-48 overflow-hidden pointer-events-none z-0">
            <img
              src="/smart_city_banner.png"
              alt="Smart City Skyline"
              className="w-full h-full object-cover object-bottom opacity-90 transition-opacity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091e3a] via-[#091e3a]/40 to-transparent" />
          </div>

          <div className="relative z-10 space-y-4">
            {/* CivicAI Smart Logo */}
            <div className="text-center space-y-1">
              <CivicAILogoSVG />
              <p className="text-[10px] font-extrabold tracking-widest uppercase text-teal-400 pt-1">
                CivicAI Smart Governance
              </p>
            </div>

            {/* Main App Title */}
            <div className="space-y-1 text-left pt-1">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Civic<span className="text-teal-400">AI</span>
              </h1>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-amber-400 tracking-tight leading-tight">
                Smart City Portal
              </h2>
              <div className="w-16 h-1 bg-amber-400 rounded-full mt-1.5" />
            </div>

            {/* Subtitle Tagline */}
            <p className="text-xs font-semibold text-slate-200 tracking-wide leading-relaxed">
              AI-Powered Civic Issue & Municipal Resolution System
            </p>

            {/* Feature Checklist */}
            <div className="space-y-3.5 pt-1">
              {/* Feature 1 */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 shadow-inner">
                  <User className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-white">Citizen First</p>
                  <p className="text-[11px] text-slate-300">Your voice, Our Priority</p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-300 shrink-0 shadow-inner">
                  <Zap className="w-4.5 h-4.5 text-teal-400" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-white">AI Vision Auto-Fill</p>
                  <p className="text-[11px] text-slate-300">Automatic hazard classification</p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 shadow-inner">
                  <Clock className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-white">Real-Time SLA Tracking</p>
                  <p className="text-[11px] text-slate-300">Track your issue from report to repair</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Login Form Panel (58% Width) */}
        <div className="lg:w-7/12 bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 flex flex-col justify-between overflow-hidden">
          <div className="max-w-md mx-auto w-full space-y-3.5 my-auto">

            {/* Elevated White Form Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-3.5">
              
              {/* Top Palace Icon & Welcome */}
              <div className="text-center space-y-1">
                <PalaceLineArtSVG />
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {mode === 'login' ? 'Welcome Back!' : 'Create New Account'}
                </h2>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {mode === 'login'
                    ? 'Login to your account to continue'
                    : 'Register as a Resident or Government Official'}
                </p>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3">
                {/* Error Banner */}
                {authError && (
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                    <span>{authError}</span>
                  </div>
                )}

                {/* Role Toggle on Register Mode */}
                {mode === 'register' && (
                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200">Select Role</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole('citizen')}
                        className={`py-2 px-3 rounded-xl border text-xs font-extrabold transition-all ${
                          role === 'citizen'
                            ? 'bg-[#091e3a] text-white border-[#091e3a] shadow-sm'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600'
                        }`}
                      >
                        👤 Resident
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('admin')}
                        className={`py-2 px-3 rounded-xl border text-xs font-extrabold transition-all ${
                          role === 'admin'
                            ? 'bg-[#091e3a] text-white border-[#091e3a] shadow-sm'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600'
                        }`}
                      >
                        🏛️ Government Official
                      </button>
                    </div>
                  </div>
                )}

                {/* Full Name on Register Mode */}
                {mode === 'register' && (
                  <div className="space-y-1 text-left">
                    <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200">Full Name</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#091e3a]"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    </div>
                  </div>
                )}

                {/* Email ID Field */}
                <div className="space-y-1 text-left">
                  <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    Email ID
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="Enter your email ID (e.g. resident@civicai.gov)"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#091e3a]"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1 text-left">
                  <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#091e3a]"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Ward or Department dropdown (on Register) */}
                {mode === 'register' && (
                  <div className="space-y-1 text-left">
                    <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      {role === 'citizen' ? 'Assigned Ward' : 'Department'}
                    </label>
                    <div className="relative">
                      {role === 'citizen' ? (
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      ) : (
                        <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      )}
                      <select
                        value={role === 'citizen' ? ward : department}
                        onChange={(e) => (role === 'citizen' ? setWard(e.target.value) : setDepartment(e.target.value))}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#091e3a]"
                      >
                        {(role === 'citizen' ? WARD_OPTIONS : DEPT_OPTIONS).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Forgot Password Link */}
                {mode === 'login' && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => showToast('Password reset instructions sent to your email.', 'info')}
                      className="text-xs font-bold text-[#0b3978] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                {/* Primary Submit Button */}
                <button
                  type="submit"
                  className="w-full py-2.5 sm:py-3 bg-[#091e3a] hover:bg-[#0d2a52] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all mt-2"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>{mode === 'login' ? 'Login' : 'Create Account'}</span>
                </button>
              </form>

              {/* Secure & Trusted Card */}
              <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 flex items-center gap-2.5 text-left">
                <div className="p-1.5 rounded-lg bg-blue-600 text-white shrink-0 shadow-sm">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#091e3a] dark:text-blue-300">Secure & Trusted</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                    Your data is safe with us. We use secure login to protect your information.
                  </p>
                </div>
              </div>
            </div>

            {/* Register Link & Helpline Section */}
            <div className="space-y-2 text-center">
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                {mode === 'login' ? 'New User? ' : 'Already have an account? '}
                <button
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                  }}
                  className="font-extrabold text-[#0b3978] hover:underline"
                >
                  {mode === 'login' ? 'Register Here' : 'Login Here'}
                </button>
              </p>

              <div className="flex items-center justify-center gap-4 text-xs text-slate-700 dark:text-slate-300 font-bold">
                <a href="tel:1800112026" className="flex items-center gap-1.5 hover:text-blue-600">
                  <Phone className="w-3.5 h-3.5 text-blue-500" />
                  <span>1800-11-2026</span>
                </a>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <a href="mailto:support@civicai.gov.in" className="flex items-center gap-1.5 hover:text-blue-600">
                  <Mail className="w-3.5 h-3.5 text-blue-500" />
                  <span>support@civicai.gov.in</span>
                </a>
              </div>
            </div>
          </div>

          {/* Copyright Footer */}
          <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-center text-[10px] text-slate-400">
            © 2026 CivicAI Smart City Portal. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
};

