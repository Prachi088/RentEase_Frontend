import React, { useState, useEffect } from 'react';
import { AnyListing, Booking } from '../../types';
import { useAuth } from '../../store/authContext';
import { useOffline } from '../../store/offlineContext';
import { bookingService } from '../../services/bookingService';
import {
  X,
  Calendar,
  User,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  WifiOff,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface BookingModalProps {
  listing: AnyListing;
  isOpen: boolean;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ listing, isOpen, onClose }) => {
  const { user } = useAuth();
  const { isOnline } = useOffline();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [submitError, setSubmitError] = useState<string>('');

  // Form State
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState<string>(tomorrow);
  const [endDate, setEndDate] = useState<string>(new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10));
  const [durationUnits, setDurationUnits] = useState<number>(3);
  const [customerName, setCustomerName] = useState<string>(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState<string>(user?.phone || '+91 98765 43210');
  const [customerEmail, setCustomerEmail] = useState<string>(user?.email || '');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (user) {
      if (!customerName && user.name) setCustomerName(user.name);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
      if (user.phone && customerPhone === '+91 98765 43210') setCustomerPhone(user.phone);
    }
  }, [user]);

  if (!isOpen) return null;

  // Price calculations
  const baseAmount = listing.price * durationUnits;
  const serviceFee = 0;
  const taxes = 0;
  const securityDeposit = listing.securityDeposit;
  const totalAmount = baseAmount + securityDeposit;

  const handleConfirmBooking = async () => {
    setSubmitError('');
    if (!user) {
      setSubmitError('Sign in before requesting a booking.');
      return;
    }
    if (!isOnline) {
      setSubmitError('You are offline. Reconnect before submitting a booking request.');
      return;
    }
    if (!startDate || !endDate || endDate <= startDate) {
      setSubmitError('Choose an end date after the start date.');
      return;
    }
    setIsSubmitting(true);

    const bookingPayload: Omit<Booking, 'id' | 'createdAt'> = {
      listingId: listing.id,
      listingTitle: listing.title,
      listingCategory: listing.category,
      listingImage: listing.images[0],
      customerId: user?.id || 'usr_guest',
      customerName: customerName.trim() || user?.name || 'Guest Renter',
      customerPhone: customerPhone.trim() || '+91 98765 43210',
      customerEmail: customerEmail.trim() || user?.email || 'guest@rentease.in',
      providerId: listing.listerId,
      providerName: listing.listerName,
      startDate,
      endDate,
      durationString: `${durationUnits} ${listing.priceUnit.replace('/', '')}s`,
      baseAmount,
      serviceFee,
      securityDeposit,
      taxes,
      discountAmount: 0,
      totalAmount,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      paymentMethod: 'UPI',
      transactionId: '',
      notes,
    };

    const res = await bookingService.createBooking(bookingPayload);
    setIsSubmitting(false);

    if (res.success && res.data) {
      setConfirmedBooking(res.data);
      setStep(4);
    } else {
      setSubmitError(res.message || 'The booking request could not be submitted.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="relative my-8 w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
        >
          <X className="h-5 w-5" />
        </button>

        {submitError && (
          <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Explain offline restriction without implying that a booking was saved. */}
        {!isOnline && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-900 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/60 dark:border-amber-900/60">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>
              Booking requests need a live connection so the server can confirm dates and prevent conflicts.
            </span>
          </div>
        )}

        {/* Booking request steps */}
        {step <= 3 && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              <span className={step === 1 ? 'text-indigo-600 dark:text-indigo-400' : ''}>1. Dates</span>
              <span className={step === 2 ? 'text-indigo-600 dark:text-indigo-400' : ''}>2. Details</span>
              <span className={step === 3 ? 'text-indigo-600 dark:text-indigo-400' : ''}>3. Request</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* STEP 1: Rental Details & Dates */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Rental Schedule & Duration
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select your required schedule for "{listing.title}".
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Start Date / Move-in
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  End Date / Handover
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Duration ({listing.priceUnit.replace('/', '')}s)
              </label>
              <div className="mt-1.5 flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="36"
                  value={durationUnits}
                  onChange={(e) => setDurationUnits(Math.max(1, Number(e.target.value)))}
                  className="w-24 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <span className="text-xs text-slate-500">
                  Rate: ₹{listing.price.toLocaleString('en-IN')} {listing.priceUnit}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Refundable Deposit:</span>{' '}
              ₹{listing.securityDeposit.toLocaleString('en-IN')} (amount stated by the provider; payment is not processed in RentEase).
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Customer Information */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Renter Information & Verification
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Provide renter details for digital agreement generation.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name (as per Govt ID)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Special Instructions or Handover Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Flight arrives at 8 AM, preferred key pickup time..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Booking Request Review */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Review your booking request
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This is an estimate based on the listing price and stated deposit. No payment is collected here.
            </p>

            {/* Price Ledger */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/70 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Base Rent ({durationUnits} × ₹{listing.price.toLocaleString('en-IN')})</span>
                <span className="font-semibold text-slate-900 dark:text-white">₹{baseAmount.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Refundable Security Deposit</span>
                <span className="font-semibold text-slate-900 dark:text-white">₹{securityDeposit.toLocaleString('en-IN')}</span>
              </div>

              <div className="border-t border-slate-200 pt-3 flex justify-between items-baseline dark:border-slate-700">
                <span className="text-sm font-bold text-slate-900 dark:text-white">Estimated total</span>
                <span className="font-display text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Submitting…' : 'Send booking request'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Booking request summary */}
        {step === 4 && confirmedBooking && (
          <div className="space-y-5 text-center py-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Booking Request Submitted
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Booking ID:{' '}
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {confirmedBooking.id}
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left dark:border-slate-800 dark:bg-slate-800/70 text-xs space-y-2">
              <div className="font-semibold text-slate-900 dark:text-white text-sm">
                {confirmedBooking.listingTitle}
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Dates:</span>
                <span className="font-medium">{confirmedBooking.startDate} to {confirmedBooking.endDate}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Booking status:</span>
                <span className="font-semibold">{confirmedBooking.status}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Estimated amount:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ₹{confirmedBooking.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-center pt-2">
              <button
                onClick={() => {
                  onClose();
                  navigate('/dashboard');
                }}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
              >
                View My Bookings
              </button>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};
