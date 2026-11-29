import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, LoaderCircle } from 'lucide-react';
import { authService } from '../services/authService';

type ResetState = { email?: string; resetToken?: string };

export const SetNewPasswordPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { email = '', resetToken = '' } = (location.state || {}) as ResetState;
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const field = 'mt-2 w-full rounded-xl border border-[#deded4] bg-[#fbfaf7] px-4 py-3 text-sm text-[#292c29] outline-none transition focus:border-[#78866b] focus:ring-4 focus:ring-[#78866b]/10';

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setMessage('');
    if (!email || !resetToken) { setMessage('Your password reset session expired. Request a new code.'); return; }
    if (password !== confirm) { setMessage('The passwords do not match.'); return; }
    setLoading(true);
    const result = await authService.resetPassword(email, resetToken, password);
    setLoading(false);
    if (!result.success) { setMessage(result.message || 'Password could not be changed. Request a new code and try again.'); return; }
    navigate('/login?reset=success', { replace: true });
  };

  return <main className="min-h-[calc(100vh-9rem)] bg-[#f8f6f0] px-4 py-10 sm:py-16">
    <section className="mx-auto max-w-md rounded-[26px] border border-[#e3dfd4] bg-white p-7 shadow-[0_24px_80px_-44px_rgba(36,74,58,.4)] sm:p-10">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf2ec] text-[#244a3a]"><KeyRound className="h-5 w-5"/></div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-[#78866b]">Secure your account</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-[#292c29]">Set a new password</h1>
      <p className="mt-2 text-sm leading-6 text-[#777970]">Choose a password you haven’t used before.</p>
      {message && <div role="alert" className="mt-5 rounded-xl border border-[#e8b9a9] bg-[#fbefea] px-4 py-3 text-sm text-[#914c37]">{message}</div>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold text-[#42463f]">New password<input type="password" autoComplete="new-password" minLength={8} maxLength={72} pattern="(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s]).{8,72}" title="Use at least 8 characters with a letter, a number and a special character." required value={password} onChange={event=>setPassword(event.target.value)} className={field} placeholder="8+ characters, letter, number & symbol"/><span className="mt-1 block text-xs font-normal text-[#92958a]">At least 8 characters with a letter, a number and a special character.</span></label>
        <label className="block text-sm font-semibold text-[#42463f]">Confirm new password<input type="password" autoComplete="new-password" required value={confirm} onChange={event=>setConfirm(event.target.value)} className={field} placeholder="Enter the password again"/></label>
        <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244a3a] py-3.5 text-sm font-bold text-white transition hover:bg-[#1c3b2e] disabled:opacity-60">{loading?<><LoaderCircle className="h-4 w-4 animate-spin"/>Updating…</>:<>Save new password<ArrowRight className="h-4 w-4"/></>}</button>
      </form>
      {!resetToken && <p className="mt-5 text-center text-xs text-[#777970]">Need another reset code? <Link to="/forgot-password" className="font-semibold text-[#244a3a] underline">Start again</Link></p>}
    </section>
  </main>;
};
