import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PlatformSettings,
  StandardPricingStrategy,
  EmergencyPricingStrategy,
  WeekendPricingStrategy,
  PricingContext,
  BookingContext,
  ServiceProviderFactory,
  PlumberProvider,
  ElectricianProvider,
  PaymentContext,
} from './patterns.ts';
import { InvalidBookingException, UnauthorizedAccessException } from './exceptions.ts';

test('Singleton: PlatformSettings maintains a single shared instance', () => {
  const instance1 = PlatformSettings.getInstance();
  const instance2 = PlatformSettings.getInstance();
  assert.strictEqual(instance1, instance2);
  assert.strictEqual(instance1.getCommissionRate(), 0.12);
  assert.strictEqual(instance1.getTaxRate(), 0.05);
});

test('Strategy: Pricing calculation computes standard vs emergency surcharge', () => {
  const standardStrategy = new StandardPricingStrategy();
  const emergencyStrategy = new EmergencyPricingStrategy();

  const standard = standardStrategy.calculate({
    baseVisitingFee: 200,
    hourlyRate: 300,
    estimatedHours: 2,
    materialsCost: 100,
  });

  // Base 200 + Labour (2*300 = 600) + Materials 100 = 900 subtotal
  assert.strictEqual(standard.baseCharge, 200);
  assert.strictEqual(standard.labourCharge, 600);
  assert.strictEqual(standard.subtotal, 900);
  assert.ok(standard.total > 900);

  const emergency = emergencyStrategy.calculate({
    baseVisitingFee: 200,
    hourlyRate: 300,
    estimatedHours: 2,
    materialsCost: 100,
    isEmergency: true,
  });

  assert.ok(emergency.emergencyCharge > 0);
  assert.ok(emergency.total > standard.total);
});

test('State Pattern: Proper booking lifecycle transition from Requested to Completed', () => {
  const booking = new BookingContext('REQUESTED');
  assert.strictEqual(booking.getStatus(), 'REQUESTED');

  // Customer cannot accept; provider or admin must
  assert.throws(() => {
    booking.accept('CUSTOMER');
  }, UnauthorizedAccessException);

  booking.accept('SERVICE_PROVIDER');
  assert.strictEqual(booking.getStatus(), 'ACCEPTED');

  booking.startTravel('SERVICE_PROVIDER');
  assert.strictEqual(booking.getStatus(), 'ON_THE_WAY');

  booking.arrive('SERVICE_PROVIDER');
  assert.strictEqual(booking.getStatus(), 'ARRIVED');

  booking.startWork('SERVICE_PROVIDER');
  assert.strictEqual(booking.getStatus(), 'IN_PROGRESS');

  booking.complete('SERVICE_PROVIDER');
  assert.strictEqual(booking.getStatus(), 'COMPLETED');

  // Completed booking cannot be cancelled
  assert.throws(() => {
    booking.cancel('CUSTOMER');
  }, InvalidBookingException);
});

test('Factory Pattern: Creates specialized service providers', () => {
  const plumber = ServiceProviderFactory.create('plumbing', 'P1', 'Amit Sharma');
  assert.ok(plumber instanceof PlumberProvider);
  assert.strictEqual(plumber.calculateEstimatedHours('tap leak repair'), 1);

  const electrician = ServiceProviderFactory.create('electrical', 'E1', 'Ravi Verma');
  assert.ok(electrician instanceof ElectricianProvider);
  assert.strictEqual(electrician.calculateEstimatedHours('mcb panel wiring'), 3);
});

test('Payment Strategy: Processes UPI and Cash After Service', async () => {
  const upiContext = new PaymentContext('UPI');
  const upiResult = await upiContext.executePayment(500, { upiId: 'user@okhdfc' });
  assert.strictEqual(upiResult.status, 'SUCCESS');
  assert.ok(upiResult.transactionId.startsWith('TXN_UPI_'));

  const cashContext = new PaymentContext('CASH_AFTER_SERVICE');
  const cashResult = await cashContext.executePayment(500, { providerConfirmed: false });
  assert.strictEqual(cashResult.status, 'PENDING');
});
