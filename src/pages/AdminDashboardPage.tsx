import React, { useState, useEffect } from 'react';
import { verificationService, disputeService } from '../services/platformServices';
import { listingService } from '../services/listingService';
import { AnyListing, VerificationItem, Dispute } from '../types';
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  XCircle,
  Eye,
  Scale,
  Users,
  Building,
  TrendingUp,
  Clock,
  ExternalLink,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [verifications, setVerifications] = useState<VerificationItem[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [pendingListings, setPendingListings] = useState<AnyListing[]>([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [pendingError, setPendingError] = useState('');
  const [listingNotice, setListingNotice] = useState('');
  const [listingActionId, setListingActionId] = useState('');
  const [activeTab, setActiveTab] = useState<'listings' | 'verifications' | 'disputes'>('listings');

  useEffect(() => {
    const loadAdminData = async () => {
      const vRes = await verificationService.getVerifications();
      if (vRes.success && vRes.data) setVerifications(vRes.data);

      const dRes = await disputeService.getDisputes();
      if (dRes.success && dRes.data) setDisputes(dRes.data);

      const listingRes = await listingService.getPendingAdminListings();
      if (listingRes.success && listingRes.data) setPendingListings(listingRes.data);
      else setPendingError(listingRes.message || 'Pending listings could not be loaded.');
      setPendingLoading(false);
    };
    loadAdminData();
  }, []);

  const handleVerifyStatus = async (id: string, status: VerificationItem['status']) => {
    const res = await verificationService.updateVerification(id, status);
    if (res.success && res.data) {
      setVerifications((prev) => prev.map((v) => (v.id === id ? res.data! : v)));
      alert(`Asset verification status updated to ${status}. Badge updated across marketplace.`);
    }
  };

  const handleListingReview = async (listing: AnyListing, approved: boolean) => {
    setListingActionId(listing.id);
    setListingNotice('');
    setPendingError('');
    const response = await listingService.reviewAdminListing(listing.id, approved);
    setListingActionId('');
    if (!response.success) {
      setPendingError(response.message || 'The listing review could not be saved.');
      return;
    }
    setPendingListings((current) => current.filter((item) => item.id !== listing.id));
    setListingNotice(approved
      ? `“${listing.title}” is approved and now available in the public catalogue.`
      : `“${listing.title}” was rejected and will remain hidden from customers.`);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              <Scale className="h-3.5 w-3.5" />
              <span>Trust, Compliance & Mediation Console</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Platform Administration & Dispute Desk
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Review property title deeds, solve deposit conflicts, and maintain 100% marketplace transparency.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Marketplace: Nationwide catalogue
            </span>
          </div>
        </div>

        {/* METRICS ROW */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-400">Listings awaiting approval</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-black text-slate-900 dark:text-white">
                {pendingListings.length}
              </span>
              <span className="text-xs font-bold text-amber-600">Requires Audit</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-400">Disputes</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-black text-rose-600 dark:text-rose-400">
                {disputes.filter((d) => d.status !== 'RESOLVED').length}
              </span>
              <span className="text-xs font-medium text-slate-500">Unavailable</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-400">Trust metric</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-black text-emerald-600 dark:text-emerald-400">
                —
              </span>
              <span className="text-xs font-bold text-slate-500">No metric available</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-400">Payment provider</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-black text-indigo-600 dark:text-indigo-400">
                —
              </span>
              <span className="text-xs font-medium text-slate-500">Payments unavailable</span>
            </div>
          </div>
        </div>

        {/* ADMIN TABS */}
        <div className="mt-8 flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold space-x-4">
          <button
            onClick={() => setActiveTab('listings')}
            className={`flex items-center gap-2 border-b-2 py-3 px-2 transition ${
              activeTab === 'listings'
                ? 'border-[#244a3a] text-[#244a3a] dark:border-emerald-400 dark:text-emerald-300 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building className="h-4 w-4" />
            <span>Rental listing approvals ({pendingListings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('verifications')}
            className={`flex items-center gap-2 border-b-2 py-3 px-2 transition ${
              activeTab === 'verifications'
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileCheck className="h-4 w-4" />
            <span>Document checks ({verifications.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('disputes')}
            className={`flex items-center gap-2 border-b-2 py-3 px-2 transition ${
              activeTab === 'disputes'
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            <span>Disputes (unavailable)</span>
          </button>
        </div>

        {activeTab === 'listings' && (
          <section className="mt-6 rounded-2xl border border-[#e5e1d7] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Listings waiting for review</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Approve a listing to make it visible in public search and on the homepage.</p>
              </div>
              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">{pendingListings.length} pending</span>
            </div>
            {listingNotice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">{listingNotice}</div>}
            {pendingError && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{pendingError}</div>}
            {pendingLoading ? <div className="space-y-3">{[1, 2].map((n) => <div key={n} className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />)}</div>
              : pendingListings.length === 0 && !pendingError ? <div className="rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center dark:border-slate-700"><p className="font-semibold text-slate-800 dark:text-slate-200">No listings need review</p><p className="mt-1 text-sm text-slate-500">New broker and owner submissions will appear here.</p></div>
              : <div className="space-y-3">{pendingListings.map((listing) => <article key={listing.id} className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-[144px_1fr_auto] sm:items-center">
                <div className="h-28 overflow-hidden rounded-lg bg-[#f1f1ed] dark:bg-slate-800">
                  {listing.images[0] ? <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : <div className="grid h-full place-items-center text-xs text-slate-500">No listing photo</div>}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-slate-900 dark:text-white">{listing.title}</h3><span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-200">PENDING REVIEW</span></div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{listing.location.locality}, {listing.location.city} · {listing.category} · {listing.listerType}</p>
                  <p className="mt-1 text-sm font-semibold text-[#244a3a] dark:text-emerald-300">₹{listing.price.toLocaleString('en-IN')} {listing.priceUnit}</p>
                  <p className="mt-1 break-all text-[11px] text-slate-400">Listing ID: {listing.id}</p>
                </div>
                <div className="flex gap-2 sm:flex-col">
                  <button disabled={listingActionId === listing.id} onClick={() => void handleListingReview(listing, false)} className="flex-1 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40">Reject</button>
                  <button disabled={listingActionId === listing.id} onClick={() => void handleListingReview(listing, true)} className="flex-1 rounded-lg bg-[#244a3a] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1b3a2d] disabled:opacity-50">{listingActionId === listing.id ? 'Saving…' : 'Approve & publish'}</button>
                </div>
              </article>)}</div>}
          </section>
        )}

        {/* TAB 2: VERIFICATION DOCUMENTS */}
        {activeTab === 'verifications' && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
              Verification Documents
            </h3>

            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-bold text-[11px]">
                  <th className="py-2.5 px-3">Asset Title</th>
                  <th className="py-2.5 px-3">Lister Name</th>
                  <th className="py-2.5 px-3">Document Type</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Last Updated</th>
                  <th className="py-2.5 px-3 text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {verifications.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                        {v.listingTitle}
                      </div>
                      <div className="text-[11px] text-slate-400">{v.listingId}</div>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300">
                      {v.listerName}
                    </td>
                    <td className="py-3 px-3">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {v.documentType}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          v.status === 'VERIFIED'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : v.status === 'SUBMITTED'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{v.lastUpdated}</td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {v.status !== 'VERIFIED' && (
                          <button
                            onClick={() => handleVerifyStatus(v.id, 'VERIFIED')}
                            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {v.status !== 'REJECTED' && (
                          <button
                            onClick={() => handleVerifyStatus(v.id, 'REJECTED')}
                            className="flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: DISPUTES DESK */}
        {activeTab === 'disputes' && (
          <div className="mt-6 space-y-4">
            {disputes.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {d.id}
                      </span>
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        {d.status}
                      </span>
                      <span className="text-xs text-slate-400">• Booking: {d.bookingId}</span>
                    </div>
                    <h4 className="mt-1 font-bold text-slate-900 dark:text-white text-sm">
                      {d.subject}
                    </h4>
                  </div>

                  <div className="text-xs text-slate-500">
                    Filed on {d.createdAt} by {d.customerName}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2">
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 p-3 rounded-xl dark:bg-slate-800/60">
                      <span className="font-semibold text-slate-900 dark:text-white block mb-1">Customer Statement:</span>
                      {d.description}
                    </p>
                    <div className="text-slate-500">
                      Asset: <span className="font-medium text-slate-800 dark:text-slate-200">{d.listingTitle}</span>
                    </div>
                    <div className="text-slate-500">
                      Provider: <span className="font-medium text-slate-800 dark:text-slate-200">{d.providerName}</span>
                    </div>
                  </div>

                  {/* Timeline & Mediation Actions */}
                  <div className="space-y-3">
                    <h5 className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      Mediation Audit Log:
                    </h5>
                    <div className="space-y-2 pl-2 border-l-2 border-slate-200 dark:border-slate-800">
                      {d.timeline.map((item, idx) => (
                        <div key={idx} className="text-[11px]">
                          <div className="font-semibold text-slate-800 dark:text-slate-300">
                            {item.title} ({item.timestamp})
                          </div>
                          <div className="text-slate-500">{item.description}</div>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-amber-700 dark:text-amber-300">Dispute workflows and payment resolution are not configured.</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
