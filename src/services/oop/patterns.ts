import {
  BookingStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../../types/index.ts';
import {
  InvalidBookingException,
  PaymentFailedException,
  ProviderNotAvailableException,
  UnauthorizedAccessException,
} from './exceptions.ts';

// ============================================================================
// 1. SINGLETON PATTERN: PlatformSettings
// ============================================================================
export class PlatformSettings {
  private static instance: PlatformSettings | null = null;
  private commissionRate: number = 0.12; // 12% platform fee
  private taxRate: number = 0.05; // 5% GST
  private emergencySurchargeRate: number = 0.35; // 35% surcharge
  private weekendSurchargeRate: number = 0.15; // 15% surcharge
  private cancellationGraceHours: number = 4; // Free cancellation >4h before
  private standardCancellationFee: number = 100; // Rs. 100

  private constructor() {}

  public static getInstance(): PlatformSettings {
    if (!PlatformSettings.instance) {
      PlatformSettings.instance = new PlatformSettings();
    }
    return PlatformSettings.instance;
  }

  public getCommissionRate(): number {
    return this.commissionRate;
  }
  public getTaxRate(): number {
    return this.taxRate;
  }
  public getEmergencySurchargeRate(): number {
    return this.emergencySurchargeRate;
  }
  public getWeekendSurchargeRate(): number {
    return this.weekendSurchargeRate;
  }
  public getCancellationGraceHours(): number {
    return this.cancellationGraceHours;
  }
  public getStandardCancellationFee(): number {
    return this.standardCancellationFee;
  }
}

// ============================================================================
// 2. STRATEGY PATTERN: Pricing Calculations
// ============================================================================
export interface PriceCalculationParams {
  baseVisitingFee: number;
  hourlyRate: number;
  estimatedHours: number;
  materialsCost?: number;
  isEmergency?: boolean;
  date?: string;
}

export interface PriceBreakdown {
  baseCharge: number;
  labourCharge: number;
  materialsCharge: number;
  emergencyCharge: number;
  subtotal: number;
  platformFee: number;
  taxAmount: number;
  total: number;
  appliedStrategy: string;
}

export interface IPricingStrategy {
  readonly strategyName: string;
  calculate(params: PriceCalculationParams): PriceBreakdown;
}

export class StandardPricingStrategy implements IPricingStrategy {
  readonly strategyName = 'Standard Pricing';

  calculate(params: PriceCalculationParams): PriceBreakdown {
    const settings = PlatformSettings.getInstance();
    const baseCharge = params.baseVisitingFee;
    const labourCharge = Math.max(1, params.estimatedHours) * params.hourlyRate;
    const materialsCharge = params.materialsCost || 0;
    const emergencyCharge = 0;

    const subtotal = baseCharge + labourCharge + materialsCharge;
    const platformFee = Math.round(subtotal * settings.getCommissionRate());
    const taxAmount = Math.round((subtotal + platformFee) * settings.getTaxRate());
    const total = subtotal + platformFee + taxAmount;

    return {
      baseCharge,
      labourCharge,
      materialsCharge,
      emergencyCharge,
      subtotal,
      platformFee,
      taxAmount,
      total,
      appliedStrategy: this.strategyName,
    };
  }
}

export class EmergencyPricingStrategy implements IPricingStrategy {
  readonly strategyName = 'Emergency 24x7 Express Pricing';

  calculate(params: PriceCalculationParams): PriceBreakdown {
    const settings = PlatformSettings.getInstance();
    const baseCharge = Math.round(params.baseVisitingFee * 1.5);
    const labourCharge = Math.round(Math.max(1, params.estimatedHours) * params.hourlyRate * 1.25);
    const materialsCharge = params.materialsCost || 0;
    const emergencyCharge = Math.round((baseCharge + labourCharge) * settings.getEmergencySurchargeRate());

    const subtotal = baseCharge + labourCharge + materialsCharge + emergencyCharge;
    const platformFee = Math.round(subtotal * settings.getCommissionRate());
    const taxAmount = Math.round((subtotal + platformFee) * settings.getTaxRate());
    const total = subtotal + platformFee + taxAmount;

    return {
      baseCharge,
      labourCharge,
      materialsCharge,
      emergencyCharge,
      subtotal,
      platformFee,
      taxAmount,
      total,
      appliedStrategy: this.strategyName,
    };
  }
}

export class WeekendPricingStrategy implements IPricingStrategy {
  readonly strategyName = 'Weekend Priority Service';

  calculate(params: PriceCalculationParams): PriceBreakdown {
    const settings = PlatformSettings.getInstance();
    const baseCharge = params.baseVisitingFee;
    const labourCharge = Math.round(Math.max(1, params.estimatedHours) * params.hourlyRate * (1 + settings.getWeekendSurchargeRate()));
    const materialsCharge = params.materialsCost || 0;
    const emergencyCharge = 0;

    const subtotal = baseCharge + labourCharge + materialsCharge;
    const platformFee = Math.round(subtotal * settings.getCommissionRate());
    const taxAmount = Math.round((subtotal + platformFee) * settings.getTaxRate());
    const total = subtotal + platformFee + taxAmount;

    return {
      baseCharge,
      labourCharge,
      materialsCharge,
      emergencyCharge,
      subtotal,
      platformFee,
      taxAmount,
      total,
      appliedStrategy: this.strategyName,
    };
  }
}

export class PricingContext {
  private strategy: IPricingStrategy;

  constructor(strategy?: IPricingStrategy) {
    this.strategy = strategy || new StandardPricingStrategy();
  }

  public setStrategy(strategy: IPricingStrategy): void {
    this.strategy = strategy;
  }

  public static selectStrategy(params: PriceCalculationParams): IPricingStrategy {
    if (params.isEmergency) {
      return new EmergencyPricingStrategy();
    }
    if (params.date) {
      const day = new Date(params.date).getDay();
      if (day === 0 || day === 6) {
        return new WeekendPricingStrategy();
      }
    }
    return new StandardPricingStrategy();
  }

  public calculatePrice(params: PriceCalculationParams): PriceBreakdown {
    return this.strategy.calculate(params);
  }
}

// ============================================================================
// 3. STRATEGY PATTERN: Payment Processing Strategies
// ============================================================================
export interface PaymentResult {
  success: boolean;
  transactionId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  message: string;
  gatewayRef?: string;
}

export interface IPaymentStrategy {
  readonly methodName: PaymentMethod;
  processPayment(amount: number, metadata: Record<string, unknown>): Promise<PaymentResult>;
}

export class UpiPaymentStrategy implements IPaymentStrategy {
  readonly methodName: PaymentMethod = 'UPI';

  async processPayment(amount: number, metadata: Record<string, unknown>): Promise<PaymentResult> {
    if (amount <= 0) throw new PaymentFailedException('Payment amount must be greater than zero.');
    const upiId = (metadata.upiId as string) || (metadata.payerVpa as string) || 'customer@okaxis';
    if (!upiId.includes('@')) throw new PaymentFailedException('Invalid UPI ID format.');

    const utr = (metadata.utrNumber as string) || String(Math.floor(100000000000 + Math.random() * 900000000000));
    const txnId = 'UPI' + utr;
    const appUsed = (metadata.appUsed as string) || 'BHIM UPI QR';

    return {
      success: true,
      transactionId: txnId,
      amount,
      method: this.methodName,
      status: 'SUCCESS',
      message: `Verified ₹${amount} received via ${appUsed} (Ref UTR: ${utr})`,
      gatewayRef: 'NPCI_REF_' + utr,
    };
  }
}

export class CardPaymentStrategy implements IPaymentStrategy {
  readonly methodName: PaymentMethod;

  constructor(isDebit = false) {
    this.methodName = isDebit ? 'DEBIT_CARD' : 'CREDIT_CARD';
  }

  async processPayment(amount: number, metadata: Record<string, unknown>): Promise<PaymentResult> {
    if (amount <= 0) throw new PaymentFailedException('Payment amount must be greater than zero.');
    const cardNumber = String(metadata.cardNumber || '');
    const cleanNumber = cardNumber.replace(/\s+/g, '');
    if (cleanNumber.length < 12) throw new PaymentFailedException('Invalid card number format.');

    const txnId = 'TXN_CARD_' + Math.random().toString(36).substring(2, 10).toUpperCase();
    return {
      success: true,
      transactionId: txnId,
      amount,
      method: this.methodName,
      status: 'SUCCESS',
      message: `Card transaction authorized via 3D Secure for ₹${amount}`,
      gatewayRef: 'PGW_RZP_' + Date.now(),
    };
  }
}

export class PaytmPaymentStrategy implements IPaymentStrategy {
  readonly methodName: PaymentMethod = 'PAYTM';

  async processPayment(amount: number, metadata: Record<string, unknown>): Promise<PaymentResult> {
    if (amount <= 0) throw new PaymentFailedException('Payment amount must be greater than zero.');
    const phone = String(metadata.phone || '');
    if (phone.length < 10) throw new PaymentFailedException('Valid 10-digit registered Paytm phone number required.');

    const txnId = 'TXN_PAYTM_' + Math.random().toString(36).substring(2, 10).toUpperCase();
    return {
      success: true,
      transactionId: txnId,
      amount,
      method: this.methodName,
      status: 'SUCCESS',
      message: `Paytm Wallet & Postpaid payment completed for ₹${amount}`,
      gatewayRef: 'PAYTM_ORDER_' + Date.now(),
    };
  }
}

export class CashAfterServicePaymentStrategy implements IPaymentStrategy {
  readonly methodName: PaymentMethod = 'CASH_AFTER_SERVICE';

  async processPayment(amount: number, metadata: Record<string, unknown>): Promise<PaymentResult> {
    if (amount <= 0) throw new PaymentFailedException('Payment amount must be greater than zero.');

    const txnId = 'TXN_CASH_' + Math.random().toString(36).substring(2, 10).toUpperCase();
    const isCollected = Boolean(metadata.providerConfirmed);

    return {
      success: true,
      transactionId: txnId,
      amount,
      method: this.methodName,
      status: isCollected ? 'SUCCESS' : 'PENDING',
      message: isCollected
        ? `Provider marked cash payment of ₹${amount} as collected at customer doorstep.`
        : `Cash payment of ₹${amount} scheduled to be paid directly to provider upon completion.`,
      gatewayRef: 'CASH_HANDOVER_' + Date.now(),
    };
  }
}

export class PaymentContext {
  private strategy: IPaymentStrategy;

  constructor(method: PaymentMethod) {
    switch (method) {
      case 'UPI':
        this.strategy = new UpiPaymentStrategy();
        break;
      case 'PAYTM':
        this.strategy = new PaytmPaymentStrategy();
        break;
      case 'DEBIT_CARD':
        this.strategy = new CardPaymentStrategy(true);
        break;
      case 'CREDIT_CARD':
        this.strategy = new CardPaymentStrategy(false);
        break;
      case 'CASH_AFTER_SERVICE':
        this.strategy = new CashAfterServicePaymentStrategy();
        break;
      default:
        this.strategy = new UpiPaymentStrategy();
    }
  }

  public async executePayment(amount: number, metadata: Record<string, unknown> = {}): Promise<PaymentResult> {
    return this.strategy.processPayment(amount, metadata);
  }
}

// ============================================================================
// 4. STATE PATTERN: Booking Lifecycle State Machine
// ============================================================================
export interface IBookingState {
  readonly status: BookingStatus;
  accept(context: BookingContext, userRole: UserRole): void;
  reject(context: BookingContext, userRole: UserRole, reason?: string): void;
  startTravel(context: BookingContext, userRole: UserRole): void;
  arrive(context: BookingContext, userRole: UserRole): void;
  startWork(context: BookingContext, userRole: UserRole): void;
  complete(context: BookingContext, userRole: UserRole): void;
  cancel(context: BookingContext, userRole: UserRole, reason?: string): void;
}

export class RequestedState implements IBookingState {
  readonly status: BookingStatus = 'REQUESTED';

  accept(context: BookingContext, userRole: UserRole): void {
    if (userRole !== 'SERVICE_PROVIDER' && userRole !== 'ADMIN') {
      throw new UnauthorizedAccessException('Only assigned provider or admin can accept booking request.');
    }
    context.transitionTo(new AcceptedState(), 'Provider accepted booking request');
  }

  reject(context: BookingContext, userRole: UserRole, reason?: string): void {
    if (userRole !== 'SERVICE_PROVIDER' && userRole !== 'ADMIN') {
      throw new UnauthorizedAccessException('Only assigned provider or admin can reject booking request.');
    }
    context.transitionTo(new RejectedState(), reason || 'Provider declined booking request');
  }

  startTravel(): void {
    throw new InvalidBookingException('Cannot start travel before booking is accepted.');
  }
  arrive(): void {
    throw new InvalidBookingException('Cannot mark arrived before booking is accepted.');
  }
  startWork(): void {
    throw new InvalidBookingException('Cannot start work before booking is accepted.');
  }
  complete(): void {
    throw new InvalidBookingException('Cannot complete a booking in requested state.');
  }

  cancel(context: BookingContext, userRole: UserRole, reason?: string): void {
    context.transitionTo(new CancelledState(), reason || 'Cancelled before acceptance');
  }
}

export class AcceptedState implements IBookingState {
  readonly status: BookingStatus = 'ACCEPTED';

  accept(): void {
    throw new InvalidBookingException('Booking is already accepted.');
  }
  reject(): void {
    throw new InvalidBookingException('Cannot reject after accepting. Cancel booking instead.');
  }

  startTravel(context: BookingContext, userRole: UserRole): void {
    if (userRole !== 'SERVICE_PROVIDER' && userRole !== 'ADMIN') {
      throw new UnauthorizedAccessException('Only provider or admin can update travel status.');
    }
    context.transitionTo(new OnTheWayState(), 'Provider is on the way to location');
  }

  arrive(): void {
    throw new InvalidBookingException('Provider must set on the way before marking arrived.');
  }
  startWork(): void {
    throw new InvalidBookingException('Provider must arrive at location before starting work.');
  }
  complete(): void {
    throw new InvalidBookingException('Cannot complete without starting work.');
  }

  cancel(context: BookingContext, userRole: UserRole, reason?: string): void {
    context.transitionTo(new CancelledState(), reason || 'Booking cancelled after acceptance');
  }
}

export class OnTheWayState implements IBookingState {
  readonly status: BookingStatus = 'ON_THE_WAY';

  accept(): void {
    throw new InvalidBookingException('Already in transit.');
  }
  reject(): void {
    throw new InvalidBookingException('Cannot reject while on the way.');
  }
  startTravel(): void {
    throw new InvalidBookingException('Already on the way.');
  }

  arrive(context: BookingContext, userRole: UserRole): void {
    if (userRole !== 'SERVICE_PROVIDER' && userRole !== 'ADMIN') {
      throw new UnauthorizedAccessException('Only provider can mark arrived.');
    }
    context.transitionTo(new ArrivedState(), 'Provider arrived at customer doorstep');
  }

  startWork(): void {
    throw new InvalidBookingException('Must mark arrived before starting work.');
  }
  complete(): void {
    throw new InvalidBookingException('Work has not started.');
  }

  cancel(context: BookingContext, userRole: UserRole, reason?: string): void {
    context.transitionTo(new CancelledState(), reason || 'Booking cancelled while in transit');
  }
}

export class ArrivedState implements IBookingState {
  readonly status: BookingStatus = 'ARRIVED';

  accept(): void { throw new InvalidBookingException('Already arrived.'); }
  reject(): void { throw new InvalidBookingException('Already arrived.'); }
  startTravel(): void { throw new InvalidBookingException('Already arrived.'); }
  arrive(): void { throw new InvalidBookingException('Already arrived.'); }

  startWork(context: BookingContext, userRole: UserRole): void {
    if (userRole !== 'SERVICE_PROVIDER' && userRole !== 'ADMIN') {
      throw new UnauthorizedAccessException('Only provider can start work.');
    }
    context.transitionTo(new InProgressState(), 'Provider started service inspection & repair work');
  }

  complete(): void {
    throw new InvalidBookingException('Work must be in progress before completing.');
  }

  cancel(context: BookingContext, userRole: UserRole, reason?: string): void {
    context.transitionTo(new CancelledState(), reason || 'Cancelled after arrival');
  }
}

export class InProgressState implements IBookingState {
  readonly status: BookingStatus = 'IN_PROGRESS';

  accept(): void { throw new InvalidBookingException('Service in progress.'); }
  reject(): void { throw new InvalidBookingException('Service in progress.'); }
  startTravel(): void { throw new InvalidBookingException('Service in progress.'); }
  arrive(): void { throw new InvalidBookingException('Service in progress.'); }
  startWork(): void { throw new InvalidBookingException('Work already in progress.'); }

  complete(context: BookingContext, userRole: UserRole): void {
    if (userRole !== 'SERVICE_PROVIDER' && userRole !== 'ADMIN') {
      throw new UnauthorizedAccessException('Only provider or admin can mark work completed.');
    }
    context.transitionTo(new CompletedState(), 'Work completed satisfactorily');
  }

  cancel(context: BookingContext, userRole: UserRole, reason?: string): void {
    if (userRole === 'CUSTOMER') {
      throw new InvalidBookingException('Customer cannot cancel service while work is actively in progress. Contact Admin or Provider.');
    }
    context.transitionTo(new CancelledState(), reason || 'Emergency cancellation during service');
  }
}

export class CompletedState implements IBookingState {
  readonly status: BookingStatus = 'COMPLETED';

  accept(): void { throw new InvalidBookingException('Booking is already completed.'); }
  reject(): void { throw new InvalidBookingException('Booking is already completed.'); }
  startTravel(): void { throw new InvalidBookingException('Booking is already completed.'); }
  arrive(): void { throw new InvalidBookingException('Booking is already completed.'); }
  startWork(): void { throw new InvalidBookingException('Booking is already completed.'); }
  complete(): void { throw new InvalidBookingException('Booking is already completed.'); }
  cancel(): void { throw new InvalidBookingException('Completed bookings cannot be cancelled. File a warranty claim or complaint instead.'); }
}

export class RejectedState implements IBookingState {
  readonly status: BookingStatus = 'REJECTED';

  accept(): void { throw new InvalidBookingException('Rejected booking cannot be reopened.'); }
  reject(): void { throw new InvalidBookingException('Already rejected.'); }
  startTravel(): void { throw new InvalidBookingException('Booking was rejected.'); }
  arrive(): void { throw new InvalidBookingException('Booking was rejected.'); }
  startWork(): void { throw new InvalidBookingException('Booking was rejected.'); }
  complete(): void { throw new InvalidBookingException('Booking was rejected.'); }
  cancel(): void { throw new InvalidBookingException('Already rejected.'); }
}

export class CancelledState implements IBookingState {
  readonly status: BookingStatus = 'CANCELLED';

  accept(): void { throw new InvalidBookingException('Cancelled booking cannot be accepted.'); }
  reject(): void { throw new InvalidBookingException('Already cancelled.'); }
  startTravel(): void { throw new InvalidBookingException('Booking was cancelled.'); }
  arrive(): void { throw new InvalidBookingException('Booking was cancelled.'); }
  startWork(): void { throw new InvalidBookingException('Booking was cancelled.'); }
  complete(): void { throw new InvalidBookingException('Booking was cancelled.'); }
  cancel(): void { throw new InvalidBookingException('Already cancelled.'); }
}

export class BookingContext {
  private state: IBookingState;
  private history: { status: BookingStatus; note?: string; timestamp: string }[] = [];

  constructor(initialStatus: BookingStatus = 'REQUESTED') {
    this.state = this.resolveState(initialStatus);
    this.history.push({
      status: initialStatus,
      note: 'Initial state created',
      timestamp: new Date().toISOString(),
    });
  }

  private resolveState(status: BookingStatus): IBookingState {
    switch (status) {
      case 'REQUESTED': return new RequestedState();
      case 'ACCEPTED': return new AcceptedState();
      case 'ON_THE_WAY': return new OnTheWayState();
      case 'ARRIVED': return new ArrivedState();
      case 'IN_PROGRESS': return new InProgressState();
      case 'COMPLETED': return new CompletedState();
      case 'REJECTED': return new RejectedState();
      case 'CANCELLED': return new CancelledState();
      default: return new RequestedState();
    }
  }

  public getStatus(): BookingStatus {
    return this.state.status;
  }

  public getHistory() {
    return [...this.history];
  }

  public transitionTo(nextState: IBookingState, note?: string): void {
    this.state = nextState;
    this.history.push({
      status: nextState.status,
      note,
      timestamp: new Date().toISOString(),
    });
  }

  public accept(role: UserRole): void { this.state.accept(this, role); }
  public reject(role: UserRole, reason?: string): void { this.state.reject(this, role, reason); }
  public startTravel(role: UserRole): void { this.state.startTravel(this, role); }
  public arrive(role: UserRole): void { this.state.arrive(this, role); }
  public startWork(role: UserRole): void { this.state.startWork(this, role); }
  public complete(role: UserRole): void { this.state.complete(this, role); }
  public cancel(role: UserRole, reason?: string): void { this.state.cancel(this, role, reason); }
}

// ============================================================================
// 5. OBSERVER PATTERN: Booking & Platform Notification System
// ============================================================================
export interface PlatformEvent {
  type: 'BOOKING_CREATED' | 'BOOKING_ACCEPTED' | 'BOOKING_COMPLETED' | 'BOOKING_CANCELLED' | 'PAYMENT_RECEIVED' | 'COMPLAINT_FILED';
  payload: Record<string, unknown>;
  timestamp: string;
}

export interface IObserver {
  onEvent(event: PlatformEvent): void;
}

export class BookingNotificationSubject {
  private observers: IObserver[] = [];

  public attach(observer: IObserver): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  public detach(observer: IObserver): void {
    this.observers = this.observers.filter((obs) => obs !== observer);
  }

  public notify(event: PlatformEvent): void {
    for (const observer of this.observers) {
      try {
        observer.onEvent(event);
      } catch (err) {
        console.error('Observer error handling event:', err);
      }
    }
  }
}

// ============================================================================
// 6. FACTORY PATTERN: Service Providers & Services
// ============================================================================
export abstract class AbstractServiceProvider {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly profession: string,
    public readonly baseVisitingFee: number,
    public readonly hourlyRate: number
  ) {}

  abstract getSpecialtyDescription(): string;
  abstract calculateEstimatedHours(serviceType: string): number;
}

