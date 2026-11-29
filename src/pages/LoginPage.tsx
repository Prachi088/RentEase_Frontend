import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, Eye, EyeOff, Home, KeyRound, LoaderCircle, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../store/authContext';
import { authService } from '../services/authService';
import { PlatformRole } from '../types';

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>(params.get('mode') === 'register' ? 'register' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<PlatformRole>('CUSTOMER');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(params.get('verified') === '1' ? 'Email verified. You can sign in now.' : params.get('reset') === 'success' ? 'Password updated. Sign in with your new password.' : '');

  useEffect(() => { setMode(params.get('mode') === 'register' ? 'register' : 'login'); }, [params]);
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const requestedNext = params.get('next');
    const safeNext = requestedNext?.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : null;
    navigate(safeNext || (user.role === 'ADMIN' ? '/admin' : user.role === 'BROKER' || user.role === 'PROVIDER' ? '/provider-dashboard' : '/dashboard'), { replace: true });
  }, [isAuthenticated, user, navigate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setMessage(''); setLoading(true);
    try {
      if (mode === 'register') {
        const result = await authService.requestRegistration(name, email, phone, password, role);
        if (!result.success) { setMessage(result.message || 'We could not send a verification code. Please try again.'); return; }
        navigate(`/verify-code?flow=register&email=${encodeURIComponent(email.trim().toLowerCase())}`);
        return;
      }
      const result = await login(email, password);
      if (!result.success) setMessage(result.message || 'We could not complete that request. Please check your details and try again.');
    } catch {
      setMessage('We could not reach RentEase. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const field = 'mt-1.5 w-full rounded-xl border border-[#deded4] bg-[#fbfaf7] px-4 py-3 text-sm text-[#292c29] outline-none transition placeholder:text-[#99998f] focus:border-[#78866b] focus:ring-4 focus:ring-[#78866b]/10';
  return <div className="min-h-[calc(100vh-9rem)] bg-[#f8f6f0] px-4 py-8 sm:py-12">
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-[#e3dfd4] bg-white shadow-[0_24px_80px_-44px_rgba(36,74,58,.45)] md:grid-cols-[.9fr_1.1fr]">
      <aside className="relative hidden min-h-[640px] flex-col justify-between overflow-hidden bg-[#244a3a] p-10 text-white md:flex lg:p-12">
        <div className="absolute -right-16 top-24 h-72 w-72 rounded-full border border-white/10"/><div className="absolute -right-3 top-36 h-52 w-52 rounded-full border border-[#c87959]/35"/>
        <div className="relative"><Link to="/" className="inline-flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#efece3] font-display text-xl font-extrabold text-[#244a3a]">R</span><span><b className="block text-lg">RentEase</b><small className="text-white/60">Rent into your next chapter</small></span></Link>
          <p className="mt-20 text-xs font-bold uppercase tracking-[.2em] text-[#e4b19a]">A little more room to live</p><h1 className="mt-4 max-w-sm font-display text-5xl font-semibold leading-[1.08]">Find a place that feels like <i className="font-normal text-[#e4b19a]">yours.</i></h1><p className="mt-5 max-w-sm text-sm leading-6 text-white/75">Homes, everyday rides and memorable gathering spaces, all in one thoughtful marketplace.</p>
          <div className="mt-9 space-y-3 text-sm text-white/85"><p className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-[#e4b19a]"/> Explore listings before you sign in</p><p className="flex items-center gap-3"><Home className="h-4 w-4 text-[#e4b19a]"/> Your customer and broker spaces stay separate</p></div>
        </div><p className="relative text-xs text-white/55">Thoughtfully made for the way India rents.</p>
      </aside>
      <section className="p-6 sm:p-10 lg:p-14">
        <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#78866b]">Welcome to RentEase</p><h2 className="mt-2 font-display text-3xl font-semibold text-[#292c29]">{mode === 'login' ? 'Good to have you back.' : 'Make yourself at home.'}</h2><p className="mt-2 text-sm text-[#777970]">{mode === 'login' ? 'Sign in with the email and password on your account.' : 'Create an account to request bookings and save the places you love.'}</p></div>
        <div className="mb-6 flex rounded-xl bg-[#f1f1ed] p-1 text-sm font-semibold"><button type="button" onClick={()=>{setMode('login');setMessage('');}} className={`flex-1 rounded-lg py-2.5 ${mode==='login'?'bg-white text-[#244a3a] shadow-sm':'text-[#777970]'}`}>Sign in</button><button type="button" onClick={()=>{setMode('register');setMessage('');}} className={`flex-1 rounded-lg py-2.5 ${mode==='register'?'bg-white text-[#244a3a] shadow-sm':'text-[#777970]'}`}>Create account</button></div>
        {message && <div role="alert" className="mb-5 rounded-xl border border-[#e8b9a9] bg-[#fbefea] px-4 py-3 text-sm text-[#914c37]">{message}</div>}
        <form onSubmit={submit} className="space-y-4">
          {mode==='register' && <><label className="block text-sm font-semibold text-[#42463f]">Full name<span className="relative block"><UserRound className="absolute left-3.5 top-3.5 h-4 w-4 text-[#92958a]"/><input autoComplete="name" required value={name} onChange={e=>setName(e.target.value)} className={`${field} pl-10`} placeholder="Your name"/></span></label>
          <label className="block text-sm font-semibold text-[#42463f]">Mobile number <span className="text-xs font-normal text-[#92958a]">(10 digits)</span><input type="tel" inputMode="numeric" autoComplete="tel-national" required minLength={10} maxLength={10} pattern="[0-9]{10}" title="Enter exactly 10 digits, without +91 or spaces." value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} className={field} placeholder="98765 43210"/><span className="mt-1 block text-xs font-normal text-[#92958a]">Enter your 10-digit mobile number without the country code.</span></label></>}
          <label className="block text-sm font-semibold text-[#42463f]">Email address<span className="relative block"><Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#92958a]"/><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className={`${field} pl-10`} placeholder="you@example.com"/></span></label>
          <label className="block text-sm font-semibold text-[#42463f]">Password<span className="relative block"><KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-[#92958a]"/><input type={showPassword?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='register'?8:undefined} maxLength={mode==='register'?72:undefined} pattern={mode==='register'?'(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9\\s]).{8,72}':undefined} title={mode==='register'?'Use at least 8 characters with a letter, a number and a special character.':undefined} required value={password} onChange={e=>setPassword(e.target.value)} className={`${field} px-10`} placeholder={mode==='register'?'8+ characters, letter, number & symbol':'Your password'}/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(!showPassword)} className="absolute right-3.5 top-3.5 text-[#92958a]">{showPassword?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></span>{mode==='register' && <span className="mt-1 block text-xs font-normal text-[#92958a]">At least 8 characters, including a letter, a number and a symbol.</span>}</label>
          {mode==='register' && <div><p className="mb-2 text-sm font-semibold text-[#42463f]">I’m joining as</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{([{value:'CUSTOMER',label:'Renter',icon:Home},{value:'PROVIDER',label:'Owner',icon:Building2},{value:'BROKER',label:'Broker',icon:ShieldCheck}] as const).map(({value,label,icon:Icon})=><button type="button" key={value} onClick={()=>setRole(value)} className={`rounded-xl border px-2 py-3 text-xs font-semibold transition ${role===value?'border-[#244a3a] bg-[#edf2ec] text-[#244a3a]':'border-[#e2e1d8] text-[#777970] hover:bg-[#f8f6f0]'}`}><Icon className="mx-auto mb-1.5 h-4 w-4"/>{label}</button>)}</div></div>}
          <button disabled={loading} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#244a3a] py-3.5 text-sm font-bold text-white transition hover:bg-[#1c3b2e] disabled:opacity-60">{loading?<><LoaderCircle className="h-4 w-4 animate-spin"/>Please wait…</>:<>{mode==='login'?'Sign in':'Create account'}<ArrowRight className="h-4 w-4"/></>}</button>
        </form>
        {mode === 'login' && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs"><Link to="/forgot-password" className="font-semibold text-[#244a3a] underline decoration-[#c87959] underline-offset-4">Forgot password?</Link><button type="button" disabled={loading} onClick={async()=>{if(!email.trim()){setMessage('Enter your email first, then request a verification code.');return;}setLoading(true);const response=await authService.requestEmailVerification(email);setLoading(false);if(response.success)navigate(`/verify-code?flow=verify&email=${encodeURIComponent(email.trim().toLowerCase())}`);else setMessage(response.message||'A verification code could not be sent.');}} className="font-semibold text-[#78866b] underline underline-offset-4 disabled:opacity-60">Resend verification code</button></div>}
        <p className="mt-6 border-t border-[#efeee8] pt-5 text-center text-xs text-[#92958a]">You can <Link to="/" className="font-semibold text-[#244a3a] hover:underline">keep browsing as a guest</Link> at any time.</p>
      </section>
    </div>
  </div>;
};
