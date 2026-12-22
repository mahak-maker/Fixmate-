import React, { useState, useEffect } from 'react';
import { ServiceCategory, User, ProviderProfile } from '../types/index.ts';
import { CategoryIcon } from '../components/CategoryIcons.tsx';
import { api } from '../services/api.ts';
import {
  Search,
  Star,
  CheckCircle,
  ShieldCheck,
  Clock,
  ArrowRight,
  Sparkles,
  Heart,
  ChevronRight,
  MapPin,
  Wrench,
  ThumbsUp,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';

interface Props {
  categories: ServiceCategory[];
  featuredProviders: { user: User; profile: ProviderProfile; category?: ServiceCategory }[];
  wishlistIds: string[];
  onToggleWishlist: (providerId: string) => void;
  onSelectCategory: (categoryId: string) => void;
  onOpenBooking: (providerId: string, categoryId?: string) => void;
  onViewProvider: (providerId: string) => void;
  onSearch: (query: string) => void;
}

export const LandingPage: React.FC<Props> = ({
  categories,
  featuredProviders,
  wishlistIds,
  onToggleWishlist,
  onSelectCategory,
  onOpenBooking,
  onViewProvider,
  onSearch,
}) => {
  // Discovery & Search Dashboard state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<'rating' | 'price_asc' | 'price_desc' | 'experience' | 'completed_jobs'>('rating');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [availableOnly, setAvailableOnly] = useState(false);

  // Providers list
  const [providers, setProviders] = useState<{ user: User; profile: ProviderProfile; category?: ServiceCategory }[]>(featuredProviders);
  const [loading, setLoading] = useState(false);

  // Cost calculator state
  const [calcHours, setCalcHours] = useState(1.5);
  const [calcIsEmergency, setCalcIsEmergency] = useState(false);
  const [selectedCalcCategory, setSelectedCalcCategory] = useState(categories[0]?.id || 'cat-1');

  useEffect(() => {
    fetchProviders();
  }, [searchQuery, selectedCategory, sortBy, minPrice, maxPrice, location, availableOnly]);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const data = await api.getProviders({
        query: searchQuery.trim() || undefined,
        categoryId: selectedCategory || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        location: location.trim() || undefined,
        availableOnly,
        sortBy,
      });
      setProviders(data);
    } catch (err) {
      console.warn('Could not fetch providers for landing dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToExplorer();
  };

  const handleQuickTagClick = (tag: string) => {
    setSearchQuery(tag);
    scrollToExplorer();
  };

  const handleCategoryCardClick = (catId: string) => {
    setSelectedCategory(catId);
    scrollToExplorer();
  };

  const scrollToExplorer = () => {
    const el = document.getElementById('explore-services');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSortBy('rating');
    setMinPrice('');
    setMaxPrice('');
    setLocation('');
    setAvailableOnly(false);
  };

  // Cost Estimator calculation
  const selectedCategoryObj = categories.find((c) => c.id === selectedCalcCategory) || categories[0];
  const baseRate = selectedCategoryObj?.slug.includes('ac') ? 399 : 249;
  const hourlyRate = selectedCategoryObj?.slug.includes('ac') ? 450 : 300;
  const subtotal = baseRate + calcHours * hourlyRate + (calcIsEmergency ? (baseRate + calcHours * hourlyRate) * 0.35 : 0);
  const platformFee = Math.round(subtotal * 0.12);
  const tax = Math.round((subtotal + platformFee) * 0.05);
  const estimatedTotal = Math.round(subtotal + platformFee + tax);

  return (
    <div className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-950 text-white pt-16 pb-24 lg:pt-24 lg:pb-32 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/20 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute -bottom-20 right-10 w-[500px] h-[300px] bg-indigo-500/15 blur-[100px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto relative z-10 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold backdrop-blur-md animate-in fade-in duration-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>India's Most Trusted Home Services Network</span>
          </div>

          <div className="space-y-4 max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Your Home, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-300 via-sky-200 to-indigo-200 bg-clip-text text-transparent">
                Our Responsibility.
              </span>
            </h1>
            <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Book certified plumbers, licensed electricians, AC technicians, deep cleaners, and carpenters in under 60 seconds with verified upfront prices.
            </p>
          </div>

          {/* Search Box on Hero */}
          <div className="max-w-2xl mx-auto pt-2">
            <form
              onSubmit={handleHeroSearchSubmit}
              className="bg-white p-2 sm:p-2.5 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center gap-2 border border-slate-200"
            >
              <div className="flex items-center gap-3 w-full px-3 text-slate-800">
                <Search className="w-5 h-5 text-blue-600 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="What service do you need today? (e.g. AC leak, tap repair, MCB)..."
                  className="w-full text-sm sm:text-base outline-hidden text-slate-900 placeholder:text-slate-400 py-1"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shrink-0 transition shadow-md shadow-blue-600/30 active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Find Pros</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick search tags */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-slate-300">
              <span className="text-slate-400">Popular:</span>
              {['AC Power Jet', 'Pipe Leak Repair', 'Fan Installation', 'Deep Cleaning', 'Water Purifier'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleQuickTagClick(tag)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 transition"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-slate-800/80 text-left">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">4.9 / 5</div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Over 12,000+ Reviews</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">45-60 Mins</div>
              <div className="text-xs text-slate-400 mt-1">Average Arrival Window</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">100%</div>
              <div className="text-xs text-slate-400 mt-1">Verified Background Checked</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-white">60 Days</div>
              <div className="text-xs text-slate-400 mt-1">Free Revisit Warranty</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 16 POPULAR SERVICE CATEGORIES GRID */}
      {/* ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
            <Wrench className="w-3.5 h-3.5" />
            <span>Comprehensive Trade Catalog</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Popular Home Service Categories
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            From emergency repairs to periodic maintenance, all services include FixMate's workmanship guarantee.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleCategoryCardClick(cat.id)}
              className={`group bg-white rounded-3xl p-5 border transition duration-200 cursor-pointer flex flex-col justify-between ${
                selectedCategory === cat.id
                  ? 'border-blue-600 shadow-md ring-2 ring-blue-500/20'
                  : 'border-slate-200/80 hover:border-blue-400 hover:shadow-xl'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition ${
                    selectedCategory === cat.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'
                  }`}>
                    <CategoryIcon name={cat.iconName} className="w-6 h-6" />
                  </div>
                  {cat.popular && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                      Popular
                    </span>
                  )}
                </div>

                <h3 className="font-extrabold text-slate-900 text-base group-hover:text-blue-600 transition">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-400">
                  🛡️ {cat.defaultWarrantyDays}d Warranty
                </span>
                <span className="text-blue-600 font-bold flex items-center gap-0.5 group-hover:translate-x-1 transition">
                  Explore <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* HOME PAGE SERVICE PROVIDER DISCOVERY & SEARCH DASHBOARD */}
      {/* Accessible directly without logging in */}
      {/* ===================================================================== */}
      <section id="explore-services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold mb-2">
                <Search className="w-3.5 h-3.5" />
                <span>Live Service Discovery Hub</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Find, Compare & Book Local Professionals
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Explore certified specialists in your area with transparent visiting fees and real verified reviews.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-blue-200 font-mono">
                {providers.length} {providers.length === 1 ? 'technician' : 'technicians'} available
              </span>
              {(searchQuery || selectedCategory || minPrice || maxPrice || location || availableOnly || sortBy !== 'rating') && (
                <button
                  onClick={resetFilters}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 flex items-center gap-1 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Search & Filter Controls */}
          <div className="pt-6 space-y-4">
            {/* Search input bar */}
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need today? Search by profession, problem, or name (e.g. electrician, leaking pipe, AC)..."
                className="w-full pl-12 pr-4 py-3 bg-white text-slate-900 rounded-2xl text-sm sm:text-base font-medium outline-hidden shadow-inner placeholder:text-slate-400"
              />
            </div>

            {/* Filter grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
              {/* Category filter */}
              <div>
                <label className="text-[11px] font-bold text-blue-200 block mb-1">Service Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-xs font-semibold focus:bg-slate-800"
                >
                  <option value="" className="text-slate-900">All 16 Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="text-slate-900">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Sort Dropdown (Correctly sorted by Visiting Fee) */}
              <div>
                <label className="text-[11px] font-bold text-blue-200 block mb-1">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-xs font-semibold focus:bg-slate-800"
                >
                  <option value="rating" className="text-slate-900">Highest Rated First</option>
                  <option value="price_asc" className="text-slate-900">Lowest Price First (Visiting Fee)</option>
                  <option value="price_desc" className="text-slate-900">Highest Price First (Visiting Fee)</option>
                  <option value="experience" className="text-slate-900">Most Experienced First</option>
                  <option value="completed_jobs" className="text-slate-900">Most Completed Jobs</option>
                </select>
              </div>

              {/* Min Visiting Fee */}
              <div>
                <label className="text-[11px] font-bold text-blue-200 block mb-1">Min Price (₹)</label>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min visiting fee"
                  className="w-full p-2.5 bg-white/10 text-white placeholder:text-slate-400 border border-white/20 rounded-xl text-xs"
                />
              </div>

              {/* Max Visiting Fee */}
              <div>
                <label className="text-[11px] font-bold text-blue-200 block mb-1">Max Price (₹)</label>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max visiting fee"
                  className="w-full p-2.5 bg-white/10 text-white placeholder:text-slate-400 border border-white/20 rounded-xl text-xs"
                />
              </div>

              {/* Locality & Availability */}
              <div>
                <label className="text-[11px] font-bold text-blue-200 block mb-1">Locality / City</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Mumbai, Suburbs"
                  className="w-full p-2.5 bg-white/10 text-white placeholder:text-slate-400 border border-white/20 rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Availability toggle */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="landing-avail-only"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="rounded text-blue-500 w-4 h-4"
              />
              <label htmlFor="landing-avail-only" className="text-xs text-blue-200 font-medium cursor-pointer">
                Show available technicians only (Ready for immediate dispatch)
              </label>
            </div>
          </div>
        </div>

        {/* Live Provider Cards Grid */}
        {loading ? (
          <div className="text-center py-20 text-slate-400 text-sm">
            Searching for certified technicians...
          </div>
        ) : providers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
            <Search className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800 text-base">No service professionals found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No technicians match your current filter parameters. Try clearing your price range or search terms.
            </p>
            <button
              onClick={resetFilters}
              className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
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
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={provUser.avatarUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80'}
                          alt={provUser.fullName}
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100 shadow-xs"
                        />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-extrabold text-base text-slate-900">{provUser.fullName}</h3>
                            <CheckCircle className="w-4 h-4 text-blue-600 fill-blue-100" />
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
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{provProfile.serviceArea}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onToggleWishlist(provUser.id)}
                        title="Add to favourites"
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
                        <div className="text-[10px] text-slate-500 font-medium">({provProfile.reviewCount} reviews)</div>
                      </div>
                      <div className="border-x border-slate-200/80">
                        <div className="text-xs font-black text-slate-900">{provProfile.experienceYears} Years</div>
                        <div className="text-[10px] text-slate-500 font-medium">Experience</div>
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">{provProfile.completedJobs}+</div>
                        <div className="text-[10px] text-slate-500 font-medium">Jobs Done</div>
                      </div>
                    </div>

                    {/* Bio & Skills */}
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {provProfile.bio}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {provProfile.skills.slice(0, 3).map((skill, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-semibold">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer: Pricing & Actions */}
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
      </section>

      {/* ===================================================================== */}
      {/* INTERACTIVE COST ESTIMATOR WIDGET */}
      {/* ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
                Transparent Strategy-Based Pricing
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Calculate Upfront Service Costs Before You Book
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                No hidden charges or surprise bills. Calculate estimated technician visits, emergency surcharges, and workmanship guarantees instantly.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div>
                  <label className="text-xs text-blue-200 font-semibold block mb-1">Select Service</label>
                  <select
                    value={selectedCalcCategory}
                    onChange={(e) => setSelectedCalcCategory(e.target.value)}
                    className="w-full p-3 bg-white/10 text-white rounded-xl border border-white/20 text-sm font-semibold outline-hidden focus:bg-slate-800"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="text-slate-900">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-blue-200 font-semibold block mb-1">Estimated Hours ({calcHours}h)</label>
                  <input
                    type="range"
                    min="1"
                    max="6"
                    step="0.5"
                    value={calcHours}
                    onChange={(e) => setCalcHours(parseFloat(e.target.value))}
                    className="w-full accent-amber-400 mt-2"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-blue-200">
                  <input
                    type="checkbox"
                    checked={calcIsEmergency}
                    onChange={(e) => setCalcIsEmergency(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Emergency Dispatch Required (35% priority technician surcharge)</span>
                </label>
              </div>
            </div>

            {/* Price Preview Card */}
            <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Price Breakdown
              </span>

              <div className="space-y-2 text-xs border-b border-slate-100 pb-4">
                <div className="flex justify-between text-slate-600">
                  <span>Base Technician Inspection Fee</span>
                  <span className="font-semibold text-slate-900">₹{baseRate}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Labour ({calcHours}h @ ₹{hourlyRate}/h)</span>
                  <span className="font-semibold text-slate-900">₹{Math.round(calcHours * hourlyRate)}</span>
                </div>
                {calcIsEmergency && (
                  <div className="flex justify-between text-amber-700 font-medium">
                    <span>Emergency Priority Dispatch (35%)</span>
                    <span className="font-semibold">₹{Math.round((baseRate + calcHours * hourlyRate) * 0.35)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>FixMate Platform Safety Fee (12%)</span>
                  <span className="font-semibold text-slate-900">₹{platformFee}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (5%)</span>
                  <span className="font-semibold text-slate-900">₹{tax}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-xs text-slate-500 font-medium block">Total Upfront Estimate</span>
                  <span className="text-2xl font-black text-slate-900 font-mono">₹{estimatedTotal}</span>
                </div>

                <button
                  onClick={scrollToExplorer}
                  className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-500/20"
                >
                  Browse {selectedCategoryObj?.name || 'Pros'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Simple 4-Step Process
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            How FixMate Works
          </h2>
          <p className="text-sm text-slate-600">
            From discovering certified local professionals to doorstep execution and guaranteed warranties.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Discover & Compare',
              desc: 'Browse technicians by price, rating, experience, and trade licenses.',
            },
            {
              step: '02',
              title: 'Upload & Book',
              desc: 'Upload problem photos, select preferred date/slot, and request doorstep visit.',
            },
            {
              step: '03',
              title: 'Verify & Execute',
              desc: 'Verify technician credentials and on-site PIN code. Track work in real-time.',
            },
            {
              step: '04',
              title: 'Pay & Warranty',
              desc: 'Pay via UPI or Cash after service. Receive digital tax invoice and 30-90 day guarantee.',
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs relative">
              <span className="text-3xl font-black text-blue-100 font-mono block mb-3">{item.step}</span>
              <h3 className="font-extrabold text-slate-900 text-base mb-2">{item.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
