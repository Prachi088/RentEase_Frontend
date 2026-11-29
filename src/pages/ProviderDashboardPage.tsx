import React, { useState, useEffect } from 'react';
import { useAuth } from '../store/authContext';
import { listingService } from '../services/listingService';
import { bookingService } from '../services/bookingService';
import { AnyListing, Booking } from '../types';
import { CreateListingModal } from '../components/listings/CreateListingModal';
import { Link } from 'react-router-dom';
import {
  Plus,
  Building,
  Car,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Layers,
  Check,
  ShieldCheck,
  AlertCircle,
  Eye,
  LogIn,
  Archive,
} from 'lucide-react';

const ListingThumbnail: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [failed, setFailed] = useState(!src);
  if (failed) return <div className="grid h-10 w-12 shrink-0 place-items-center rounded-lg bg-[#f1f1ed] text-[9px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">No photo</div>;
  return <img src={src} alt={alt} className="h-10 w-12 shrink-0 rounded-lg object-cover" onError={() => setFailed(true)} />;
};

export const ProviderDashboardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [providerListings, setProviderListings] = useState<AnyListing[]>([]);
  const [incomingBookings, setIncomingBookings] = useState<Booking[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadProviderData = async () => {
      const lRes = await listingService.getProviderListings();
      if (lRes.success && lRes.data) {
        setProviderListings(lRes.data.filter((listing) => listing.status !== 'ARCHIVED'));
      } else {
        setErrorMessage(lRes.message || 'Your listings could not be loaded.');
      }

      const bRes = await bookingService.getProviderBookings();
      if (bRes.success && bRes.data) {
        setIncomingBookings(bRes.data);
      } else {
        setErrorMessage(bRes.message || 'Booking requests could not be loaded.');
      }
    };
    loadProviderData();
  }, [user]);

  const handleListingCreated = async (newListing: AnyListing) => {
    const res = await listingService.createListing(newListing);
    if (res.success && res.data) {
      setProviderListings((prev) => [res.data!, ...prev]);
      setSuccessToast(`"${res.data.title}" was saved. Current status: ${res.data.status}.`);
      setTimeout(() => setSuccessToast(null), 5000);
      setErrorMessage(null);
    } else {
      setErrorMessage(res.message || 'The listing was not saved. Please check the listing form and try again.');
    }
    return res;
  };

  const handleBookingDecision = async (bookingId: string, status: 'CONFIRMED' | 'REJECTED') => {
    const response = await bookingService.updateBookingStatus(bookingId, status);
    if (!response.success || !response.data) {
      setErrorMessage(response.message || 'The booking decision could not be saved.');
      return;
    }
    setErrorMessage(null);
    setIncomingBookings((bookings) => bookings.map((booking) => booking.id === bookingId ? response.data! : booking));
  };

  const handleArchiveListing = async (listing: AnyListing) => {
    if (!window.confirm(`Archive “${listing.title}”? It will disappear from public search but remain in the database for booking records.`)) return;
    const result = await listingService.archiveListing(listing.id);
    if (!result.success) { setErrorMessage(result.message || 'The listing could not be archived.'); return; }
    setProviderListings((items) => items.filter((item) => item.id !== listing.id));
    setSuccessToast('Listing archived and removed from public search.');
    setErrorMessage(null);
    window.setTimeout(() => setSuccessToast(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
          <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#92958a]">Business workspace</p>
          <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
            <a href="#overview" className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#f8f6f0] dark:text-slate-200">Overview</a>
            <a href="#listings" className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#f8f6f0] dark:text-slate-200">My Listings</a>
            <button onClick={() => setIsAddModalOpen(true)} className="rounded-xl bg-[#244a3a] px-3 py-2.5 text-left text-xs font-semibold text-white">+ Add New Listing</button>
            <a href="#requests" className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#f8f6f0] dark:text-slate-200">Booking Requests</a>
            <Link to="/search?category=RESIDENTIAL" className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#f8f6f0] dark:text-slate-200">Properties</Link>
            <Link to="/search?category=VEHICLE" className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#f8f6f0] dark:text-slate-200">Vehicles</Link>
            <Link to="/search?category=EVENT" className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#f8f6f0] dark:text-slate-200">Venues</Link>
          </nav>
        </aside>
        <main id="overview" className="min-w-0">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Your provider workspace</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Welcome to your business dashboard{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage your listings and respond to customer booking requests.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition active:scale-98"
          >
            <Plus className="h-4 w-4" />
            <span>Add a listing</span>
          </button>
        </div>

        {/* Activity overview uses values returned by the API. */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-400">Total listings</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-black text-slate-900 dark:text-white">
                {providerListings.length}
              </span>
              <span className="text-xs font-medium text-slate-500">In your portfolio</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-400">Pending Booking Requests</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-black text-indigo-600 dark:text-indigo-400">
                {incomingBookings.filter((booking) => booking.status === 'PENDING').length}
              </span>
              <span className="text-xs font-bold text-indigo-600">Requires Action</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"><span className="text-xs font-semibold text-slate-400">Active listings</span><div className="mt-2 flex items-baseline justify-between"><span className="font-display text-2xl font-black text-slate-900 dark:text-white">{providerListings.filter((item) => item.status === 'ACTIVE').length}</span><span className="text-xs text-slate-500">Available in catalogue</span></div></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"><span className="text-xs font-semibold text-slate-400">All booking requests</span><div className="mt-2 flex items-baseline justify-between"><span className="font-display text-2xl font-black text-slate-900 dark:text-white">{incomingBookings.length}</span><span className="text-xs text-slate-500">For your listings</span></div></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"><span className="text-xs font-semibold text-slate-400">Confirmed bookings</span><div className="mt-2 flex items-baseline justify-between"><span className="font-display text-2xl font-black text-slate-900 dark:text-white">{incomingBookings.filter((booking) => booking.status === 'CONFIRMED').length}</span><span className="text-xs text-slate-500">Accepted requests</span></div></div>
        </div>

        {/* MANAGED LISTINGS TABLE */}
        <div id="listings" className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
          <div className="flex items-center justify-between pb-4">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              My Rental Listings
            </h3>
            <span className="text-xs text-slate-400">Showing {providerListings.length} properties/assets</span>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 uppercase font-bold text-[11px] text-slate-400">
                <th className="py-2.5 px-3">Asset</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Lister Model</th>
                <th className="py-2.5 px-3">Tariff</th>
                <th className="py-2.5 px-3">Deposit</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {providerListings.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3">
                      <ListingThumbnail src={item.images[0]} alt={item.title} />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-400">{item.location.locality}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-semibold uppercase text-slate-600 dark:text-slate-300">
                    {item.category}
                  </td>
                  <td className="py-3 px-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {item.listerType}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                    ₹{item.price.toLocaleString('en-IN')} {item.priceUnit}
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    ₹{item.securityDeposit.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        item.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button onClick={() => void handleArchiveListing(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5d4ca] px-2.5 py-1.5 text-[10px] font-semibold text-[#91553e] transition hover:bg-[#fbefea]" aria-label={`Archive ${item.title}`}>
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* INCOMING BOOKING REQUESTS */}
        <div id="requests" className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
            Rental Bookings & Handover Approvals
          </h3>

          <div className="space-y-3 text-xs">
            {incomingBookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {b.listingTitle}
                    </span>
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {b.status}
                    </span>
                  </div>
                  <div className="text-slate-500 mt-1">
                    Customer: <span className="font-semibold text-slate-700 dark:text-slate-300">{b.customerName}</span>
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Period: {b.startDate} to {b.endDate} • Amount: ₹{b.totalAmount.toLocaleString('en-IN')}
                  </div>
                </div>

                {b.status === 'PENDING' && <div className="flex items-center gap-2">
                  <button onClick={() => handleBookingDecision(b.id, 'CONFIRMED')} className="flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" /><span>Accept</span>
                  </button>
                  <button onClick={() => handleBookingDecision(b.id, 'REJECTED')} className="flex items-center gap-1 rounded-xl border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">
                    <XCircle className="h-3.5 w-3.5" /><span>Reject</span>
                  </button>
                </div>}
              </div>
            ))}
          </div>
        </div>
        </main>
        </div>
      </div>

      {/* Toast Notification */}
      {errorMessage && <div role="alert" className="fixed bottom-6 left-6 z-50 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errorMessage}</div>}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-xl animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-4 w-4" />
          <span>{successToast}</span>
        </div>
      )}

      {/* CREATE & PUBLISH LISTING MODAL */}
      <CreateListingModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onListingCreated={handleListingCreated}
      />
    </div>
  );
};
