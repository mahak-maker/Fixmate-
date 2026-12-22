import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import {
  Booking,
  ProviderProfile,
  ProviderSearchParams,
  ServiceCategory,
  User,
  WarrantyRecord,
} from '../types/index.ts';
import { CategoryIcon } from '../components/CategoryIcons.tsx';
import {
  Search,
  SlidersHorizontal,
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  AlertCircle,
  FileText,
  Star,
  ShieldCheck,
  Heart,
  ChevronRight,
  TrendingUp,
  CreditCard,
  DollarSign,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

interface Props {
  categories: ServiceCategory[];
  wishlistIds: string[];
  onToggleWishlist: (providerId: string) => void;
  onOpenBooking: (providerId: string, categoryId?: string) => void;
  onViewProvider: (providerId: string) => void;
  onOpenPayment: (booking: Booking) => void;
  onOpenInvoice: (bookingId: string) => void;
  onOpenComplaint: (booking: Booking) => void;
  onOpenReview: (booking: Booking) => void;
  initialCategory?: string;
  initialQuery?: string;
}

export const CustomerDashboard: React.FC<Props> = ({
  categories,
  wishlistIds,
  onToggleWishlist,
  onOpenBooking,
  onViewProvider,
  onOpenPayment,
  onOpenInvoice,
  onOpenComplaint,
  onOpenReview,
  initialCategory,
  initialQuery,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SEARCH' | 'BOOKINGS' | 'WISHLIST' | 'WARRANTY' | 'ANALYTICS'>('SEARCH');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || '');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minRating, setMinRating] = useState<string>('');
  const [minExperience, setMinExperience] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'price_asc' | 'price_desc' | 'experience' | 'completed_jobs'>('rating');

  // Data states
  const [providers, setProviders] = useState<{ user: User; profile: ProviderProfile; category?: ServiceCategory }[]>([]);
  const [wishlistProviders, setWishlistProviders] = useState<{ user: User; profile: ProviderProfile; category?: ServiceCategory }[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [warranties, setWarranties] = useState<WarrantyRecord[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [claimWarrantyId, setClaimWarrantyId] = useState<string | null>(null);
  const [claimDescription, setClaimDescription] = useState('');

  useEffect(() => {
    fetchProviders();
    fetchBookings();
    fetchWarranties();
    fetchAnalytics();
    fetchWishlist();
  }, [selectedCategory, minPrice, maxPrice, minRating, minExperience, location, availableOnly, sortBy, wishlistIds]);

  const fetchWishlist = async () => {
    try {
      const data = await api.getWishlist();
      setWishlistProviders(data);
    } catch (err) {
      console.warn('Could not fetch wishlist in customer dashboard:', err);
    }
  };

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const data = await api.getProviders({
        query: searchQuery,
        categoryId: selectedCategory || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        minRating: minRating ? Number(minRating) : undefined,
        minExperience: minExperience ? Number(minExperience) : undefined,
        location: location || undefined,
        availableOnly,
        sortBy,
      });
      setProviders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const data = await api.getBookings();
      setBookings(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWarranties = async () => {
    try {
      const data = await api.getWarranties();
      setWarranties(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const data = await api.getAnalytics();
      setAnalyticsData(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuotationResponse = async (bookingId: string, approve: boolean) => {
    try {
      await api.respondQuotation(bookingId, approve);
      fetchBookings();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancellingBookingId || !cancelReason.trim()) return;
    try {
      await api.cancelBooking(cancellingBookingId, cancelReason.trim());
      setCancellingBookingId(null);
      setCancelReason('');
      fetchBookings();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleFileWarrantyClaim = async (warrantyId: string) => {
    if (!claimDescription.trim()) return;
    try {
      await api.fileWarrantyClaim(warrantyId, claimDescription);
      alert('Warranty claim submitted! A free revisit has been scheduled.');
      setClaimWarrantyId(null);
      setClaimDescription('');
      fetchWarranties();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  // Stats
  const totalSpent = bookings.filter((b) => b.paymentStatus === 'SUCCESS').reduce((sum, b) => sum + b.finalCost, 0);
  const activeBookings = bookings.filter((b) => ['REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS'].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED');
  const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner & Customer Welcome */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Customer Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.fullName || 'Customer'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Manage your home service requests, compare local technicians, approve quotations, and track active warranties.
          </p>
        </div>

        {/* Quick summary chips */}
        <div className="grid grid-cols-3 gap-3 bg-white/10 p-3 sm:p-4 rounded-2xl backdrop-blur-md border border-white/10 text-center w-full md:w-auto">
          <div>
            <div className="text-xl sm:text-2xl font-black text-white">{activeBookings.length}</div>
            <div className="text-[10px] text-blue-200 uppercase font-semibold">Active</div>
          </div>
          <div className="border-x border-white/10 px-3">
            <div className="text-xl sm:text-2xl font-black text-emerald-400">{completedBookings.length}</div>
            <div className="text-[10px] text-blue-200 uppercase font-semibold">Completed</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-amber-300 font-mono">₹{totalSpent}</div>
            <div className="text-[10px] text-blue-200 uppercase font-semibold">Spent</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 text-xs sm:text-sm font-bold text-slate-600">
        {[
          { id: 'SEARCH', label: 'Find Providers & Book', icon: Search, badge: providers.length },
          { id: 'BOOKINGS', label: 'My Bookings & Tracking', icon: Clock, badge: activeBookings.length },
          { id: 'WISHLIST', label: 'Favourites / Wishlist', icon: Heart, badge: wishlistIds.length },
          { id: 'WARRANTY', label: 'Service Warranties', icon: ShieldCheck, badge: warranties.length },
          { id: 'ANALYTICS', label: 'Spending & Activity Charts', icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-4 border-b-2 transition whitespace-nowrap ${
                isActive
                  ? 'border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-xl'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: SEARCH & PROVIDER DISCOVERY */}
      {/* ==================================================================== */}
      {activeTab === 'SEARCH' && (
        <div className="space-y-6">
          {/* Filter Bar Controls */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Keyword query */}
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchProviders()}
                  placeholder="Search provider name, profession, skill (e.g. Electrician, leak, AC)..."
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Category dropdown */}
              <div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold"
                >
                  <option value="">All Categories (16)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By dropdown */}
              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold"
                >
                  <option value="rating">Highest Rated First</option>
                  <option value="price_asc">Lowest Price First (Visiting Fee)</option>
                  <option value="price_desc">Highest Price First (Visiting Fee)</option>
                  <option value="experience">Most Experienced First</option>
                  <option value="completed_jobs">Most Completed Jobs</option>
                </select>
              </div>
            </div>

            {/* Detailed Filter Expanders */}
            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs items-center">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Min Price (₹)</label>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min fee"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Max Price (₹)</label>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max fee"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Min Rating (Stars)</label>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5★ and above</option>
                  <option value="4.0">4.0★ and above</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Min Experience</label>
                <select
                  value={minExperience}
                  onChange={(e) => setMinExperience(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="">Any Experience</option>
                  <option value="5">5+ Years</option>
                  <option value="8">8+ Years</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Service Area / City</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Mumbai, Suburbs"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-4">
                <input
                  type="checkbox"
                  id="availOnly"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <label htmlFor="availOnly" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Available Today
                </label>
              </div>
            </div>
          </div>

          {/* Provider Cards Listing */}
          {loading ? (
            <div className="text-center py-16 text-slate-400">Loading service providers from database...</div>
          ) : providers.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No matching providers found</h3>
              <p className="text-xs text-slate-500">Try adjusting your filters or search terms.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                  setMinPrice('');
                  setMaxPrice('');
                  setMinRating('');
                  setMinExperience('');
                  setLocation('');
                  setAvailableOnly(false);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {providers.map(({ user: provUser, profile: provProfile, category }) => {
                const isWishlisted = wishlistIds.includes(provUser.id);
                return (
                  <div
                    key={provUser.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition duration-200 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="p-6 space-y-4">
                      {/* Top identity */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={provUser.avatarUrl}
                            alt={provUser.fullName}
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100 shadow-xs"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="font-extrabold text-base text-slate-900">{provUser.fullName}</h3>
                              <CheckCircle className="w-4 h-4 text-blue-600 fill-blue-50" />
                              {provProfile.isAvailable === false ? (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-100 text-rose-700">
                                  Offline
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-700 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-blue-700">{provProfile.profession}</p>
                            <span className="text-[11px] text-slate-400">{provProfile.serviceArea}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => onToggleWishlist(provUser.id)}
                          title="Save to wishlist"
                          className={`p-2 rounded-xl border transition ${
                            isWishlisted
                              ? 'bg-rose-50 border-rose-200 text-rose-600'
                              : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
                        </button>
                      </div>

                      {/* Performance metrics */}
                      <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-2xl text-center border border-slate-100">
                        <div>
                          <div className="flex items-center justify-center gap-1 text-xs font-black text-slate-900">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{provProfile.rating}</span>
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium">({provProfile.reviewCount})</div>
                        </div>
                        <div className="border-x border-slate-200/80">
                          <div className="text-xs font-black text-slate-900">{provProfile.experienceYears} Yrs</div>
                          <div className="text-[10px] text-slate-500 font-medium">Experience</div>
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-900">{provProfile.completedJobs}+</div>
                          <div className="text-[10px] text-slate-500 font-medium">Jobs Done</div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{provProfile.bio}</p>

                      <div className="flex flex-wrap gap-1">
                        {provProfile.skills.slice(0, 3).map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-semibold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-medium block">Visiting Fee</span>
                        <span className="text-base font-extrabold text-slate-900">₹{provProfile.baseVisitingFee}</span>
                        <span className="text-[10px] text-slate-500 font-normal"> (₹{provProfile.hourlyRate}/h)</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onViewProvider(provUser.id)}
                          className="px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition"
                        >
                          Profile
                        </button>
                        {provProfile.isAvailable === false ? (
                          <button
                            disabled
                            className="px-3.5 py-2 text-xs font-bold text-slate-400 bg-slate-100 border border-slate-200 rounded-xl cursor-not-allowed"
                            title="This partner is currently offline and not taking bookings"
                          >
                            Offline
                          </button>
                        ) : (
                          <button
                            onClick={() => onOpenBooking(provUser.id, category?.id)}
                            className="px-4 py-2 text-xs font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition shadow-sm shadow-blue-500/20 active:scale-95"
                          >
                            Book Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: MY BOOKINGS & LIVE TRACKING */}
      {/* ==================================================================== */}
      {activeTab === 'BOOKINGS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Your Service Bookings ({bookings.length})</h2>
            <button onClick={fetchBookings} className="text-xs font-semibold text-blue-600 hover:underline">
              Refresh Bookings
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <Clock className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No bookings yet</h3>
              <p className="text-xs text-slate-500">Book your first service professional in 60 seconds.</p>
              <button
                onClick={() => setActiveTab('SEARCH')}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
              >
                Browse Service Providers
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {bookings.map((booking) => {
                const isCompleted = booking.status === 'COMPLETED';
                const isCancelled = booking.status === 'CANCELLED';
                const isRejected = booking.status === 'REJECTED';

                // Live status step index
                const steps = ['REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED'];
                const currentStepIndex = steps.indexOf(booking.status);

                return (
                  <div
                    key={booking.id}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-6 overflow-hidden"
                  >
                    {/* Booking Top Info */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-black text-blue-900">#{booking.bookingNumber}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            isCompleted ? 'bg-emerald-100 text-emerald-800' :
                            isCancelled ? 'bg-slate-100 text-slate-600' :
                            isRejected ? 'bg-rose-100 text-rose-800' :
                            'bg-blue-100 text-blue-800 animate-pulse'
                          }`}>
                            {booking.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-base mt-1">{booking.serviceTitle}</h3>
                        <p className="text-xs text-slate-500">Assigned Partner: <strong>{booking.providerName}</strong> ({booking.providerProfession})</p>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Estimated / Final</span>
                        <span className="text-xl font-black text-slate-900 font-mono">₹{booking.finalCost}</span>
                        <div className="text-[11px] text-slate-500 font-medium">
                          Payment: <strong className={booking.paymentStatus === 'SUCCESS' ? 'text-emerald-600' : 'text-amber-600'}>
                            {booking.paymentStatus}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Live Lifecycle State Stepper (State Pattern Visualization) */}
                    {!isCancelled && !isRejected && (
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                          <span>Live Service Progress</span>
                          <span className="text-blue-600 font-semibold">{booking.status.replace(/_/g, ' ')}</span>
                        </div>
                        <div className="grid grid-cols-6 gap-1 sm:gap-2">
                          {steps.map((st, i) => {
                            const isPast = currentStepIndex >= i;
                            const isCurrent = currentStepIndex === i;
                            return (
                              <div key={st} className="space-y-1.5 text-center">
                                <div
                                  className={`h-2 rounded-full transition ${
                                    isCurrent ? 'bg-blue-600 ring-2 ring-blue-400' :
                                    isPast ? 'bg-blue-500' : 'bg-slate-200'
                                  }`}
                                />
                                <span className={`text-[9px] block font-bold leading-tight ${
                                  isCurrent ? 'text-blue-600 font-black' : isPast ? 'text-slate-700' : 'text-slate-400'
                                }`}>
                                  {st.replace(/_/g, ' ')}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* On-Site Doorstep Verification Card (Safety Check before opening door) */}
                    {booking.status === 'ARRIVED' && (
                      <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border-2 border-amber-400 rounded-3xl space-y-3 shadow-sm animate-in fade-in">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
                              <ShieldCheck className="w-7 h-7" />
                            </div>
                            <div>
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black uppercase tracking-wider">
                                <span>Technician Has Arrived at Doorstep</span>
                              </div>
                              <h4 className="text-base font-black text-slate-900 mt-0.5">
                                Verify Your FixMate Agent Before Opening Door
                              </h4>
                              <p className="text-xs text-slate-600">
                                Assigned Agent: <strong>{booking.providerName}</strong> • Badge ID: <strong className="font-mono text-blue-700 font-black">{booking.agentBadgeId || 'FX-AGT-904'}</strong>
                              </p>
                            </div>
                          </div>

                          {/* 4-digit PIN */}
                          <div className="bg-white p-3 rounded-2xl border border-amber-300 text-center shadow-xs shrink-0 w-full sm:w-auto">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Your 4-Digit Security PIN</span>
                            <div className="text-2xl font-black font-mono tracking-widest text-amber-600 px-4 py-1 bg-amber-50 rounded-xl mt-1 border border-amber-200">
                              {booking.verificationCode || '5821'}
                            </div>
                          </div>
                        </div>

                        <div className="p-3 bg-white/80 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                          <span className="text-base">🔒</span>
                          <p className="leading-relaxed">
                            <strong>Safety Protocol:</strong> Check that the technician matches the profile and wears the FixMate ID badge <strong>{booking.agentBadgeId || 'FX-AGT-904'}</strong>. Only share the 4-digit code once verified. The technician will enter this PIN on their device to commence the job.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Booking Problem Description & Images */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Problem Reported</span>
                        <p className="text-slate-600 bg-slate-50 p-3 rounded-xl leading-relaxed border border-slate-100">
                          {booking.problemDescription}
                        </p>

                        <div className="flex items-center gap-4 text-slate-500 pt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-blue-600" />
                            {booking.scheduledDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            {booking.scheduledTimeSlot}
                          </span>
                        </div>
                      </div>

                      {/* Problem Photos preview */}
                      <div>
                        <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block mb-2">
                          Attached Problem Photographs ({booking.problemImages?.length || 0})
                        </span>
                        {booking.problemImages && booking.problemImages.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {booking.problemImages.map((img) => (
                              <a
                                key={img.id}
                                href={img.url}
                                target="_blank"
                                rel="noreferrer"
                                className="w-20 h-16 rounded-xl overflow-hidden border border-slate-200 block aspect-video hover:opacity-80"
                              >
                                <img src={img.url} alt="Problem photo" className="w-full h-full object-cover" />
                              </a>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">No photos attached</span>
                        )}
                      </div>
                    </div>

                    {/* QUOTATION APPROVAL UI (if provider submitted additional quotation) */}
                    {booking.quotation && booking.quotation.status === 'PENDING' && (
                      <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 text-amber-600" />
                            Technician Submitted Additional Quotation for Parts / Labour
                          </span>
                          <span className="font-mono text-sm font-black text-amber-900">
                            +₹{booking.quotation.extraLabourCharge + booking.quotation.materialCharge}
                          </span>
                        </div>
                        <p className="text-xs text-amber-800 leading-relaxed">
                          <strong>Justification:</strong> {booking.quotation.description} (Materials: ₹{booking.quotation.materialCharge}, Extra Labour: ₹{booking.quotation.extraLabourCharge})
                        </p>
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            onClick={() => handleQuotationResponse(booking.id, false)}
                            className="px-3 py-1.5 text-xs font-bold text-rose-700 bg-white border border-rose-300 rounded-xl hover:bg-rose-50"
                          >
                            Decline Quotation
                          </button>
                          <button
                            onClick={() => handleQuotationResponse(booking.id, true)}
                            className="px-4 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs"
                          >
                            Approve & Add to Invoice
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Booking Actions Row */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        {/* Cancellation Button */}
                        {!isCompleted && !isCancelled && !isRejected && (
                          <button
                            onClick={() => setCancellingBookingId(booking.id)}
                            className="px-3 py-1.5 text-rose-600 border border-rose-200 hover:bg-rose-50 rounded-xl font-bold transition"
                          >
                            Cancel Booking
                          </button>
                        )}

                        {/* Pay Now Button */}
                        {booking.paymentStatus === 'PENDING' && (
                          <button
                            onClick={() => onOpenPayment(booking)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl transition shadow-md shadow-emerald-500/20"
                          >
                            Pay Service Charges (₹{booking.finalCost})
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* View Invoice */}
                        <button
                          onClick={() => onOpenInvoice(booking.id)}
                          className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-bold flex items-center gap-1.5 transition"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Digital Invoice</span>
                        </button>

                        {/* Leave Review (Only completed, not reviewed yet) */}
                        {isCompleted && !booking.hasReview && (
                          <button
                            onClick={() => onOpenReview(booking)}
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center gap-1.5 transition shadow-xs"
                          >
                            <Star className="w-3.5 h-3.5 fill-white" />
                            <span>Rate & Review</span>
                          </button>
                        )}

                        {/* Raise Complaint / Dispute */}
                        <button
                          onClick={() => onOpenComplaint(booking)}
                          className="px-3 py-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl font-medium transition"
                        >
                          Raise Complaint
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: WISHLIST / FAVOURITES */}
      {/* ==================================================================== */}
      {activeTab === 'WISHLIST' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Your Saved Technicians ({wishlistIds.length})</h2>
            <p className="text-xs text-slate-500">Persisted in database across your logins</p>
          </div>

          {wishlistIds.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <Heart className="w-10 h-10 text-rose-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">Your wishlist is empty</h3>
              <p className="text-xs text-slate-500">Click the heart icon on any provider profile to bookmark them for fast future bookings.</p>
              <button
                onClick={() => setActiveTab('SEARCH')}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
              >
                Browse All Providers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistProviders.map(({ user: provUser, profile: provProfile, category }) => (
                  <div
                    key={provUser.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <img src={provUser.avatarUrl} alt={provUser.fullName} className="w-12 h-12 rounded-2xl object-cover" />
                        <div>
                          <h4 className="font-bold text-slate-900 text-base">{provUser.fullName}</h4>
                          <span className="text-xs font-semibold text-blue-600">{provProfile.profession}</span>
                          <div className="flex items-center gap-1 text-[11px] text-slate-400">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                            <span>{provProfile.rating} ({provProfile.reviewCount})</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onToggleWishlist(provUser.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl"
                      >
                        <Heart className="w-4 h-4 fill-rose-600" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Visiting Fee</span>
                        <span className="font-extrabold text-slate-900">₹{provProfile.baseVisitingFee}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => onViewProvider(provUser.id)}
                          className="px-3 py-1.5 border border-slate-200 rounded-xl font-bold hover:bg-slate-50"
                        >
                          Profile
                        </button>
                        {provProfile.isAvailable === false ? (
                          <button
                            disabled
                            className="px-3 py-1.5 bg-slate-100 text-slate-400 border border-slate-200 rounded-xl font-bold cursor-not-allowed"
                            title="This partner is currently offline"
                          >
                            Offline
                          </button>
                        ) : (
                          <button
                            onClick={() => onOpenBooking(provUser.id, category?.id)}
                            className="px-4 py-1.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700"
                          >
                            Book Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: SERVICE WARRANTIES & CLAIMS */}
      {/* ==================================================================== */}
      {activeTab === 'WARRANTY' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">FixMate Service Warranties</h2>
              <p className="text-xs text-slate-500">Automated 7 to 60-day workmanship protection on all completed work</p>
            </div>
          </div>

          {warranties.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No active warranties</h3>
              <p className="text-xs text-slate-500">Warranties are automatically generated when a technician completes a booking.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {warranties.map((war) => {
                const isExpired = war.status === 'EXPIRED';
                return (
                  <div key={war.id} className="p-6 bg-white rounded-3xl border border-slate-200 space-y-4 shadow-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                          Booking #{war.bookingNumber}
                        </span>
                        <h4 className="font-extrabold text-base text-slate-900 mt-0.5">{war.serviceTitle}</h4>
                        <span className="text-xs text-blue-600 font-semibold">{war.categoryName}</span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        war.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' :
                        war.status === 'CLAIMED' ? 'bg-amber-100 text-amber-800' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {war.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Warranty Days</span>
                        <span className="font-bold text-slate-900">{war.warrantyDays} Days</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Start Date</span>
                        <span className="font-medium text-slate-800">{war.startDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Valid Until</span>
                        <span className="font-bold text-emerald-600">{war.expiryDate}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">Covers repeat faults & parts fitment</span>
                      {war.status === 'ACTIVE' && (
                        <button
                          onClick={() => setClaimWarrantyId(war.id)}
                          className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-100 transition"
                        >
                          Request Free Revisit
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Warranty Claim Input Modal / Prompt */}
          {claimWarrantyId && (
            <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-amber-900">Explain the recurrent issue for warranty revisit:</h4>
              <textarea
                rows={2}
                value={claimDescription}
                onChange={(e) => setClaimDescription(e.target.value)}
                placeholder="e.g. Pipe is still dripping slightly under high pressure..."
                className="w-full p-2.5 bg-white border border-amber-300 rounded-xl text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setClaimWarrantyId(null)}
                  className="px-3 py-1 text-xs text-slate-600 hover:underline"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleFileWarrantyClaim(claimWarrantyId)}
                  className="px-4 py-1.5 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700"
                >
                  Submit Revisit Claim
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: SPENDING & ACTIVITY CHARTS (Recharts) */}
      {/* ==================================================================== */}
      {activeTab === 'ANALYTICS' && analyticsData && (
        <div className="space-y-8">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">Your Spending & Service History Analytics</h2>
            <p className="text-xs text-slate-500">Data fetched directly from persistent database records</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Spending Chart */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-800">Monthly Spending (₹)</h3>
                <span className="text-xs text-emerald-600 font-bold">Total: ₹{totalSpent}</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.customerMonthlySpending}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(value: any) => [`₹${value}`, 'Spending']} />
                    <Bar dataKey="spent" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Most Frequently Booked Categories */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-xs">
              <h3 className="font-bold text-sm text-slate-800">Most Frequently Booked Categories</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.categoryPopularity} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={110} />
                    <Tooltip formatter={(value: any) => [`${value} bookings`, 'Volume']} />
                    <Bar dataKey="count" fill="#4f46e5" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Reason Modal */}
      {cancellingBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base">Cancel Service Booking</h3>
            <p className="text-xs text-slate-600">
              Please tell us why you are cancelling. Free cancellation applies up to 4 hours prior to appointment.
            </p>
            <textarea
              rows={3}
              required
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Schedule conflict, problem solved myself, decided to postpone..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCancellingBookingId(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50"
              >
                Go Back
              </button>
              <button
                onClick={handleCancelBooking}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
