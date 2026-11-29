import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LoaderCircle, MailCheck } from 'lucide-react';
import { authService } from '../services/authService';

type Flow = 'register' | 'verify' | 'reset';

export const EmailOtpPage: React.FC = () => {
  const [params] = useSearchParams();
  const flow = (['register', 'verify', 'reset'].includes(params.get('flow') || '') ? params.get('flow') : 'register') as Flow;
  const email = params.get('email') || '';
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [seconds, setSeconds] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState('');
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  const handleDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) inputs.current[index + 1]?.focus();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const code = otp.join('');
    if (!/^[0-9]{6}$/.test(code)) { setMessage('Enter all 6 digits from the email.'); return; }
    setLoading(true); setMessage('');
    if (flow === 'reset') {
      const response = await authService.verifyPasswordOtp(email, code);
      setLoading(false);
      if (!response.success || !response.data?.resetToken) { setMessage(response.message || 'That code could not be verified. Check it and try again.'); return; }
      navigate('/set-password', { state: { email, resetToken: response.data.resetToken } });
      return;
    }
    const response = flow === 'register'
      ? await authService.verifyRegistration(email, code)
      : await authService.verifyEmail(email, code);
    setLoading(false);
    if (!response.success) { setMessage(response.message || 'That code could not be verified. Check it and try again.'); return; }
    navigate('/login?verified=1', { replace: true });
  };

  const resend = async () => {
    setResending(true); setMessage('');
    const response = flow === 'register'
      ? await authService.resendRegistration(email)
      : flow === 'verify'
        ? await authService.resendEmailVerification(email)
        : await authService.resendPasswordReset(email);
    setResending(false);
    if (!response.success) { setMessage(response.message || 'A new code could not be sent right now.'); return; }
    setSeconds(response.data?.resendAfterSeconds || 60);
    setOtp(Array(6).fill(''));
    setMessage(flow === 'reset' ? 'If an account matches that email, a new code has been sent.' : 'A new verification code has been sent if this request is eligible.');
  };

  const title = flow === 'reset' ? 'Verify it’s you' : 'Check your inbox';
  const description = flow === 'reset'
    ? 'Enter the 6-digit code to continue resetting your RentEase password.'
    : 'Enter the 6-digit code we sent to finish verifying your email address.';

  return <main className="min-h-[calc(100vh-9rem)] bg-[#f8f6f0] px-4 py-10 sm:py-16">
    <section className="mx-auto max-w-md rounded-[26px] border border-[#e3dfd4] bg-white p-7 shadow-[0_24px_80px_-44px_rgba(36,74,58,.4)] sm:p-10">
      <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-[#78866b] hover:text-[#244a3a]"><ArrowLeft className="h-4 w-4"/>Back to sign in</Link>
      <div className="mt-8 grid h-12 w-12 place-items-center rounded-2xl bg-[#edf2ec] text-[#244a3a]"><MailCheck className="h-5 w-5"/></div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-[#78866b]">Email verification</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-[#292c29]">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-[#777970]">{description}</p>
      <p className="mt-3 break-all text-sm font-semibold text-[#244a3a]">{email}</p>
      {message && <div role="alert" className="mt-5 rounded-xl border border-[#e8b9a9] bg-[#fbefea] px-4 py-3 text-sm text-[#914c37]">{message}</div>}
      <form onSubmit={submit} className="mt-7">
        <div className="flex justify-between gap-2" onPaste={(event) => { const value = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); if (value) { event.preventDefault(); setOtp([...value, ...Array(6 - value.length).fill('')]); inputs.current[Math.min(value.length, 5)]?.focus(); } }}>
          {Array.from({ length: 6 }, (_, index) => <input key={index} ref={(element) => { inputs.current[index] = element; }} aria-label={`Verification digit ${index + 1}`} inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} maxLength={1} value={otp[index] || ''} onChange={(event) => handleDigit(index, event.target.value)} onKeyDown={(event) => { if (event.key === 'Backspace' && !otp[index] && index > 0) inputs.current[index - 1]?.focus(); }} className="h-12 w-11 rounded-xl border border-[#deded4] bg-[#fbfaf7] text-center text-xl font-bold text-[#244a3a] outline-none focus:border-[#78866b] focus:ring-4 focus:ring-[#78866b]/10 sm:h-14 sm:w-12" />)}
        </div>
        <button disabled={loading} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#244a3a] py-3.5 text-sm font-bold text-white transition hover:bg-[#1c3b2e] disabled:opacity-60">{loading?<><LoaderCircle className="h-4 w-4 animate-spin"/>Verifying…</>:<>Verify code<ArrowRight className="h-4 w-4"/></>}</button>
      </form>
      <div className="mt-5 text-center text-sm text-[#777970]">{seconds > 0 ? <>Resend available in <span className="font-semibold text-[#244a3a]">{seconds}s</span></> : <button type="button" disabled={resending} onClick={() => void resend()} className="font-semibold text-[#244a3a] underline decoration-[#c87959] underline-offset-4 disabled:opacity-60">{resending ? 'Sending…' : 'Resend code'}</button>}</div>
    </section>
  </main>;
};
