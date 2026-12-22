import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import { ServiceCategory } from '../types/index.ts';
import { Lock, Mail, Phone, User, Wrench, X, CheckCircle, ShieldCheck, ChevronDown, ChevronUp, KeyRound, Sparkles, Eye, EyeOff, Key, ArrowLeft, RefreshCw, Camera, Upload, Image as ImageIcon } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  categories: ServiceCategory[];
  initialRole?: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN';
  initialAction?: 'LOGIN' | 'REGISTER';
}

export const AuthModal: React.FC<Props> = ({
  isOpen,
  onClose,
  categories,
  initialRole = 'CUSTOMER',
  initialAction = 'LOGIN',
}) => {
  const { login, register } = useAuth();
  const [selectedPortal, setSelectedPortal] = useState<'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN'>(initialRole);
  const [authAction, setAuthAction] = useState<'LOGIN' | 'REGISTER' | 'FORGOT'>(initialAction);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);

  // Password visibility states (See / Unsee)
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showPartnerPassword, setShowPartnerPassword] = useState(false);
  const [showResetNewPassword, setShowResetNewPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);

  // Forgot / Reset Password flow states
  const [forgotStep, setForgotStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST');
  const [resetCode, setResetCode] = useState('');
  const [generatedResetCode, setGeneratedResetCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [profession, setProfession] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat-1');
  const [hourlyRate, setHourlyRate] = useState('350');
  const [baseVisitingFee, setBaseVisitingFee] = useState('249');
  const [bio, setBio] = useState('');
  const [partnerAvatar, setPartnerAvatar] = useState<string>('');

  if (!isOpen) return null;

  const resetForm = () => {
    setError(null);
    setSuccessMsg(null);
    setLoading(false);
    setForgotStep('REQUEST');
    setResetCode('');
    setGeneratedResetCode(null);
    setNewPassword('');
    setConfirmNewPassword('');
    setPartnerAvatar('');
    setShowLoginPassword(false);
    setShowRegisterPassword(false);
    setShowPartnerPassword(false);
    setShowResetNewPassword(false);
    setShowResetConfirmPassword(false);
  };

  const handlePortalSwitch = (portal: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN') => {
    setSelectedPortal(portal);
    setAuthAction('LOGIN');
    setEmail('');
    setPassword('');
    resetForm();
  };

  const handlePartnerPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Photo size should be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPartnerAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    const cleanPass = password.trim();

    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!cleanPass) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      await login(cleanEmail, cleanPass);
      onClose();
    } catch (err: unknown) {
      setError((err as Error).message || 'Authentication failed. Please verify your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    const cleanPass = password.trim();

    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (cleanPass.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      await register({
        role: 'CUSTOMER',
        fullName: fullName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        password: cleanPass,
        address: address.trim(),
        city: city.trim(),
      });
      onClose();
    } catch (err: unknown) {
      setError((err as Error).message || 'Customer registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    const cleanPass = password.trim();

    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (cleanPass.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      await register({
        role: 'SERVICE_PROVIDER',
        fullName: fullName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        password: cleanPass,
        profession: profession.trim() || 'Professional Home Technician',
        categoryId,
        hourlyRate: Number(hourlyRate),
        baseVisitingFee: Number(baseVisitingFee),
        bio: bio.trim(),
        city: city.trim(),
        avatarUrl: partnerAvatar || undefined,
      });
      onClose();
    } catch (err: unknown) {
      setError((err as Error).message || 'Provider partner registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (!email || !email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.resetPassword(email);
      setGeneratedResetCode(res.resetCode || null);
      if (res.resetCode) {
        setResetCode(res.resetCode);
      }
      setSuccessMsg(res.message);
      setForgotStep('VERIFY');
    } catch (err: unknown) {
      setError((err as Error).message || 'No registered account found with this email.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!resetCode || !resetCode.trim()) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match. Please verify that both passwords are identical.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.confirmResetPassword(email, resetCode, newPassword);
      setSuccessMsg(res.message);
      setPassword(newPassword);
      setAuthAction('LOGIN');
      setForgotStep('REQUEST');
      setResetCode('');
      setGeneratedResetCode(null);
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to update password. Please check the verification code.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (fillEmail: string, fillPass: string) => {
    setEmail(fillEmail);
    setPassword(fillPass);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                selectedPortal === 'CUSTOMER' ? 'bg-blue-100 text-blue-800' :
                selectedPortal === 'SERVICE_PROVIDER' ? 'bg-amber-100 text-amber-800' :
                'bg-purple-100 text-purple-800'
              }`}>
                {selectedPortal === 'CUSTOMER' ? 'Customer Portal' :
                 selectedPortal === 'SERVICE_PROVIDER' ? 'Service Partner Portal' :
                 'Administrator Console'}
              </span>
            </div>
            <h2 className="font-extrabold text-lg text-slate-900 mt-0.5">
              {authAction === 'LOGIN' && `Sign In to ${selectedPortal === 'CUSTOMER' ? 'Customer Account' : selectedPortal === 'SERVICE_PROVIDER' ? 'Partner Dashboard' : 'Admin Console'}`}
              {authAction === 'REGISTER' && `Create ${selectedPortal === 'CUSTOMER' ? 'Customer Account' : 'Partner Account'}`}
              {authAction === 'FORGOT' && 'Password Recovery'}
            </h2>
            <p className="text-xs text-slate-500">
              {authAction === 'LOGIN' && 'Enter your unique account credentials to continue.'}
              {authAction === 'REGISTER' && 'Register your details to access certified doorstep services.'}
              {authAction === 'FORGOT' && 'Enter your registered email address for reset instructions.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Portal Switcher Tabs (3 Distinct Roles) */}
        <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-100/70 p-1.5 m-4 mb-2 rounded-2xl text-xs font-bold text-slate-600 gap-1">
          <button
            onClick={() => handlePortalSwitch('CUSTOMER')}
            className={`py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 ${
              selectedPortal === 'CUSTOMER'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Customer</span>
          </button>

          <button
            onClick={() => handlePortalSwitch('SERVICE_PROVIDER')}
            className={`py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 ${
              selectedPortal === 'SERVICE_PROVIDER'
                ? 'bg-white text-amber-700 shadow-sm'
                : 'hover:text-slate-900'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Partner</span>
          </button>

          <button
            onClick={() => handlePortalSwitch('ADMIN')}
            className={`py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 ${
              selectedPortal === 'ADMIN'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </div>

        {/* Sign In vs Register Toggle (Customer & Partner only) */}
        {selectedPortal !== 'ADMIN' && authAction !== 'FORGOT' && (
          <div className="flex px-4 pt-1 gap-2 border-b border-slate-100">
            <button
              onClick={() => { setAuthAction('LOGIN'); resetForm(); }}
              className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition ${
                authAction === 'LOGIN'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setAuthAction('REGISTER'); resetForm(); }}
              className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition ${
                authAction === 'REGISTER'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Register New {selectedPortal === 'CUSTOMER' ? 'Customer' : 'Service Partner'}
            </button>
          </div>
        )}

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs flex items-center gap-2">
              <span className="font-bold">Error:</span> {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Collapsible Test Credentials Accordion */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => setShowDemoCredentials(!showDemoCredentials)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-slate-700 hover:bg-slate-100 font-bold transition"
            >
              <span className="flex items-center gap-1.5 text-blue-700">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Test Account Credentials (Unique Passwords)</span>
              </span>
              {showDemoCredentials ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showDemoCredentials && (
              <div className="p-3 pt-1 border-t border-slate-200 space-y-2 bg-white">
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Persistent Backend Storage:</strong> All accounts and passwords are saved directly in the server database. You can sign in from any laptop, mobile, or system!
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 leading-tight">
                  Click any account below to autofill its exact email and password:
                </p>

                {selectedPortal === 'CUSTOMER' && (
                  <div className="space-y-1.5">
                    <div
                      onClick={() => fillCredentials('customer@fixmate.com', 'Customer@123')}
                      className="p-2.5 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100/60 cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-blue-900">Rahul Sharma (Demo Customer)</div>
                        <div className="text-[10px] text-slate-600 font-mono">customer@fixmate.com</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-200/60 px-2 py-0.5 rounded-md font-mono">Customer@123</span>
                        <span className="block text-[9px] text-blue-600 mt-0.5">Click to Fill</span>
                      </div>
                    </div>

                    <div
                      onClick={() => fillCredentials('dedeepya648@gmail.com', 'Customer@123')}
                      className="p-2.5 rounded-xl border border-blue-100 bg-white hover:bg-blue-50 cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900">Rahul (Registered Customer)</div>
                        <div className="text-[10px] text-slate-500 font-mono">dedeepya648@gmail.com</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-blue-700 bg-slate-100 px-2 py-0.5 rounded-md font-mono">Customer@123</span>
                        <span className="block text-[9px] text-blue-600 mt-0.5">Click to Fill</span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPortal === 'SERVICE_PROVIDER' && (
                  <div className="space-y-1.5">
                    <div
                      onClick={() => fillCredentials('mahakdapkara@gmail.com', 'Partner@2025')}
                      className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/80 cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-amber-950 flex items-center gap-1.5">
                          <span>Mahak Dapkara</span>
                          <span className="text-[9px] bg-amber-200 text-amber-900 font-extrabold px-1.5 py-0.2 rounded-full uppercase">Your Account</span>
                        </div>
                        <div className="text-[10px] text-slate-600 font-mono">mahakdapkara@gmail.com</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-amber-900 bg-amber-200 px-2 py-0.5 rounded-md font-mono">Partner@2025</span>
                        <span className="block text-[9px] text-amber-700 mt-0.5 font-bold">Click to Fill</span>
                      </div>
                    </div>

                    <div
                      onClick={() => fillCredentials('mahak@gmail.com', 'Partner@2025')}
                      className="p-2.5 rounded-xl border border-amber-100 bg-white hover:bg-amber-50 cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900">Mahak (Partner Alias)</div>
                        <div className="text-[10px] text-slate-500 font-mono">mahak@gmail.com</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-amber-800 bg-slate-100 px-2 py-0.5 rounded-md font-mono">Partner@2025</span>
                        <span className="block text-[9px] text-amber-700 mt-0.5">Click to Fill</span>
                      </div>
                    </div>

                    <div
                      onClick={() => fillCredentials('rajesh.electrician@fixmate.com', 'Rajesh@Elec1')}
                      className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900">Rajesh Kumar (Electrician)</div>
                        <div className="text-[10px] text-slate-600 font-mono">rajesh.electrician@fixmate.com</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded-md font-mono">Rajesh@Elec1</span>
                        <span className="block text-[9px] text-slate-600 mt-0.5">Click to Fill</span>
                      </div>
                    </div>

                    <div
                      onClick={() => fillCredentials('sunil.plumber@fixmate.com', 'Sunil@Plumb2')}
                      className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900">Sunil Verma (Plumber)</div>
                        <div className="text-[10px] text-slate-600 font-mono">sunil.plumber@fixmate.com</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded-md font-mono">Sunil@Plumb2</span>
                        <span className="block text-[9px] text-slate-600 mt-0.5">Click to Fill</span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPortal === 'ADMIN' && (
                  <div
                    onClick={() => fillCredentials('admin@fixmate.com', 'Admin@FixMate2026')}
                    className="p-2.5 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100/60 cursor-pointer transition flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-purple-900">Priya Mehta (Platform Admin)</div>
                      <div className="text-[10px] text-slate-600 font-mono">admin@fixmate.com</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-200/60 px-2 py-0.5 rounded-md font-mono">Admin@FixMate2026</span>
                      <span className="block text-[9px] text-purple-600 mt-0.5">Click to Fill</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* LOGIN FORM */}
          {authAction === 'LOGIN' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    autoComplete="username email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      selectedPortal === 'CUSTOMER' ? 'customer@fixmate.com' :
                      selectedPortal === 'SERVICE_PROVIDER' ? 'mahakdapkara@gmail.com' :
                      'admin@fixmate.com'
                    }
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden transition"
                  />
                </div>
                {email.toLowerCase().trim().includes('mahak') && (
                  <div className="mt-1.5 px-2.5 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-1">
                      <Wrench className="w-3 h-3 text-amber-600" />
                      Partner Account: Mahak Dapkara
                    </span>
                    <button
                      type="button"
                      onClick={() => setPassword('Partner@2025')}
                      className="text-[10px] bg-amber-200/80 hover:bg-amber-300 text-amber-900 font-bold px-2 py-0.5 rounded-md transition"
                    >
                      Fill Partner@2025
                    </button>
                  </div>
                )}
                {email.toLowerCase().trim().includes('dedeepya') && (
                  <div className="mt-1.5 px-2.5 py-1.5 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800 flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-1">
                      <User className="w-3 h-3 text-blue-600" />
                      Customer Account: Rahul
                    </span>
                    <button
                      type="button"
                      onClick={() => setPassword('Customer@123')}
                      className="text-[10px] bg-blue-200/80 hover:bg-blue-300 text-blue-900 font-bold px-2 py-0.5 rounded-md transition"
                    >
                      Fill Customer@123
                    </button>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => { setAuthAction('FORGOT'); resetForm(); }}
                    className="text-xs text-blue-600 hover:underline font-semibold"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your account password"
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 transition p-0.5 rounded-md hover:bg-slate-200/50"
                    title={showLoginPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                    aria-label={showLoginPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  <span>Securely verified against server backend database.</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 text-white rounded-xl font-bold text-sm transition shadow-md active:scale-[0.99] ${
                  selectedPortal === 'CUSTOMER' ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20' :
                  selectedPortal === 'SERVICE_PROVIDER' ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20' :
                  'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20'
                }`}
              >
                {loading ? 'Authenticating...' : `Sign In to ${selectedPortal === 'CUSTOMER' ? 'Customer Account' : selectedPortal === 'SERVICE_PROVIDER' ? 'Partner Portal' : 'Admin Console'}`}
              </button>
            </form>
          )}

          {/* CUSTOMER REGISTRATION */}
          {authAction === 'REGISTER' && selectedPortal === 'CUSTOMER' && (
            <form onSubmit={handleRegisterCustomer} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Kulkarni"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@mail.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Doorstep Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat/House No., Building, Street, Locality"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">Create Password</label>
                    <span className="text-[10px] text-slate-400">Min. 6 characters</span>
                  </div>
                  <div className="relative">
                    <input
                      type={showRegisterPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full pl-3 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 transition p-1"
                      title={showRegisterPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                      aria-label={showRegisterPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                    >
                      {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-md shadow-blue-500/20"
              >
                {loading ? 'Registering...' : 'Complete Customer Registration'}
              </button>
            </form>
          )}

          {/* PROVIDER REGISTRATION */}
          {authAction === 'REGISTER' && selectedPortal === 'SERVICE_PROVIDER' && (
            <form onSubmit={handleRegisterProvider} className="space-y-3">
              {/* Partner Profile Photo Upload from Laptop/Mobile */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-amber-600" />
                    <span>Upload Partner Profile Photograph</span>
                  </span>
                  <span className="text-[10px] text-amber-700 font-semibold bg-amber-100 px-2 py-0.5 rounded-full">
                    Laptop / Mobile Access
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-amber-300 bg-white overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                    {partnerAvatar ? (
                      <img src={partnerAvatar} alt="Partner preview" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-amber-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-xs active:scale-[0.99]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{partnerAvatar ? 'Change Photo' : 'Upload from Device / Camera'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={handlePartnerPhotoUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Choose from files on laptop or tap to open camera on mobile.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Technician Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Joshi"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98111 22334"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="provider@example.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Trade Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Profession Title</label>
                  <input
                    type="text"
                    required
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="Master Plumber"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Hourly (₹)</label>
                  <input
                    type="number"
                    required
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Visit Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={baseVisitingFee}
                    onChange={(e) => setBaseVisitingFee(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Service City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">Create Password</label>
                    <span className="text-[10px] text-slate-400">Min. 6 chars</span>
                  </div>
                  <div className="relative">
                    <input
                      type={showPartnerPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full pl-3 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPartnerPassword(!showPartnerPassword)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 transition p-1"
                      title={showPartnerPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                      aria-label={showPartnerPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                    >
                      {showPartnerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Experience & Bio</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Certified specialist with years of hands-on expertise in domestic repairs..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Partner Note:</strong> Applications undergo trade license checks before receiving bookings.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 bg-amber-600 text-white rounded-xl font-bold text-sm hover:bg-amber-700 transition shadow-md shadow-amber-500/20"
              >
                {loading ? 'Submitting Application...' : 'Register as Service Partner'}
              </button>
            </form>
          )}

          {/* FORGOT / RESET PASSWORD (Interactive 2-Step OTP Protocol) */}
          {authAction === 'FORGOT' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <span className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5" />
                  {forgotStep === 'REQUEST' ? 'Step 1: Account Verification' : 'Step 2: Create New Password'}
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  {forgotStep === 'REQUEST' ? '1 of 2' : '2 of 2'}
                </span>
              </div>

              {forgotStep === 'REQUEST' && (
                <form onSubmit={handleRequestResetCode} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your registered email address. We will verify your account and generate a 6-digit security reset code.
                  </p>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Your Registered Email</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying Account...</span>
                      </>
                    ) : (
                      <>
                        <Key className="w-4 h-4" />
                        <span>Request 6-Digit Reset Code</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setAuthAction('LOGIN'); resetForm(); }}
                    className="w-full py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                </form>
              )}

              {forgotStep === 'VERIFY' && (
                <form onSubmit={handleConfirmResetPassword} className="space-y-4">
                  {/* Generated code highlight badge */}
                  {generatedResetCode && (
                    <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-blue-900 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-blue-600" />
                          FixMate Security Verification Code
                        </span>
                        <span className="text-[10px] text-blue-600 font-semibold bg-blue-100 px-2 py-0.5 rounded-full">
                          Valid 15m
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div className="text-xl font-black font-mono tracking-widest text-blue-900">
                          {generatedResetCode}
                        </div>
                        <button
                          type="button"
                          onClick={() => setResetCode(generatedResetCode)}
                          className="px-2.5 py-1 text-[11px] font-bold text-blue-700 bg-white hover:bg-blue-100 border border-blue-300 rounded-lg transition"
                        >
                          Auto-fill Code
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Enter 6-Digit Verification Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="e.g. 592814"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base font-mono tracking-widest text-center font-bold focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-700">New Password</label>
                      <span className="text-[10px] text-slate-400">Min. 6 characters</span>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type={showResetNewPassword ? 'text' : 'password'}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new strong password"
                        className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetNewPassword(!showResetNewPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 transition p-0.5 rounded-md hover:bg-slate-200/50"
                        title={showResetNewPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                        aria-label={showResetNewPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                      >
                        {showResetNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type={showResetConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 transition p-0.5 rounded-md hover:bg-slate-200/50"
                        title={showResetConfirmPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                        aria-label={showResetConfirmPassword ? 'Hide password (unsee)' : 'Show password (see)'}
                      >
                        {showResetConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Confirm & Reset Password</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setForgotStep('REQUEST')}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
                    >
                      ← Re-enter Email
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAuthAction('LOGIN'); resetForm(); }}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Cancel & Sign In
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
