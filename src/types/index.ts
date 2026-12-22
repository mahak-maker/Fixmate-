export type UserRole = 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN';

export type BookingStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'ON_THE_WAY'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type PaymentMethod =
  | 'UPI'
  | 'PAYTM'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'CASH_AFTER_SERVICE';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'MORE_INFO_NEEDED'
  | 'RESOLVED'
  | 'REJECTED';

export type RefundStatus =
  | 'REQUESTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'PROCESSING'
  | 'COMPLETED';

export type WarrantyClaimStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED';

export interface User {
  id: string;
  email: string;
  password?: string;
  role: UserRole;
  fullName: string;
  phone: string;
  avatarUrl?: string;
  isBlocked?: boolean;
  createdAt: string;
}

export interface CustomerProfile {
  userId: string;
  defaultAddress: string;
  city: string;
  totalBookings: number;
  totalSpent: number;
}

export interface ProviderDocument {
  id: string;
  type: 'GOVERNMENT_ID' | 'TRADE_LICENSE' | 'CERTIFICATE' | 'INSURANCE';
  name: string;
  url: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: string;
}

export interface ProviderProfile {
  userId: string;
  profession: string;
  categoryId: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  hourlyRate: number;
  baseVisitingFee: number;
  serviceArea: string;
  bio: string;
  skills: string[];
  documents: ProviderDocument[];
  portfolioImages: string[];
  workingHours: {
    start: string;
    end: string;
    days: string[];
  };
  isAvailable: boolean;
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  warrantyTerms: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  imageUrl: string;
  popular: boolean;
  defaultWarrantyDays: number;
  active: boolean;
}

export interface ServiceItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  basePrice: number;
  estimatedHours: number;
  warrantyDays: number;
}

export interface Quotation {
  id: string;
  bookingId: string;
  providerId: string;
  extraLabourCharge: number;
  materialCharge: number;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export interface BookingImage {
  id: string;
  url: string;
  caption?: string;
}

export interface BookingStatusHistory {
  status: BookingStatus;
  timestamp: string;
  note?: string;
  updatedBy: string;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  providerId: string;
  providerName: string;
  providerProfession: string;
  providerPhone?: string;
  categoryId: string;
  categoryName: string;
  serviceId?: string;
  serviceTitle: string;
  problemDescription: string;
  problemImages: BookingImage[];
  serviceAddress: string;
  city: string;
  scheduledDate: string;
  scheduledTimeSlot: string;
  baseCharge: number;
  labourCharge: number;
  materialsCharge: number;
  emergencyCharge: number;
  platformFee: number;
  taxAmount: number;
  totalEstimatedCost: number;
  finalCost: number;
  status: BookingStatus;
  statusHistory: BookingStatusHistory[];
  isEmergency?: boolean;
  quotation?: Quotation;
  cancellationReason?: string;
  cancelledBy?: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN';
  cancelledAt?: string;
  cancellationFee?: number;
  completedAt?: string;
  verificationCode?: string;
  agentBadgeId?: string;
  agentVerifiedAt?: string;
  paymentId?: string;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  warrantyRecordId?: string;
  hasReview?: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  transactionId: string;
  bookingId: string;
  bookingNumber: string;
  customerId: string;
  providerId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  platformCommission: number;
  providerEarnings: number;
  invoiceNumber: string;
  createdAt: string;
  gatewayResponse?: string;
}

export interface Invoice {
  invoiceNumber: string;
  bookingId: string;
  bookingNumber: string;
  date: string;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  provider: {
    name: string;
    profession: string;
    serviceArea: string;
  };
  lineItems: {
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }[];
  subtotal: number;
  tax: number;
  platformFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  warrantyExpiry: string;
}

export interface WarrantyRecord {
  id: string;
  bookingId: string;
  bookingNumber: string;
  customerId: string;
  providerId: string;
  categoryName: string;
  serviceTitle: string;
  startDate: string;
  expiryDate: string;
  warrantyDays: number;
  status: 'ACTIVE' | 'EXPIRED' | 'CLAIMED';
}

export interface WarrantyClaim {
  id: string;
  warrantyRecordId: string;
  bookingId: string;
  customerId: string;
  issueDescription: string;
  claimStatus: WarrantyClaimStatus;
  revisitScheduledDate?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  complaintNumber: string;
  bookingId: string;
  bookingNumber: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  category: string;
  description: string;
  photos: string[];
  status: ComplaintStatus;
  resolutionNotes?: string;
  offeredRevisit?: boolean;
  approvedRefund?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Refund {
  id: string;
  refundNumber: string;
  bookingId: string;
  bookingNumber: string;
  customerId: string;
  amount: number;
  reason: string;
  status: RefundStatus;
  evidence: string[];
  transactionRef?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  providerId: string;
  rating: number; // 1 to 5
  comment: string;
  photos: string[];
  createdAt: string;
  isModerated?: boolean;
}

export interface WishlistItem {
  customerId: string;
  providerId: string;
  addedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'BOOKING' | 'PAYMENT' | 'COMPLAINT' | 'REFUND' | 'WARRANTY' | 'SYSTEM';
  isRead: boolean;
  linkUrl?: string;
  createdAt: string;
}

export interface ProviderSearchParams {
  query?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  minExperience?: number;
  location?: string;
  availableOnly?: boolean;
  sortBy?: 'rating' | 'price_asc' | 'price_desc' | 'experience' | 'completed_jobs';
}
