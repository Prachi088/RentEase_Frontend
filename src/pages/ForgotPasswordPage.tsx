import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LoaderCircle, Mail } from 'lucide-react';
import { authService } from '../services/authService';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const field = 'mt-2 w-full rounded-xl border border-[#deded4] bg-[#fbfaf7] px-4 py-3 text-sm text-[#292c29] outline-none transition focus:border-[#78866b] focus:ring-4 focus:ring-[#78866b]/10';

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    const response = await authService.requestPasswordReset(email);
    setLoading(false);
    if (!response.success) { setMessage(response.message || 'We could not start password reset. Please try again.'); return; }
    navigate(`/verify-code?flow=reset&email=${encodeURIComponent(email.trim().toLowerCase())}`);
  };

  return <main className="min-h-[calc(100vh-9rem)] bg-[#f8f6f0] px-4 py-10 sm:py-16">
    <section className="mx-auto max-w-md rounded-[26px] border border-[#e3dfd4] bg-white p-7 shadow-[0_24px_80px_-44px_rgba(36,74,58,.4)] sm:p-10">
      <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-[#78866b] hover:text-[#244a3a]"><ArrowLeft className="h-4 w-4"/>Back to sign in</Link>
      <div className="mt-8 grid h-12 w-12 place-items-center rounded-2xl bg-[#edf2ec] text-[#244a3a]"><Mail className="h-5 w-5"/></div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-[#78866b]">Account recovery</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-[#292c29]">Reset your password</h1>
      <p className="mt-2 text-sm leading-6 text-[#777970]">Enter your account email. If it matches an account, we’ll send a one-time verification code.</p>
      {message && <div role="alert" className="mt-5 rounded-xl border border-[#e8b9a9] bg-[#fbefea] px-4 py-3 text-sm text-[#914c37]">{message}</div>}
      <form onSubmit={submit} className="mt-6 space-y-5">
        <label className="block text-sm font-semibold text-[#42463f]">Email address<input type="email" autoComplete="email" required title="Enter a valid email address." value={email} onChange={event=>setEmail(event.target.value)} className={field} placeholder="you@example.com"/></label>
        <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244a3a] py-3.5 text-sm font-bold text-white transition hover:bg-[#1c3b2e] disabled:opacity-60">{loading?<><LoaderCircle className="h-4 w-4 animate-spin"/>Sending…</>:<>Send reset code<ArrowRight className="h-4 w-4"/></>}</button>
      </form>
    </section>
  </main>;
};
