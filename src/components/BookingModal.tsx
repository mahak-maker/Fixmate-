import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import { BookingImage, ServiceCategory, User, ProviderProfile } from '../types/index.ts';
import {
  Calendar,
  Clock,
  MapPin,
  Image as ImageIcon,
  Trash2,
  X,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Camera,
  Upload,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  provider: { user: User; profile: ProviderProfile; category?: ServiceCategory } | null;
  categories: ServiceCategory[];
  onBookingSuccess: () => void;
}

export const BookingModal: React.FC<Props> = ({
  isOpen,
  onClose,
  provider,
  categories,
  onBookingSuccess,
}) => {
  const { user, customerProfile } = useAuth();
  const [problemDescription, setProblemDescription] = useState('');
  const [problemImages, setProblemImages] = useState<BookingImage[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [serviceAddress, setServiceAddress] = useState(customerProfile?.defaultAddress || 'Flat 402, Sunshine Heights, Bandra West');
  const [city, setCity] = useState(customerProfile?.city || 'Mumbai');
  const [scheduledDate, setScheduledDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState('10:00 AM - 12:00 PM');
  const [isEmergency, setIsEmergency] = useState(false);
  const [estimatedHours, setEstimatedHours] = useState(1.5);
  const [materialsCost, setMaterialsCost] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [priceBreakdown, setPriceBreakdown] = useState<{
    baseCharge: number;
    labourCharge: number;
    materialsCharge: number;
    emergencyCharge: number;
    platformFee: number;
    taxAmount: number;
    total: number;
  } | null>(null);

  useEffect(() => {
    if (provider && isOpen) {
      fetchEstimate();
    }
  }, [provider, isOpen, estimatedHours, materialsCost, isEmergency, scheduledDate]);

  if (!isOpen || !provider) return null;

  const fetchEstimate = async () => {
    try {
      const data = await api.estimateCost({
        providerId: provider.user.id,
        estimatedHours,
        materialsCost,
        isEmergency,
        date: scheduledDate,
      });
      setPriceBreakdown(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeviceFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (file.size > 8 * 1024 * 1024) {
        setError('Photo size should be less than 8MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProblemImages((prev) => [
          ...prev,
          {
            id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            url: reader.result as string,
            caption: file.name || 'Problem photo uploaded from device',
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    if (e.target) {
      e.target.value = '';
    }
  };

  const handleAddImage = () => {
    if (!imageUrlInput.trim()) return;
    setProblemImages([
      ...problemImages,
      {
        id: `img-${Date.now()}`,
        url: imageUrlInput.trim(),
        caption: 'Customer uploaded problem photo',
      },
    ]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (id: string) => {
    setProblemImages(problemImages.filter((img) => img.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemDescription.trim()) {
      setError('Please provide a problem description.');
      return;
    }

    if (provider.profile.isAvailable === false) {
      setError(`Service partner ${provider.user.fullName} is currently offline and not accepting new bookings. Please select an active provider.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.createBooking({
        providerId: provider.user.id,
        categoryId: provider.profile.categoryId,
        serviceTitle: `${provider.profile.profession} Visit`,
        problemDescription,
        problemImages,
        serviceAddress,
        city,
        scheduledDate,
        scheduledTimeSlot,
        isEmergency,
        estimatedHours,
        materialsCost,
      });

      onBookingSuccess();
      onClose();
    } catch (err: unknown) {
      setError((err as Error).message || 'Booking submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <img
              src={provider.user.avatarUrl}
              alt={provider.user.fullName}
              className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
            />
            <div>
              <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
                Book {provider.user.fullName}
              </h2>
              <p className="text-xs text-blue-600 font-semibold">{provider.profile.profession}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {provider.profile.isAvailable === false && (
            <div className="p-4 bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-2xl text-xs space-y-1.5 animate-in fade-in">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-950">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>Service Partner Currently Offline</span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                <strong>{provider.user.fullName}</strong> is currently taking a break or has toggled their status to offline. New bookings cannot be submitted for this partner right now. Please choose an active partner or try again later.
              </p>
            </div>
          )}

          {/* 1. Problem Description */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-800">
              1. Explain Your Home Problem <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="Describe the issue clearly (e.g., Water dripping from the kitchen sink angle valve, main switchboard tripping, AC not cooling, loose cabinet hinges)..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-hidden transition"
            />
          </div>

          {/* 2. Problem Photos Upload */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-blue-600" />
                <span>2. Upload Problem Photographs</span>
              </label>
              <span className="text-[11px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                Laptop Files / Mobile Camera
              </span>
            </div>

            {/* Native device file picker (hidden input) */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              capture="environment"
              onChange={handleDeviceFileUpload}
              className="hidden"
            />

            {/* Device Upload Banner Button */}
            <div className="p-3.5 border-2 border-dashed border-blue-200 bg-blue-50/50 hover:bg-blue-50/80 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Upload Photos from Device</h4>
                  <p className="text-[11px] text-slate-500">
                    Open laptop disk files or capture live photos with your mobile phone camera
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 shrink-0 active:scale-[0.99]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Choose Photos</span>
              </button>
            </div>

            {/* Alternative: Image URL Paste */}
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste an image web link here..."
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-hidden"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition"
              >
                Add URL
              </button>
            </div>

            {/* Quick Sample Photos Buttons for Testing Convenience */}
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="text-slate-400">Quick Samples:</span>
              <button
                type="button"
                onClick={() => {
                  setProblemImages([
                    ...problemImages,
                    {
                      id: `img-${Date.now()}`,
                      url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80',
                      caption: 'Pipe leak sample',
                    },
                  ]);
                }}
                className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition"
              >
                + Pipe Leak Photo
              </button>
              <button
                type="button"
                onClick={() => {
                  setProblemImages([
                    ...problemImages,
                    {
                      id: `img-${Date.now()}`,
                      url: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?auto=format&fit=crop&w=400&q=80',
                      caption: 'Electrical breaker box sample',
                    },
                  ]);
                }}
                className="px-2 py-0.5 rounded bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100 transition"
              >
                + Breaker Box Photo
              </button>
            </div>

            {/* Uploaded Photos Preview List */}
            {problemImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {problemImages.map((img) => (
                  <div key={img.id} className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100">
                    <img src={img.url} alt="Problem preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      className="absolute top-1.5 right-1.5 p-1 bg-rose-600 text-white rounded-lg opacity-90 hover:opacity-100 transition shadow-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Address & Locality */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>3. Home Address</span>
              </label>
              <input
                type="text"
                required
                value={serviceAddress}
                onChange={(e) => setServiceAddress(e.target.value)}
                placeholder="House / Flat No, Building name, Street"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800">City / Locality</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* 4. Date & Time Scheduling */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>4. Preferred Date</span>
              </label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>Preferred Time Slot</span>
              </label>
              <select
                value={scheduledTimeSlot}
                onChange={(e) => setScheduledTimeSlot(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold"
              >
                <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM (Morning)</option>
                <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM (Midday)</option>
                <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM (Afternoon)</option>
                <option value="05:00 PM - 07:00 PM">05:00 PM - 07:00 PM (Evening)</option>
              </select>
            </div>
          </div>

          {/* Emergency express toggle */}
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-2xl flex items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-amber-900 block">Emergency 24x7 Express Service (+35%)</span>
              <span className="text-[11px] text-amber-700">Immediate technician routing within 45-60 minutes</span>
            </div>
            <input
              type="checkbox"
              checked={isEmergency}
              onChange={(e) => setIsEmergency(e.target.checked)}
              className="w-5 h-5 accent-amber-600 rounded"
            />
          </div>

          {/* Itemized Price Breakdown (Strategy Pattern Result) */}
          {priceBreakdown && (
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <span>Strategy Price Estimation</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Upfront Rate Guaranteed
                </span>
              </div>
              <div className="flex justify-between">
                <span>Base Inspection & Visiting Fee:</span>
                <span className="font-mono font-semibold">₹{priceBreakdown.baseCharge}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Labour ({estimatedHours} hrs @ ₹{provider.profile.hourlyRate}/hr):</span>
                <span className="font-mono font-semibold">₹{priceBreakdown.labourCharge}</span>
              </div>
              {priceBreakdown.emergencyCharge > 0 && (
                <div className="flex justify-between text-amber-400 font-medium">
                  <span>Emergency Surcharge:</span>
                  <span className="font-mono font-semibold">+₹{priceBreakdown.emergencyCharge}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>Platform Fee (12%):</span>
                <span className="font-mono">₹{priceBreakdown.platformFee}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>GST (5%):</span>
                <span className="font-mono">₹{priceBreakdown.taxAmount}</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-sm font-bold">
                <span className="text-white">Estimated Total:</span>
                <span className="text-lg font-black text-emerald-400 font-mono">₹{priceBreakdown.total}</span>
              </div>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || provider.profile.isAvailable === false}
              className={`w-full py-3.5 font-extrabold text-sm rounded-2xl transition flex items-center justify-center gap-2 ${
                provider.profile.isAvailable === false
                  ? 'bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 active:scale-[0.99]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {provider.profile.isAvailable === false
                  ? 'Partner Offline (Cannot Book)'
                  : loading
                  ? 'Submitting Request...'
                  : 'Confirm & Request Provider Visit'}
              </span>
            </button>
            <p className="text-center text-[11px] text-slate-400 mt-2">
              Payment is made safely after booking acceptance or service completion. Free cancellation up to 4 hours prior.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
