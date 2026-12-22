import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import { Booking, BookingStatus, ProviderProfile, Review } from '../types/index.ts';
import {
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  DollarSign,
  TrendingUp,
  Star,
  ShieldCheck,
  Calendar,
  AlertCircle,
  FilePlus,
  Truck,
  CheckCheck,
  User,
  Power,
  Image as ImageIcon,
  Camera,
  Upload,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

interface Props {
  onOpenInvoice: (bookingId: string) => void;
}

export const ProviderDashboard: React.FC<Props> = ({ onOpenInvoice }) => {
  const { user, providerProfile, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'JOBS' | 'EARNINGS' | 'AVAILABILITY' | 'REVIEWS' | 'CHARTS'>('JOBS');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Extra Quotation Modal state
  const [quotationBookingId, setQuotationBookingId] = useState<string | null>(null);
  const [extraLabour, setExtraLabour] = useState(150);
  const [materialsCharge, setMaterialsCharge] = useState(300);
  const [quotationDesc, setQuotationDesc] = useState('Replacement brass valve and Teflon sealing tape required');

  // Availability state
  const [isAvailable, setIsAvailable] = useState(providerProfile?.isAvailable ?? true);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [statusNotification, setStatusNotification] = useState<string | null>(null);

  useEffect(() => {
    if (providerProfile?.isAvailable !== undefined) {
      setIsAvailable(providerProfile.isAvailable);
    }
  }, [providerProfile?.isAvailable]);

  // Doorstep PIN verification state
  const [pinInputs, setPinInputs] = useState<Record<string, string>>({});
  const [pinErrors, setPinErrors] = useState<Record<string, string>>({});
  const [pinSuccess, setPinSuccess] = useState<Record<string, string>>({});

  // Partner Photo Upload states (Device camera / laptop access)
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Photo size should be less than 5MB');
      return;
    }
    setPhotoUploading(true);
    setPhotoMessage(null);
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const dataUrl = reader.result as string;
        await api.updateProfilePhoto(dataUrl);
        await refreshUser();
        setPhotoMessage('Partner profile photograph updated successfully!');
        setTimeout(() => setPhotoMessage(null), 4000);
      } catch (err: unknown) {
        alert((err as Error).message || 'Failed to update partner photo');
      } finally {
        setPhotoUploading(false);
      }
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = '';
  };

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert('Photo size should be less than 8MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const dataUrl = reader.result as string;
        await api.addPortfolioImage(dataUrl);
        await refreshUser();
        setPhotoMessage('Work photo added to portfolio!');
        setTimeout(() => setPhotoMessage(null), 4000);
      } catch (err: unknown) {
        alert((err as Error).message || 'Failed to upload portfolio photo');
      }
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = '';
  };

  const handleVerifyCustomerPin = async (bookingId: string) => {
    const pin = pinInputs[bookingId]?.trim();
    if (!pin || pin.length < 4) {
      setPinErrors((prev) => ({ ...prev, [bookingId]: 'Please enter the 4-digit security PIN provided by the customer' }));
      return;
    }
    try {
      await api.verifyBookingPin(bookingId, pin);
      setPinSuccess((prev) => ({ ...prev, [bookingId]: 'Security PIN verified successfully! Commencing service...' }));
      setPinErrors((prev) => ({ ...prev, [bookingId]: '' }));
      setTimeout(() => {
        fetchProviderData();
      }, 700);
    } catch (err: unknown) {
      setPinErrors((prev) => ({ ...prev, [bookingId]: (err as Error).message || 'Invalid security PIN' }));
    }
  };

  useEffect(() => {
    fetchProviderData();
  }, [user]);

  const fetchProviderData = async () => {
    setLoading(true);
    try {
      const bList = await api.getBookings();
      setBookings(bList);

      if (user) {
        const rList = await api.getProviderReviews(user.id);
        setReviews(rList);
      }

      const aData = await api.getAnalytics();
      setAnalytics(aData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId: string, targetStatus: BookingStatus, note?: string) => {
    try {
      await api.updateBookingStatus(bookingId, targetStatus, note);
      fetchProviderData();
    } catch (err: unknown) {
      alert((err as Error).message);
    }
  };

  const handleSubmitQuotation = async () => {
    if (!quotationBookingId) return;
    try {
      await api.submitQuotation(quotationBookingId, {
        extraLabourCharge: Number(extraLabour),
        materialCharge: Number(materialsCharge),
        description: quotationDesc,
      });
      alert('Quotation submitted! The customer has been notified to approve.');
      setQuotationBookingId(null);
      fetchProviderData();
    } catch (err: unknown) {
      alert((err as Error).message);
    }
  };

  const handleToggleAvailability = async () => {
    if (!user || toggleLoading) return;
    const nextVal = !isAvailable;
    setToggleLoading(true);
    setIsAvailable(nextVal);
    try {
      await api.updateProviderAvailability(user.id, nextVal);
      await refreshUser();
      setStatusNotification(
        nextVal
          ? '🟢 You are now ONLINE (Available). Customers can now view your profile and book appointments.'
          : '🔴 You are now OFFLINE (Unavailable). Customers cannot book appointments with you until you switch back online.'
      );
      setTimeout(() => setStatusNotification(null), 6000);
    } catch (err: unknown) {
      setIsAvailable(!nextVal); // revert
      alert((err as Error).message || 'Failed to update availability status');
    } finally {
      setToggleLoading(false);
    }
  };

  // Filter booking requests
  const incomingRequests = bookings.filter((b) => b.status === 'REQUESTED');
  const activeJobs = bookings.filter((b) => ['ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS'].includes(b.status));
  const completedJobs = bookings.filter((b) => b.status === 'COMPLETED');

  const totalEarnings = completedJobs.reduce((sum, b) => {
    const commission = Math.round(b.finalCost * 0.12);
    return sum + (b.finalCost - commission);
  }, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Real-time availability feedback alert */}
      {statusNotification && (
        <div className={`p-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-between border shadow-sm animate-in fade-in slide-in-from-top-2 ${
          isAvailable
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
            : 'bg-amber-50 text-amber-900 border-amber-200'
        }`}>
          <div className="flex items-center gap-2.5">
            <span className={`w-3 h-3 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span>{statusNotification}</span>
          </div>
          <button
            onClick={() => setStatusNotification(null)}
            className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded-lg"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Provider Profile & Quick Status Bar */}
      <div className="bg-gradient-to-r from-amber-900 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="relative group shrink-0">
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'}
              alt="Provider"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400/60 shadow-lg"
            />
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              capture="user"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={photoUploading}
              title="Upload Partner Photo from Laptop or Mobile Camera"
              className="absolute -bottom-1 -right-1 p-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl shadow-md border-2 border-slate-900 transition active:scale-95 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white">{user?.fullName || 'Provider Partner'}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                {providerProfile?.verificationStatus || 'APPROVED'}
              </span>
            </div>
            <p className="text-xs text-amber-200 font-semibold">{providerProfile?.profession}</p>
            <div className="flex items-center gap-3 text-xs text-slate-300 pt-0.5">
              <span className="flex items-center gap-1 text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <strong>{providerProfile?.rating || 4.9}</strong> ({providerProfile?.reviewCount || 0} reviews)
              </span>
              <span>•</span>
              <span>{providerProfile?.completedJobs || completedJobs.length} Completed Jobs</span>
            </div>

            {/* Upload photo button near partner account */}
            <div className="pt-1.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={photoUploading}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 rounded-xl text-[11px] font-bold transition active:scale-95 cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>{photoUploading ? 'Uploading...' : 'Upload Partner Photo (Device/Mobile)'}</span>
              </button>
              {photoMessage && (
                <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-0.5 rounded-lg animate-in fade-in">
                  ✓ {photoMessage}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Online/Offline Availability Toggle */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <button
            onClick={handleToggleAvailability}
            disabled={toggleLoading}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition w-full sm:w-auto justify-center ${
              isAvailable
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20'
                : 'bg-rose-700 hover:bg-rose-600 text-white shadow-lg shadow-rose-900/30'
            } ${toggleLoading ? 'opacity-70 cursor-not-allowed' : 'active:scale-95'}`}
          >
            <Power className={`w-4 h-4 ${toggleLoading ? 'animate-spin' : ''}`} />
            <span>
              {toggleLoading
                ? 'Updating...'
                : isAvailable
                ? '🟢 Online (Accepting Jobs)'
                : '🔴 Offline (Bookings Disabled)'}
            </span>
          </button>

          <div className="bg-white/10 p-3 rounded-2xl text-center border border-white/10 w-full sm:w-auto">
            <span className="text-[10px] text-slate-300 uppercase block font-semibold">Net Earnings</span>
            <span className="text-xl font-black text-emerald-400 font-mono">₹{totalEarnings}</span>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 text-xs sm:text-sm font-bold text-slate-600">
        {[
          { id: 'JOBS', label: 'Job Dispatch & Live Requests', icon: Clock, badge: incomingRequests.length + activeJobs.length },
          { id: 'EARNINGS', label: 'Earnings & Commission', icon: DollarSign },
          { id: 'AVAILABILITY', label: 'Schedule & Profile', icon: Calendar },
          { id: 'REVIEWS', label: 'Customer Reviews', icon: Star, badge: reviews.length },
          { id: 'CHARTS', label: 'Performance Charts', icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-4 border-b-2 transition whitespace-nowrap ${
                isActive
                  ? 'border-amber-600 text-amber-700 bg-amber-50/50 rounded-t-xl'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: INCOMING REQUESTS & ACTIVE JOBS */}
      {/* ==================================================================== */}
      {activeTab === 'JOBS' && (
        <div className="space-y-8">
          {/* Section A: Incoming Booking Requests */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span>Incoming Booking Requests</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                  {incomingRequests.length} Pending
                </span>
              </h2>
            </div>

            {incomingRequests.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
                No new incoming requests right now. Make sure your status is set to Online.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incomingRequests.map((req) => (
                  <div key={req.id} className="p-6 bg-white rounded-3xl border border-amber-200/80 shadow-md space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-400">#{req.bookingNumber}</span>
                        <h3 className="font-bold text-base text-slate-900">{req.customerName}</h3>
                        <p className="text-xs text-blue-600 font-medium">{req.serviceTitle}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-400 block">Est. Payout</span>
                        <span className="text-lg font-black text-emerald-600 font-mono">₹{req.finalCost}</span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                        <span><strong>{req.scheduledDate}</strong> ({req.scheduledTimeSlot})</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-700">
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{req.serviceAddress}, {req.city}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700">
                        <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{req.customerPhone}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Problem Description:</span>
                      <p className="text-xs text-slate-700 leading-relaxed bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                        {req.problemDescription}
                      </p>
                    </div>

                    {/* Problem Photos preview */}
                    {req.problemImages && req.problemImages.length > 0 && (
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Attached Problem Photos:</span>
                        <div className="flex gap-2">
                          {req.problemImages.map((img) => (
                            <a key={img.id} href={img.url} target="_blank" rel="noreferrer" className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200">
                              <img src={img.url} alt="Problem" className="w-full h-full object-cover" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => handleStatusUpdate(req.id, 'REJECTED', 'Provider unavailable for selected schedule')}
                        className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-bold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(req.id, 'ACCEPTED', 'Provider accepted job request')}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20"
                      >
                        Accept Booking Request
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section B: Active Jobs in Progress */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <span>Active Scheduled Jobs</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                {activeJobs.length} In Progress
              </span>
            </h2>

            {activeJobs.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
                No active jobs currently in transit or execution.
              </div>
            ) : (
              <div className="space-y-4">
                {activeJobs.map((job) => (
                  <div key={job.id} className="p-6 bg-white rounded-3xl border border-slate-200 space-y-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-900">#{job.bookingNumber}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-800">
                            {job.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-slate-900 mt-0.5">{job.serviceTitle}</h3>
                        <p className="text-xs text-slate-500">Customer: <strong>{job.customerName}</strong> ({job.customerPhone})</p>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-xs font-mono font-black text-slate-900 text-lg">₹{job.finalCost}</span>
                        <div className="text-[11px] text-slate-500">
                          Scheduled: {job.scheduledDate} ({job.scheduledTimeSlot})
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <strong>Customer Address:</strong> {job.serviceAddress}, {job.city}
                    </div>

                    {/* Job Lifecycle Step Transitions (State Pattern Triggers) */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">Job State Progression</span>
                        <span className="text-[11px] text-slate-500">Update status as you travel, arrive, and execute work</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {job.status === 'ACCEPTED' && (
                          <button
                            onClick={() => handleStatusUpdate(job.id, 'ON_THE_WAY', 'Technician left for customer premises')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Mark On The Way</span>
                          </button>
                        )}

                        {job.status === 'ON_THE_WAY' && (
                          <button
                            onClick={() => handleStatusUpdate(job.id, 'ARRIVED', 'Technician arrived at customer doorstep')}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 flex items-center gap-1.5"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Mark Arrived</span>
                          </button>
                        )}

                        {job.status === 'ARRIVED' && (
                          <div className="p-3.5 bg-amber-50/90 border-2 border-amber-300 rounded-2xl space-y-2.5 max-w-md">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-black text-amber-900 uppercase tracking-wide flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-amber-600" />
                                <span>Doorstep Security PIN Verification</span>
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                Your Badge: <strong>{job.agentBadgeId || 'FX-AGT-101'}</strong>
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 leading-tight">
                              Ask customer for the <strong>4-digit verification code</strong> displayed on their FixMate screen to authorize work:
                            </p>

                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                maxLength={4}
                                value={pinInputs[job.id] || ''}
                                onChange={(e) => setPinInputs({ ...pinInputs, [job.id]: e.target.value })}
                                placeholder="4-digit PIN"
                                className="w-28 px-3 py-2 text-center font-mono font-black text-sm bg-white border border-slate-300 rounded-xl tracking-widest outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                              />
                              <button
                                onClick={() => handleVerifyCustomerPin(job.id)}
                                disabled={!pinInputs[job.id] || pinInputs[job.id].length < 4}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                              >
                                <CheckCheck className="w-3.5 h-3.5" />
                                <span>Verify & Start Work</span>
                              </button>
                            </div>

                            {pinErrors[job.id] && (
                              <div className="text-[11px] font-bold text-rose-600">
                                ⚠️ {pinErrors[job.id]}
                              </div>
                            )}

                            {pinSuccess[job.id] && (
                              <div className="text-[11px] font-bold text-emerald-700">
                                ✓ {pinSuccess[job.id]}
                              </div>
                            )}
                          </div>
                        )}

                        {job.status === 'IN_PROGRESS' && (
                          <>
                            <button
                              onClick={() => setQuotationBookingId(job.id)}
                              className="px-3 py-2 bg-white border border-amber-300 text-amber-800 rounded-xl text-xs font-bold hover:bg-amber-50 flex items-center gap-1.5"
                            >
                              <FilePlus className="w-3.5 h-3.5" />
                              <span>Submit Extra Parts Quotation</span>
                            </button>

                            <button
                              onClick={() => handleStatusUpdate(job.id, 'COMPLETED', 'Repairs completed and tested under operating conditions')}
                              className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black hover:bg-emerald-700 shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
                            >
                              <CheckCheck className="w-4 h-4" />
                              <span>Mark Work Completed</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: EARNINGS & COMMISSION */}
      {/* ==================================================================== */}
      {activeTab === 'EARNINGS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-6 bg-white rounded-3xl border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Bookings Volume</span>
              <div className="text-2xl font-black text-slate-900 font-mono">
                ₹{completedJobs.reduce((sum, b) => sum + b.finalCost, 0)}
              </div>
              <span className="text-[11px] text-slate-500">Across {completedJobs.length} completed customer jobs</span>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Platform Commission (12%)</span>
              <div className="text-2xl font-black text-rose-600 font-mono">
                ₹{Math.round(completedJobs.reduce((sum, b) => sum + b.finalCost, 0) * 0.12)}
              </div>
              <span className="text-[11px] text-slate-500">Includes insurance and customer guarantee</span>
            </div>

            <div className="p-6 bg-white rounded-3xl border border-emerald-200 bg-emerald-50/40 space-y-2">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Net Take-Home Earnings</span>
              <div className="text-3xl font-black text-emerald-600 font-mono">
                ₹{totalEarnings}
              </div>
              <span className="text-[11px] text-emerald-700">Directly settled to your bank account</span>
            </div>
          </div>

          {/* Completed Jobs History */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base">Completed Jobs History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-3 font-bold">Booking #</th>
                    <th className="p-3 font-bold">Customer</th>
                    <th className="p-3 font-bold">Service</th>
                    <th className="p-3 font-bold">Date</th>
                    <th className="p-3 font-bold text-right">Job Amount</th>
                    <th className="p-3 font-bold text-right">Net Payout</th>
                    <th className="p-3 font-bold text-center">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completedJobs.map((b) => (
                    <tr key={b.id}>
                      <td className="p-3 font-mono font-bold text-blue-900">#{b.bookingNumber}</td>
                      <td className="p-3 font-medium text-slate-900">{b.customerName}</td>
                      <td className="p-3 text-slate-600">{b.serviceTitle}</td>
                      <td className="p-3 text-slate-500">{b.completedAt ? new Date(b.completedAt).toLocaleDateString() : b.scheduledDate}</td>
                      <td className="p-3 text-right font-mono text-slate-700">₹{b.finalCost}</td>
                      <td className="p-3 text-right font-mono font-bold text-emerald-600">₹{b.finalCost - Math.round(b.finalCost * 0.12)}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => onOpenInvoice(b.id)}
                          className="px-2 py-1 text-[11px] text-blue-600 hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: AVAILABILITY & PROFILE SETTINGS */}
      {/* ==================================================================== */}
      {activeTab === 'AVAILABILITY' && providerProfile && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Working Hours & Availability Settings</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Service Area</label>
                <input
                  type="text"
                  readOnly
                  value={providerProfile.serviceArea}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Base Visit Fee (₹)</label>
                  <input
                    type="number"
                    readOnly
                    value={providerProfile.baseVisitingFee}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Hourly Rate (₹)</label>
                  <input
                    type="number"
                    readOnly
                    value={providerProfile.hourlyRate}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Working Days</label>
                <div className="flex flex-wrap gap-1.5">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <span key={d} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold">
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Verification Documents</label>
                <div className="space-y-2">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-900">Trade License Certificate</span>
                    <span className="font-bold text-emerald-700">VERIFIED</span>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-900">Government Identity (Aadhaar / Voter ID)</span>
                    <span className="font-bold text-emerald-700">VERIFIED</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-800 block">Warranty Terms Enforced:</span>
                <p>{providerProfile.warrantyTerms}</p>
              </div>
            </div>
          </div>

          {/* Work / Portfolio Photos Section */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Work & Project Portfolio Photographs</h3>
                <p className="text-xs text-slate-500">
                  Upload photos of your completed projects, repairs, and installations to showcase quality to potential customers.
                </p>
              </div>

              <input
                ref={portfolioInputRef}
                type="file"
                accept="image/*"
                onChange={handlePortfolioUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => portfolioInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                Upload Work Photo (Device/Camera)
              </button>
            </div>

            {providerProfile.portfolioImages && providerProfile.portfolioImages.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
                {providerProfile.portfolioImages.map((imgUrl, idx) => (
                  <div key={idx} className="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-100 shadow-2xs">
                    <img
                      src={imgUrl}
                      alt={`Project ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                      <span className="text-[11px] font-semibold text-white drop-shadow-xs">Project Photo #{idx + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                onClick={() => portfolioInputRef.current?.click()}
                className="p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-blue-50/50 hover:border-blue-300 transition-colors cursor-pointer group"
              >
                <Camera className="w-8 h-8 text-slate-400 group-hover:text-blue-600 mx-auto mb-2 transition-colors" />
                <p className="text-xs font-bold text-slate-700">No project photos uploaded yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Click here to upload your first completed work photo from your laptop or phone camera.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: CUSTOMER REVIEWS */}
      {/* ==================================================================== */}
      {activeTab === 'REVIEWS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Customer Feedback & Ratings</h2>
            <div className="flex items-center gap-1 text-sm font-black text-amber-500">
              <Star className="w-4 h-4 fill-amber-500" />
              <span>{providerProfile?.rating} / 5.0 Average</span>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
              No customer reviews written yet. Completed jobs with ratings will appear here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-6 bg-white rounded-3xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{rev.customerName}</span>
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed italic">"{rev.comment}"</p>
                  <span className="text-[10px] text-slate-400 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: CHARTS (Recharts) */}
      {/* ==================================================================== */}
      {activeTab === 'CHARTS' && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-xs">
            <h3 className="font-bold text-sm text-slate-800">Monthly Earnings (₹)</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.providerEarnings}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: any) => [`₹${value}`, 'Earnings']} />
                  <Bar dataKey="earnings" fill="#d97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-xs">
            <h3 className="font-bold text-sm text-slate-800">Jobs Completed Per Month</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.providerEarnings}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: any) => [`${value} jobs`, 'Completed']} />
                  <Line type="monotone" dataKey="jobs" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Quotation Submission Modal */}
      {quotationBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base">Submit Additional Parts/Labor Quotation</h3>
            <p className="text-xs text-slate-600">
              Customer must approve this quotation in their dashboard before these charges can be billed.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Extra Materials Cost (₹)</label>
                <input
                  type="number"
                  value={materialsCharge}
                  onChange={(e) => setMaterialsCharge(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Additional Labour (₹)</label>
                <input
                  type="number"
                  value={extraLabour}
                  onChange={(e) => setExtraLabour(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reason / Item Specification</label>
                <textarea
                  rows={2}
                  value={quotationDesc}
                  onChange={(e) => setQuotationDesc(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setQuotationBookingId(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitQuotation}
                className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700"
              >
                Send Quotation to Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
