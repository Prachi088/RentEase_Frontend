import React, { useState, useEffect } from 'react';
import { useAuth } from '../store/authContext';
import { useWishlist } from '../store/wishlistContext';
import { bookingService } from '../services/bookingService';
import { listingService } from '../services/listingService';
import { paymentService } from '../services/platformServices';
import { Booking, AnyListing, PaymentRecord } from '../types';
import { ListingCard } from '../components/listings/ListingCard';
import {
  Calendar,
  Heart,
  CreditCard,
  FileText,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Download,
  AlertTriangle,
  ArrowRight,
  User,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export const CustomerDashboardPage: React.FC<{ initialTab?: string }> = ({ initialTab = 'overview' }) => {
  const { user } = useAuth();
  const { wishlistIds } = useWishlist();
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<string>(requestedTab === 'wishlist' ? 'wishlist' : initialTab);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wishlistListings, setWishlistListings] = useState<AnyListing[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selectedBookingForReceipt, setSelectedBookingForReceipt] = useState<Booking | null>(null);

  useEffect(() => {
    if (requestedTab === 'wishlist') setActiveTab('wishlist');
  }, [requestedTab]);

  useEffect(() => {
    if (!user) return;
    const loadData = async () => {
      // Load bookings
      const bRes = await bookingService.getBookingsForUser(user.id);
      if (bRes.success && bRes.data) setBookings(bRes.data);

      // Load all listings to filter wishlist
      const lRes = await listingService.getListings();
      if (lRes.success && lRes.data) {
        setWishlistListings(lRes.data.filter((item) => wishlistIds.includes(item.id)));
      }

      // Load payments
      const pRes = await paymentService.getPaymentHistory();
      if (pRes.success && pRes.data) setPayments(pRes.data);
    };

    loadData();
  }, [user?.id, wishlistIds]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Cancel this booking request? RentEase has not processed a payment.')) {
      return;
    }
    const res = await bookingService.cancelBooking(bookingId, 'Cancelled by customer via dashboard.');
    if (res.success && user) {
      const bRes = await bookingService.getBookingsForUser(user.id);
      if (bRes.success && bRes.data) setBookings(bRes.data);
      alert('Booking request cancelled. No refund was initiated by RentEase.');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 py-16 px-4 transition-colors flex items-center justify-center">
        <div className="max-w-md w-full text-center rounded-3xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <User className="h-8 w-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Please Sign In
          </h2>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Sign in to view your bookings, saved rentals, payment receipts, and dispute history.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/login"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-indigo-700 transition text-center"
            >
              Sign In to Your Account
            </Link>
            <Link
              to="/search"
              className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition text-center"
            >
              Explore Available Rentals
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
          <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#92958a]">Your space</p>
          <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
            {[{ id: 'bookings', label: 'Overview', icon: Calendar }, { id: 'bookings', label: 'My Bookings', icon: Clock }, { id: 'wishlist', label: 'Favourites', icon: Heart }, { id: 'payments', label: 'Payments', icon: CreditCard }, { id: 'documents', label: 'Agreements', icon: FileText }, { id: 'profile', label: 'My Profile', icon: User }].map(({ id, label, icon: Icon }) => <button key={label} onClick={() => setActiveTab(id === 'bookings' ? 'bookings' : id)} className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${activeTab === id ? 'bg-[#edf1e9] text-[#244a3a]' : 'text-slate-600 hover:bg-[#f8f6f0] dark:text-slate-300'}`}><Icon className="h-4 w-4"/>{label}</button>)}
            <Link to="/search" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-[#f8f6f0] dark:text-slate-300"><ArrowRight className="h-4 w-4"/>Explore Rentals</Link>
          </nav>
        </aside>
        <main className="min-w-0">
        {/* Profile Banner */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {user.avatarUrl ? <img src={user.avatarUrl} alt={user.name} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-indigo-500/20" /> : <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[#244a3a] font-display text-2xl font-semibold text-white">{user.name?.charAt(0).toUpperCase() || 'R'}</div>}
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-[.16em] text-[#78866b]">Welcome back</p>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {user.name}
                  </h1>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {user.role}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>{user.email}</span>
                  {user.phone && <><span>•</span><span>{user.phone}</span><span>•</span></>}
                  <span className="flex items-center gap-1 text-emerald-600 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5" /> Account registered
                  </span>
                </div>
              </div>
            </div>

            {/* Quick stats */}
          <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800"><span className="text-slate-400 font-medium">Total Bookings</span><p className="font-display text-lg font-bold text-slate-900 dark:text-white">{bookings.length}</p></div>
              <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800">
                <span className="text-slate-400 font-medium">Upcoming</span>
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {bookings.filter((b) => b.status === 'CONFIRMED' || b.status === 'ACTIVE').length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800"><span className="text-slate-400 font-medium">Pending</span><p className="font-display text-lg font-bold text-slate-900 dark:text-white">{bookings.filter((b) => b.status === 'PENDING' || b.status === 'REQUESTED').length}</p></div>
              <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800">
                <span className="text-slate-400 font-medium">Saved Items</span>
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {wishlistIds.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold space-x-2 sm:space-x-4 mb-6 overflow-x-auto">
          {[
            { id: 'bookings', label: 'Overview & Bookings', icon: Calendar, count: bookings.length },
            { id: 'wishlist', label: 'Saved Wishlist', icon: Heart, count: wishlistListings.length },
            { id: 'payments', label: 'Payments', icon: CreditCard, count: payments.length },
            { id: 'documents', label: 'Agreements', icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-3 py-3 transition whitespace-nowrap ${
                  active
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.2 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: MY BOOKINGS */}
        {(activeTab === 'bookings' || activeTab === 'overview') && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                <Calendar className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-2 font-bold text-slate-800 dark:text-white text-sm">
                  No active or past bookings
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  You haven't reserved any apartments, vehicles, or event venues yet.
                </p>
                <Link
                  to="/search"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  <span>Explore Listings</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              bookings.map((booking) => {
                const isConfirmed = booking.status === 'CONFIRMED';
                const isCompleted = booking.status === 'COMPLETED';
                const isPending = booking.status === 'PENDING' || booking.status === 'REQUESTED';

                return (
                  <div
                    key={booking.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start gap-4">
                      {booking.listingImage ? <img src={booking.listingImage} alt={booking.listingTitle} className="h-20 w-24 rounded-xl object-cover shrink-0" /> : <div className="grid h-20 w-24 shrink-0 place-items-center rounded-xl bg-[#efece3] text-xs text-[#777970]">No photo</div>}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                              isConfirmed
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : isPending
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : isCompleted || booking.status === 'CANCELLED'
                                ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {booking.status}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">{booking.id}</span>
                        </div>

                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                          {booking.listingTitle}
                        </h4>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {booking.startDate} to {booking.endDate} ({booking.durationString})
                          </span>
                          <span>•</span>
                          <span>Provider: {booking.providerName}</span>
                        </div>

                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          Estimated total: ₹{booking.totalAmount.toLocaleString('en-IN')} · Deposit stated by provider: ₹{booking.securityDeposit.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-center">
                      <button
                        onClick={() => setSelectedBookingForReceipt(booking)}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Receipt</span>
                      </button>

                      <Link
                        to={`/listing/${booking.listingId}`}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                      >
                        View Asset
                      </Link>

                      {isConfirmed && (
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: SAVED WISHLIST */}
        {activeTab === 'wishlist' && (
          <div>
            {wishlistListings.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                <Heart className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-2 font-bold text-slate-800 dark:text-white text-sm">
                  Wishlist is empty
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Click the heart icon on any listing to pin items here for easy access.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {wishlistListings.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PAYMENTS & INVOICES */}
        {activeTab === 'payments' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
              Payment history
            </h3>
            {!payments.length && <p className="mb-4 text-sm text-slate-500">Payment processing is not configured; no payment records are available.</p>}
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-bold text-[11px]">
                  <th className="py-2.5 px-3">Transaction ID</th>
                  <th className="py-2.5 px-3">Booking Reference</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Base Rent</th>
                  <th className="py-2.5 px-3">Security Deposit</th>
                  <th className="py-2.5 px-3">Total Paid</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-3 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      {p.transactionId}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                      {p.bookingId}
                    </td>
                    <td className="py-3 px-3 text-slate-500">{p.date}</td>
                    <td className="py-3 px-3 font-medium">{p.paymentMethod}</td>
                    <td className="py-3 px-3">₹{p.amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-slate-500">₹{(p.depositHeld ?? 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                      ₹{(p.totalPaid ?? p.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3">
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: RENTAL AGREEMENTS */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                Rental agreements
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Digital agreements are not currently configured. Confirm any agreement directly with the provider.
              </p>

              <div className="rounded-xl bg-[#f8f6f0] p-4 text-sm text-slate-600">Digital agreement creation and e-signing are not available yet. Confirm any rental contract directly with the provider before paying or moving in.</div>
            </div>
          </div>
        )}
        {activeTab === 'profile' && <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase tracking-wider text-[#78866b]">Account details</p><h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">{user.name}</h2><dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs text-slate-500">Email</dt><dd className="mt-1 text-sm font-medium">{user.email}</dd></div><div><dt className="text-xs text-slate-500">Phone</dt><dd className="mt-1 text-sm font-medium">{user.phone || 'Not provided'}</dd></div><div><dt className="text-xs text-slate-500">Account role</dt><dd className="mt-1 text-sm font-medium">Customer</dd></div></dl></section>}
        </main>
        </div>

      {/* RECEIPT MODAL */}
      {selectedBookingForReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Booking request summary
              </div>
              <button
                onClick={() => setSelectedBookingForReceipt(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Receipt No:</span>
                <span className="font-mono font-bold text-indigo-600">Payment not processed</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Booking Reference:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{selectedBookingForReceipt.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Listing:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedBookingForReceipt.listingTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Period:</span>
                <span>{selectedBookingForReceipt.startDate} to {selectedBookingForReceipt.endDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Provider:</span>
                <span>{selectedBookingForReceipt.providerName}</span>
              </div>

              <div className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-1.5">
                <div className="flex justify-between">
                  <span>Base Rent:</span>
                  <span>₹{selectedBookingForReceipt.baseAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service fee & taxes (estimate):</span>
                  <span>₹{(selectedBookingForReceipt.serviceFee + selectedBookingForReceipt.taxes).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Security Deposit (stated by provider):</span>
                  <span>₹{selectedBookingForReceipt.securityDeposit.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-bold text-sm text-slate-900 dark:text-white">
                  <span>Estimated total:</span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    ₹{selectedBookingForReceipt.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                window.print();
                setSelectedBookingForReceipt(null);
              }}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Print booking summary
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