export class PlumberProvider extends AbstractServiceProvider {
  constructor(id: string, name: string, baseVisitingFee = 299, hourlyRate = 350) {
    super(id, name, 'Plumbing Specialist', baseVisitingFee, hourlyRate);
  }

  getSpecialtyDescription(): string {
    return 'Certified in high-pressure piping, drain snake clearing, bathroom fittings, and RO water lines.';
  }

  calculateEstimatedHours(serviceType: string): number {
    if (serviceType.toLowerCase().includes('leak') || serviceType.toLowerCase().includes('tap')) return 1;
    if (serviceType.toLowerCase().includes('pipeline') || serviceType.toLowerCase().includes('installation')) return 3;
    return 2;
  }
}

export class ElectricianProvider extends AbstractServiceProvider {
  constructor(id: string, name: string, baseVisitingFee = 249, hourlyRate = 300) {
    super(id, name, 'Master Electrician', baseVisitingFee, hourlyRate);
  }

  getSpecialtyDescription(): string {
    return 'Licensed for short circuit diagnosis, switchboard overhauls, inverter wiring, and MCB panels.';
  }

  calculateEstimatedHours(serviceType: string): number {
    if (serviceType.toLowerCase().includes('switch') || serviceType.toLowerCase().includes('fan')) return 1;
    if (serviceType.toLowerCase().includes('wiring') || serviceType.toLowerCase().includes('mcb')) return 3;
    return 1.5;
  }
}

