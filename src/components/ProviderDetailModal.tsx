import React, { useEffect, useState } from 'react';
import { api } from '../services/api.ts';
import { Review, ServiceCategory, User, ProviderProfile } from '../types/index.ts';
import {
  Star,
  CheckCircle,
  MapPin,
  Clock,
  ShieldCheck,
  Heart,
  X,
  Award,
  Phone,
  Briefcase,
  Check,
} from 'lucide-react';

interface Props {
  providerId: string | null;
  onClose: () => void;
  onBook: (providerId: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (providerId: string) => void;
}

export const ProviderDetailModal: React.FC<Props> = ({
  providerId,
  onClose,
  onBook,
  isWishlisted,
  onToggleWishlist,
}) => {
  const [data, setData] = useState<{
    user: User;
    profile: ProviderProfile;
    category?: ServiceCategory;
    reviews: Review[];
    services: { id: string; name: string; description: string; basePrice: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (providerId) {
      setLoading(true);
      api
        .getProviderDetail(providerId)
        .then((res) => setData(res))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [providerId]);

  if (!providerId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
              Verified Professional Profile
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        {loading || !data ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            Loading technician profile...
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Profile Overview */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-gradient-to-r from-blue-50/60 via-slate-50 to-indigo-50/50 rounded-2xl border border-blue-100/60">
              <div className="flex items-center gap-4">
                <img
                  src={data.user.avatarUrl}
                  alt={data.user.fullName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-lg text-slate-900">{data.user.fullName}</h3>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3" /> VERIFIED
                    </span>
                    {data.profile.isAvailable === false ? (
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-bold rounded-full">
                        Offline
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Available
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-blue-700">{data.profile.profession}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{data.profile.serviceArea}</span>
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col items-end gap-2 w-full sm:w-auto justify-between sm:justify-start">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Visiting Fee</span>
                  <span className="text-xl font-black text-slate-900">₹{data.profile.baseVisitingFee}</span>
                </div>
                <button
                  onClick={() => onToggleWishlist(data.user.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                    isWishlisted
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-600' : ''}`} />
                  <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center justify-center gap-1 text-sm font-black text-slate-900">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>{data.profile.rating}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Rating ({data.profile.reviewCount})</div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-sm font-black text-slate-900">{data.profile.experienceYears} Years</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Experience</div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-sm font-black text-slate-900">{data.profile.completedJobs}+</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Completed Jobs</div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-sm font-black text-slate-900">₹{data.profile.hourlyRate}/h</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Labour Rate</div>
              </div>
            </div>

            {/* Bio & Experience */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                About The Professional
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {data.profile.bio}
              </p>
            </div>

            {/* Skills & Specializations */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                Core Skills & Specializations
              </h4>
              <div className="flex flex-wrap gap-2">
                {data.profile.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-blue-50 text-blue-700 rounded-xl text-xs font-semibold border border-blue-100"
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Working Hours & Warranty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>Available Working Hours</span>
                </div>
                <p className="text-xs text-slate-600">
                  {data.profile.workingHours.start} - {data.profile.workingHours.end}
                </p>
                <p className="text-[11px] text-slate-400">
                  {data.profile.workingHours.days.join(', ')}
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Workmanship Warranty</span>
                </div>
                <p className="text-xs text-slate-600">
                  {data.profile.warrantyTerms}
                </p>
              </div>
            </div>

            {/* Portfolio Photos */}
            {data.profile.portfolioImages.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  Recent Work & Projects
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {data.profile.portfolioImages.map((img, i) => (
                    <div key={i} className="aspect-video rounded-xl overflow-hidden border border-slate-200">
                      <img src={img} alt="Work project" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Reviews */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  Customer Reviews ({data.reviews.length})
                </h4>
                <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{data.profile.rating} average</span>
                </div>
              </div>

              {data.reviews.length === 0 ? (
                <div className="text-xs text-slate-400 p-4 text-center bg-slate-50 rounded-xl">
                  No written reviews yet. Be the first to book and rate!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.reviews.map((rev) => (
                    <div key={rev.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900">{rev.customerName}</span>
                        <div className="flex items-center text-amber-400">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                      <span className="text-[10px] text-slate-400 block">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition"
          >
            Close
          </button>
          {data?.profile.isAvailable === false ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-600 hidden sm:inline">
                Currently Offline
              </span>
              <button
                disabled
                className="px-6 py-2.5 bg-slate-200 text-slate-500 font-extrabold text-xs sm:text-sm rounded-xl cursor-not-allowed border border-slate-300"
              >
                Partner Offline (Unavailable)
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                if (data) {
                  onClose();
                  onBook(data.user.id);
                }
              }}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md shadow-blue-500/20 active:scale-95"
            >
              Book This Specialist
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
