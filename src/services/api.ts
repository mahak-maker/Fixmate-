import {
  AppNotification,
  Booking,
  BookingStatus,
  Complaint,
  CustomerProfile,
  Invoice,
  Payment,
  PaymentMethod,
  ProviderProfile,
  ProviderSearchParams,
  Refund,
  Review,
  ServiceCategory,
  User,
  WarrantyRecord,
} from '../types/index.ts';

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('fixmate_token');
  }

  public setToken(token: string | null): void {
    this.token = token;
    if (token) {
      localStorage.setItem('fixmate_token', token);
    } else {
      localStorage.removeItem('fixmate_token');
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const res = await fetch(endpoint, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMsg = data.error || `HTTP ${res.status}: ${res.statusText}`;
      throw new Error(errorMsg);
    }

    return data as T;
  }

  // Auth
  public async login(email: string, password: string) {
    const data = await this.request<{
      token: string;
      user: User;
      customerProfile?: CustomerProfile;
      providerProfile?: ProviderProfile;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    return data;
  }

  public async register(payload: Record<string, unknown>) {
    const data = await this.request<{
      token: string;
      user: User;
      customerProfile?: CustomerProfile;
      providerProfile?: ProviderProfile;
    }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    this.setToken(data.token);
    return data;
  }

  public async getMe() {
    return this.request<{
      user: User;
      customerProfile?: CustomerProfile;
      providerProfile?: ProviderProfile;
    }>('/api/auth/me');
  }

  public async resetPassword(email: string) {
    return this.request<{ success: boolean; message: string; resetCode?: string; email?: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  public async confirmResetPassword(email: string, code: string, newPassword: string) {
    return this.request<{ success: boolean; message: string }>('/api/auth/reset-password/confirm', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    });
  }

  public async updateProfilePhoto(avatarUrl: string) {
    return this.request<{ success: boolean; user: User; message: string }>('/api/auth/profile-photo', {
      method: 'PUT',
      body: JSON.stringify({ avatarUrl }),
    });
  }

  public async addPortfolioImage(imageUrl: string) {
    return this.request<{ success: boolean; portfolioImages: string[]; message: string }>('/api/providers/portfolio-images', {
      method: 'POST',
      body: JSON.stringify({ imageUrl }),
    });
  }

  // Categories
  public async getCategories(): Promise<ServiceCategory[]> {
    return this.request<ServiceCategory[]>('/api/categories');
  }

  public async addCategory(cat: Partial<ServiceCategory>) {
    return this.request<ServiceCategory>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(cat),
    });
  }

  public async updateCategory(id: string, cat: Partial<ServiceCategory>) {
    return this.request<ServiceCategory>(`/api/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(cat),
    });
  }

  public async deleteCategory(id: string) {
    return this.request<{ message: string }>(`/api/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Providers
  public async getProviders(params: ProviderSearchParams = {}) {
    const query = new URLSearchParams();
    if (params.query) query.set('query', params.query);
    if (params.categoryId) query.set('categoryId', params.categoryId);
    if (params.minPrice) query.set('minPrice', String(params.minPrice));
    if (params.maxPrice) query.set('maxPrice', String(params.maxPrice));
    if (params.minRating) query.set('minRating', String(params.minRating));
    if (params.minExperience) query.set('minExperience', String(params.minExperience));
    if (params.location) query.set('location', params.location);
    if (params.availableOnly) query.set('availableOnly', 'true');
    if (params.sortBy) query.set('sortBy', params.sortBy);

    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<
      { user: User; profile: ProviderProfile; category?: ServiceCategory }[]
    >(`/api/providers${qs}`);
  }

  public async getProviderDetail(id: string) {
    return this.request<{
      user: User;
      profile: ProviderProfile;
      category?: ServiceCategory;
      reviews: Review[];
      services: { id: string; name: string; description: string; basePrice: number }[];
    }>(`/api/providers/${id}`);
  }

  public async updateProviderAvailability(id: string, isAvailable: boolean, workingHours?: unknown) {
    return this.request(`/api/providers/${id}/availability`, {
      method: 'PUT',
      body: JSON.stringify({ isAvailable, workingHours }),
    });
  }

  public async updateProviderProfile(id: string, data: Partial<ProviderProfile>) {
    return this.request(`/api/providers/${id}/profile`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Wishlist
  public async getWishlist() {
    return this.request<
      { user: User; profile: ProviderProfile; category?: ServiceCategory }[]
    >('/api/wishlist');
  }

  public async toggleWishlist(providerId: string) {
    return this.request<{ isWishlisted: boolean; message: string }>('/api/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ providerId }),
    });
  }

  // Bookings
  public async estimateCost(params: {
    providerId: string;
    estimatedHours?: number;
    materialsCost?: number;
    isEmergency?: boolean;
    date?: string;
  }) {
    return this.request<{
      baseCharge: number;
      labourCharge: number;
      materialsCharge: number;
      emergencyCharge: number;
      subtotal: number;
      platformFee: number;
      taxAmount: number;
      total: number;
      appliedStrategy: string;
    }>('/api/bookings/estimate', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  public async createBooking(payload: Record<string, unknown>) {
    return this.request<Booking>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async getBookings() {
    return this.request<Booking[]>('/api/bookings');
  }

  public async getBooking(id: string) {
    return this.request<Booking>(`/api/bookings/${id}`);
  }

  public async updateBookingStatus(id: string, targetStatus: BookingStatus, note?: string, reason?: string, pin?: string) {
    return this.request<Booking>(`/api/bookings/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ targetStatus, note, reason, pin }),
    });
  }

  public async verifyBookingPin(id: string, pin: string) {
    return this.request<{ success: boolean; booking: Booking; message: string }>(`/api/bookings/${id}/verify-pin`, {
      method: 'POST',
      body: JSON.stringify({ pin }),
    });
  }

  public async submitQuotation(bookingId: string, data: { extraLabourCharge: number; materialCharge: number; description: string }) {
    return this.request(`/api/bookings/${bookingId}/quotation`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  public async respondQuotation(bookingId: string, approve: boolean) {
    return this.request<Booking>(`/api/bookings/${bookingId}/quotation/respond`, {
      method: 'PUT',
      body: JSON.stringify({ approve }),
    });
  }

  public async cancelBooking(id: string, reason: string) {
    return this.request<Booking>(`/api/bookings/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // Payments & Invoices
  public async processPayment(bookingId: string, paymentMethod: PaymentMethod, paymentDetails: Record<string, unknown> = {}) {
    return this.request<{ payment: Payment; booking: Booking; message: string }>('/api/payments/process', {
      method: 'POST',
      body: JSON.stringify({ bookingId, paymentMethod, paymentDetails }),
    });
  }

  public async getInvoice(bookingId: string) {
    return this.request<Invoice>(`/api/invoices/${bookingId}`);
  }

  // Complaints & Refunds
  public async createComplaint(payload: { bookingId: string; category: string; description: string; photos?: string[] }) {
    return this.request<Complaint>('/api/complaints', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async getComplaints() {
    return this.request<Complaint[]>('/api/complaints');
  }

  public async resolveComplaint(id: string, payload: { status: string; resolutionNotes: string; offeredRevisit?: boolean; approvedRefund?: boolean }) {
    return this.request<Complaint>(`/api/complaints/${id}/resolve`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  public async requestRefund(payload: { bookingId: string; reason: string; amount?: number; evidence?: string[] }) {
    return this.request<Refund>('/api/refunds', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async getRefunds() {
    return this.request<Refund[]>('/api/refunds');
  }

  public async reviewRefund(id: string, status: string, adminNotes: string) {
    return this.request<Refund>(`/api/refunds/${id}/review`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminNotes }),
    });
  }

  // Warranties
  public async getWarranties() {
    return this.request<WarrantyRecord[]>('/api/warranties');
  }

  public async fileWarrantyClaim(warrantyId: string, issueDescription: string) {
    return this.request(`/api/warranties/${warrantyId}/claim`, {
      method: 'POST',
      body: JSON.stringify({ issueDescription }),
    });
  }

  // Reviews
  public async submitReview(payload: { bookingId: string; rating: number; comment: string; photos?: string[] }) {
    return this.request<Review>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async getProviderReviews(providerId: string) {
    return this.request<Review[]>(`/api/reviews/provider/${providerId}`);
  }

  // Notifications
  public async getNotifications() {
    return this.request<AppNotification[]>('/api/notifications');
  }

  public async markNotificationRead(id: string) {
    return this.request(`/api/notifications/${id}/read`, {
      method: 'PUT',
    });
  }

  // Analytics
  public async getAnalytics() {
    return this.request<{
      customerMonthlySpending: { month: string; spent: number; bookings: number }[];
      categoryPopularity: { name: string; count: number }[];
      providerEarnings: { month: string; earnings: number; jobs: number }[];
      adminPlatformMetrics: {
        totalUsers: number;
        totalProviders: number;
        totalBookings: number;
        platformRevenue: number;
        activeComplaints: number;
        bookingTrends: { month: string; completed: number; cancelled: number; revenue: number }[];
      };
    }>('/api/analytics');
  }

  // Admin
  public async getAdminUsers() {
    return this.request<User[]>('/api/admin/users');
  }

  public async toggleUserBlock(id: string) {
    return this.request<{ user: User; message: string }>(`/api/admin/users/${id}/status`, {
      method: 'PUT',
    });
  }

  public async verifyProvider(id: string, status: 'APPROVED' | 'REJECTED' | 'SUSPENDED') {
    return this.request<{ profile: ProviderProfile; message: string }>(`/api/admin/providers/${id}/verify`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }
}

export const api = new ApiClient();