export class ACTechnicianProvider extends AbstractServiceProvider {
  constructor(id: string, name: string, baseVisitingFee = 399, hourlyRate = 450) {
    super(id, name, 'HVAC & AC Technician', baseVisitingFee, hourlyRate);
  }

  getSpecialtyDescription(): string {
    return 'Certified split and inverter AC gas filling, compressor repair, foam jet cleaning, and copper piping.';
  }

  calculateEstimatedHours(serviceType: string): number {
    if (serviceType.toLowerCase().includes('cleaning') || serviceType.toLowerCase().includes('service')) return 1.5;
    if (serviceType.toLowerCase().includes('gas') || serviceType.toLowerCase().includes('installation')) return 2.5;
    return 2;
  }
}

export class CarpenterProvider extends AbstractServiceProvider {
  constructor(id: string, name: string, baseVisitingFee = 299, hourlyRate = 350) {
    super(id, name, 'Furniture & Woodcraft Specialist', baseVisitingFee, hourlyRate);
  }

  getSpecialtyDescription(): string {
    return 'Modular furniture assembly, door hinge repair, lock fixing, and custom woodwork.';
  }

  calculateEstimatedHours(serviceType: string): number {
    if (serviceType.toLowerCase().includes('lock') || serviceType.toLowerCase().includes('hinge')) return 1;
    return 2.5;
  }
}

export class GeneralProvider extends AbstractServiceProvider {
  constructor(id: string, name: string, profession: string, baseVisitingFee = 249, hourlyRate = 300) {
    super(id, name, profession, baseVisitingFee, hourlyRate);
  }

  getSpecialtyDescription(): string {
    return `Verified professional for ${this.profession} services.`;
  }

  calculateEstimatedHours(): number {
    return 2;
  }
}

export class ServiceProviderFactory {
  public static create(
    categorySlug: string,
    id: string,
    name: string,
    baseFee?: number,
    hourlyRate?: number
  ): AbstractServiceProvider {
    const slug = categorySlug.toLowerCase();
    if (slug.includes('plumb')) return new PlumberProvider(id, name, baseFee, hourlyRate);
    if (slug.includes('elect')) return new ElectricianProvider(id, name, baseFee, hourlyRate);
    if (slug.includes('ac') || slug.includes('air-conditioner')) return new ACTechnicianProvider(id, name, baseFee, hourlyRate);
    if (slug.includes('carpent') || slug.includes('furniture')) return new CarpenterProvider(id, name, baseFee, hourlyRate);
    return new GeneralProvider(id, name, categorySlug, baseFee, hourlyRate);
  }
}
