import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { api } from './services/api.ts';
import { AppNotification, Booking, ServiceCategory, User, ProviderProfile } from './types/index.ts';
import { DemoBar } from './components/DemoBar.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { LandingPage } from './views/LandingPage.tsx';
import { CustomerDashboard } from './views/CustomerDashboard.tsx';
import { ProviderDashboard } from './views/ProviderDashboard.tsx';
import { AdminDashboard } from './views/AdminDashboard.tsx';
import { BookingModal } from './components/BookingModal.tsx';
import { ProviderDetailModal } from './components/ProviderDetailModal.tsx';
import { PaymentModal } from './components/PaymentModal.tsx';
import { InvoiceModal } from './components/InvoiceModal.tsx';
import { ComplaintModal } from './components/ComplaintModal.tsx';
import { ReviewModal } from './components/ReviewModal.tsx';
import { NotificationModal } from './components/NotificationModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { WishlistModal } from './components/WishlistModal.tsx';

function MainApp() {
  const { user, role } = useAuth();
  const [currentView, setCurrentView] = useState<'home' | 'customer' | 'provider' | 'admin'>('home');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [featuredProviders, setFeaturedProviders] = useState<{ user: User; profile: ProviderProfile; category?: ServiceCategory }[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Navigation / search transfer states
  const [selectedSearchCategory, setSelectedSearchCategory] = useState<string>('');
  const [selectedSearchQuery, setSelectedSearchQuery] = useState<string>('');

  // Modals state
  const [bookingProviderId, setBookingProviderId] = useState<string | null>(null);
  const [detailProviderId, setDetailProviderId] = useState<string | null>(null);
  const [paymentBooking, setPaymentBooking] = useState<Booking | null>(null);
  const [invoiceBookingId, setInvoiceBookingId] = useState<string | null>(null);
  const [complaintBooking, setComplaintBooking] = useState<Booking | null>(null);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  // Multi-portal auth modal state
  const [authModalState, setAuthModalState] = useState<{
    isOpen: boolean;
    role: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN';
    action: 'LOGIN' | 'REGISTER';
  }>({
    isOpen: false,
    role: 'CUSTOMER',
    action: 'LOGIN',
  });

  useEffect(() => {
    fetchInitialData();
    if (user) {
      if (role === 'ADMIN') {
        setCurrentView('admin');
      } else if (role === 'SERVICE_PROVIDER') {
        setCurrentView('provider');
      } else if (role === 'CUSTOMER' && currentView === 'home') {
        setCurrentView('customer');
      }
    } else {
      setCurrentView('home');
    }
  }, [user, role]);

  const fetchInitialData = async () => {
    try {
      const cats = await api.getCategories();
      setCategories(cats);

      const provs = await api.getProviders({ sortBy: 'rating' });
      setFeaturedProviders(provs.slice(0, 6));

      if (user) {
        const wish = await api.getWishlist();
        setWishlistIds(wish.map((w) => w.user.id));

        const notifs = await api.getNotifications();
        setNotifications(notifs);
      } else {
        setWishlistIds([]);
        setNotifications([]);
      }
    } catch (err) {
      console.error('Initialization error:', err);
    }
  };

  const handleOpenAuth = (
    targetRole: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN' = 'CUSTOMER',
    targetAction: 'LOGIN' | 'REGISTER' = 'LOGIN'
  ) => {
    setAuthModalState({
      isOpen: true,
      role: targetRole,
      action: targetAction,
    });
  };

  const handleToggleWishlist = async (providerId: string) => {
    if (!user) {
      handleOpenAuth('CUSTOMER', 'LOGIN');
      return;
    }
    try {
      const res = await api.toggleWishlist(providerId);
      if (res.isWishlisted) {
        setWishlistIds([...wishlistIds, providerId]);
      } else {
        setWishlistIds(wishlistIds.filter((id) => id !== providerId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectCategory = (catId: string) => {
    setSelectedSearchCategory(catId);
    setSelectedSearchQuery('');
    if (user && role === 'CUSTOMER') {
      setCurrentView('customer');
    } else {
      setCurrentView('home');
      setTimeout(() => {
        const el = document.getElementById('explore-services');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query: string) => {
    setSelectedSearchQuery(query);
    setSelectedSearchCategory('');
    if (user && role === 'CUSTOMER') {
      setCurrentView('customer');
    } else {
      setCurrentView('home');
      setTimeout(() => {
        const el = document.getElementById('explore-services');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBooking = (providerId: string, categoryId?: string) => {
    if (!user) {
      handleOpenAuth('CUSTOMER', 'LOGIN');
      return;
    }
    setBookingProviderId(providerId);
  };

  const bookingTargetProvider = featuredProviders.find((p) => p.user.id === bookingProviderId) || null;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      {/* 0. Demo & Download Bar */}
      <DemoBar />

      {/* 1. Platform Navbar */}
      <Navbar
        categories={categories}
        wishlistCount={wishlistIds.length}
        unreadCount={unreadCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAuth={handleOpenAuth}
        onSelectCategory={handleSelectCategory}
        currentView={currentView}
        onChangeView={(view) => setCurrentView(view as any)}
      />

      {/* 2. Main Views */}
      <main className="flex-1">
        {currentView === 'home' && (
          <LandingPage
            categories={categories}
            featuredProviders={featuredProviders}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectCategory={handleSelectCategory}
            onOpenBooking={handleOpenBooking}
            onViewProvider={(id) => setDetailProviderId(id)}
            onSearch={handleSearch}
          />
        )}

        {currentView === 'customer' && (
          <CustomerDashboard
            categories={categories}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenBooking={handleOpenBooking}
            onViewProvider={(id) => setDetailProviderId(id)}
            onOpenPayment={(b) => setPaymentBooking(b)}
            onOpenInvoice={(bId) => setInvoiceBookingId(bId)}
            onOpenComplaint={(b) => setComplaintBooking(b)}
            onOpenReview={(b) => setReviewBooking(b)}
            initialCategory={selectedSearchCategory}
            initialQuery={selectedSearchQuery}
          />
        )}

        {currentView === 'provider' && (
          <ProviderDashboard
            onOpenInvoice={(bId) => setInvoiceBookingId(bId)}
          />
        )}

        {currentView === 'admin' && (
          <AdminDashboard
            categories={categories}
            onRefreshCategories={fetchInitialData}
            onOpenInvoice={(bId) => setInvoiceBookingId(bId)}
          />
        )}
      </main>

      {/* 3. Footer */}
      <Footer
        categories={categories}
        onSelectCategory={handleSelectCategory}
        onChangeView={(view) => setCurrentView(view as any)}
      />

      {/* 4. Modals */}
      <WishlistModal
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        onViewProvider={(id) => setDetailProviderId(id)}
        onOpenBooking={handleOpenBooking}
      />

      <BookingModal
        isOpen={Boolean(bookingProviderId)}
        onClose={() => setBookingProviderId(null)}
        provider={bookingTargetProvider}
        categories={categories}
        onBookingSuccess={() => {
          fetchInitialData();
          setCurrentView('customer');
        }}
      />

      <ProviderDetailModal
        providerId={detailProviderId}
        onClose={() => setDetailProviderId(null)}
        onBook={(id) => {
          setDetailProviderId(null);
          handleOpenBooking(id);
        }}
        isWishlisted={detailProviderId ? wishlistIds.includes(detailProviderId) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      <PaymentModal
        isOpen={Boolean(paymentBooking)}
        onClose={() => setPaymentBooking(null)}
        booking={paymentBooking}
        onPaymentSuccess={() => {
          fetchInitialData();
        }}
      />

      <InvoiceModal
        bookingId={invoiceBookingId}
        onClose={() => setInvoiceBookingId(null)}
      />

      <ComplaintModal
        isOpen={Boolean(complaintBooking)}
        onClose={() => setComplaintBooking(null)}
        booking={complaintBooking}
        onSuccess={() => {
          fetchInitialData();
        }}
      />

      <ReviewModal
        isOpen={Boolean(reviewBooking)}
        onClose={() => setReviewBooking(null)}
        booking={reviewBooking}
        onSuccess={() => {
          fetchInitialData();
        }}
      />

      <NotificationModal
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onRefresh={fetchInitialData}
      />

      <AuthModal
        isOpen={authModalState.isOpen}
        onClose={() => setAuthModalState((prev) => ({ ...prev, isOpen: false }))}
        categories={categories}
        initialRole={authModalState.role}
        initialAction={authModalState.action}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
