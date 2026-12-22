import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { ServiceCategory } from '../types/index.ts';
import { CategoryIcon } from './CategoryIcons.tsx';
import {
  Wrench,
  Heart,
  Bell,
  User,
  LogOut,
  ChevronDown,
  Shield,
  Layers,
  Sparkles,
  Search,
  Menu,
  X,
} from 'lucide-react';

interface Props {
  categories: ServiceCategory[];
  wishlistCount: number;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: (role?: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN', action?: 'LOGIN' | 'REGISTER') => void;
  onSelectCategory: (catId: string) => void;
  currentView: string;
  onChangeView: (view: string) => void;
}

export const Navbar: React.FC<Props> = ({
  categories,
  wishlistCount,
  unreadCount,
  onOpenNotifications,
  onOpenWishlist,
  onOpenAuth,
  onSelectCategory,
  currentView,
  onChangeView,
}) => {
  const { user, role, logout } = useAuth();
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => onChangeView('home')}>
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
              <Wrench className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-900 to-slate-800 bg-clip-text text-transparent">
                FixMate
              </span>
              <span className="hidden sm:block text-[10px] font-semibold text-blue-600 tracking-wide uppercase">
                Your Home, Our Responsibility
              </span>
            </div>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              onClick={() => onChangeView('home')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition ${
                currentView === 'home'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Home
            </button>

            {/* Categories Mega Dropdown */}
            <div className="relative">
              <button
                onClick={() => setCategoriesOpen(!categoriesOpen)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition ${
                  categoriesOpen ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Layers className="w-4 h-4 text-slate-400" />
                <span>All Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${categoriesOpen ? 'rotate-180' : ''}`} />
              </button>

              {categoriesOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setCategoriesOpen(false)} />
                  <div className="absolute top-full left-0 mt-2 w-[540px] bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-40 grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="col-span-2 pb-2 mb-1 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        16 Verified Home Service Categories
                      </span>
                      <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> 100% Guaranteed
                      </span>
                    </div>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          onSelectCategory(cat.id);
                          setCategoriesOpen(false);
                          onChangeView('customer');
                        }}
                        className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-blue-50/70 text-left transition group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition">
                          <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="text-xs font-bold text-slate-800 group-hover:text-blue-700 truncate">
                            {cat.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {cat.defaultWarrantyDays}d warranty
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => onChangeView('customer')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition ${
                currentView === 'customer'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4 text-slate-400" />
              <span>Find Providers</span>
            </button>

            {/* Direct Dashboard links based on role */}
            {role === 'CUSTOMER' && (
              <button
                onClick={() => onChangeView('customer')}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
              >
                Customer Dashboard
              </button>
            )}

            {role === 'SERVICE_PROVIDER' && (
              <button
                onClick={() => onChangeView('provider')}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100/70 transition"
              >
                Provider Portal
              </button>
            )}

            {role === 'ADMIN' && (
              <button
                onClick={() => onChangeView('admin')}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100/70 transition"
              >
                Admin Console
              </button>
            )}
          </nav>

          {/* Right Action Icons & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Wishlist Button (Customer & Guest) */}
            <button
              onClick={onOpenWishlist}
              title="Saved Wishlist"
              className="relative p-2.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Notifications Button */}
            {user && (
              <button
                onClick={onOpenNotifications}
                title="Notifications"
                className="relative p-2.5 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* User Profile / Auth Button */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 pl-2 rounded-2xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition"
                >
                  <img
                    src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                    alt={user.fullName}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover"
                  />
                  <div className="hidden md:block text-left text-xs pr-1">
                    <div className="font-bold text-slate-800 leading-tight">{user.fullName.split(' ')[0]}</div>
                    <div className="text-[10px] text-slate-400 capitalize">{role?.toLowerCase().replace('_', ' ')}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-40 animate-in fade-in duration-100">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="font-bold text-sm text-slate-900">{user.fullName}</div>
                        <div className="text-xs text-slate-500 truncate">{user.email}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {role}
                        </span>
                      </div>

                      <div className="py-1">
                        <button
                          onClick={() => {
                            if (role === 'ADMIN') onChangeView('admin');
                            else if (role === 'SERVICE_PROVIDER') onChangeView('provider');
                            else onChangeView('customer');
                            setUserMenuOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>My Dashboard</span>
                        </button>
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                            onChangeView('home');
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => onOpenAuth('SERVICE_PROVIDER', 'REGISTER')}
                  className="hidden md:inline-flex px-3 py-2 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-xl transition"
                >
                  Become a Partner
                </button>
                <button
                  onClick={() => onOpenAuth('CUSTOMER', 'LOGIN')}
                  className="px-3 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-blue-500/20 active:scale-95 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('CUSTOMER', 'REGISTER')}
                  className="hidden sm:inline-flex px-3 py-2 text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile menu hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          <button
            onClick={() => { onChangeView('home'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Home
          </button>
          <button
            onClick={() => { onChangeView('customer'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Find Service Providers
          </button>
          {role === 'CUSTOMER' && (
            <button
              onClick={() => { onChangeView('customer'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-blue-600 hover:bg-blue-50"
            >
              Customer Dashboard
            </button>
          )}
          {role === 'SERVICE_PROVIDER' && (
            <button
              onClick={() => { onChangeView('provider'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-amber-600 hover:bg-amber-50"
            >
              Provider Dashboard
            </button>
          )}
          {role === 'ADMIN' && (
            <button
              onClick={() => { onChangeView('admin'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-purple-600 hover:bg-purple-50"
            >
              Admin Console
            </button>
          )}
        </div>
      )}
    </header>
  );
};
