import React, { useEffect, useState } from 'react';
import { Heart, Star, X, Calendar, ArrowRight, ShieldCheck, User } from 'lucide-react';
import { api } from '../services/api.ts';
import { ProviderProfile, ServiceCategory, User as UserType } from '../types/index.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  onToggleWishlist: (providerId: string) => void;
  onViewProvider: (providerId: string) => void;
  onOpenBooking: (providerId: string, categoryId?: string) => void;
}

export const WishlistModal: React.FC<Props> = ({
  isOpen,
  onClose,
  wishlistIds,
  onToggleWishlist,
  onViewProvider,
  onOpenBooking,
}) => {
  const [wishlistProviders, setWishlistProviders] = useState<
    { user: UserType; profile: ProviderProfile; category?: ServiceCategory }[]
  >([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadWishlist();
    }
  }, [isOpen, wishlistIds]);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const data = await api.getWishlist();
      setWishlistProviders(data);
    } catch (err) {
      console.warn('Could not load wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-rose-600" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg text-slate-900">
                Saved Favourites ({wishlistIds.length})
              </h2>
              <p className="text-xs text-slate-500">
                Your bookmarked professional technicians for quick doorstep booking.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              Loading your saved favourites...
            </div>
          ) : wishlistProviders.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center mx-auto">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">No favourites saved yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click the heart icon on any technician card or profile to save them here for instant doorstep access.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
              >
                Browse Technicians
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {wishlistProviders.map(({ user: provUser, profile: provProfile, category }) => (
                <div
                  key={provUser.id}
                  className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={provUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                      alt={provUser.fullName}
                      className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-100"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-base">{provUser.fullName}</h4>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-blue-600">{provProfile.profession}</div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1 font-semibold text-slate-700">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {provProfile.rating} ({provProfile.reviewCount})
                        </span>
                        <span>•</span>
                        <span>{provProfile.experienceYears}+ years exp</span>
                        <span>•</span>
                        <span className="font-bold text-slate-900">₹{provProfile.baseVisitingFee} visit</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <button
                      onClick={() => onToggleWishlist(provUser.id)}
                      title="Remove from favourites"
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition"
                    >
                      <Heart className="w-5 h-5 fill-rose-600" />
                    </button>
                    <button
                      onClick={() => {
                        onClose();
                        onViewProvider(provUser.id);
                      }}
                      className="px-3 py-2 text-xs font-bold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
                    >
                      View Profile
                    </button>
                    {provProfile.isAvailable === false ? (
                      <button
                        disabled
                        className="px-3.5 py-2 text-xs font-bold text-slate-400 bg-slate-100 border border-slate-200 rounded-xl cursor-not-allowed"
                        title="This partner is currently offline"
                      >
                        Offline
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          onClose();
                          onOpenBooking(provUser.id, category?.id);
                        }}
                        className="px-4 py-2 text-xs font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition shadow-sm shadow-blue-500/20 active:scale-95"
                      >
                        Book Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
