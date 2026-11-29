import React from 'react';
import { ShieldCheck, Lock, AlertTriangle, Scale, CheckCircle2, UserCheck, FileCheck } from 'lucide-react';

export const SafetyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> Browse with care
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Safety information
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Review listing details and confirm important terms with the provider before making arrangements. Automated identity checks, escrow, and dispute mediation are not currently available in this app.
          </p>
        </div>

        {/* 3 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Keep your account secure
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Use a unique password and sign out on shared devices. The account page shows the profile details currently associated with your sign-in.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <FileCheck className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Review the listing carefully
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Confirm address, features, availability, rental period and deposit amount with the provider before you commit to a booking.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400">
              <Scale className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Payments and agreements
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              RentEase does not currently process payments, hold deposits in escrow, or generate signed agreements. Do not treat an in-app booking request as a completed rental contract.
            </p>
          </div>
        </div>

        {/* Protection Checklist */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Before you book
          </h3>
          <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Check who you are communicating with and avoid sharing sensitive identity or payment information before verifying the arrangement.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                The owner or broker label reflects the information attached to the listing; verify provider identity independently.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Cancellation terms may depend on the booking and provider. Confirm them before sending a request.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
