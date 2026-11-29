import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/authContext';
import { useCompare } from '../../store/compareContext';
import { useTheme } from '../../store/themeContext';
import { chatService, connectChat } from '../../services/chatService';
import {
  ShieldCheck,
  Heart,
  Scale,
  MessageCircle,
  Sun,
  Moon,
  ChevronDown,
  LayoutDashboard,
  Calendar,
  CreditCard,
  LogOut,
  Building,
  Menu,
  X,
  FileText,
  PlusCircle,
  LogIn,
  UserPlus,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { compareItems } = useCompare();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const isProvider = !!user && (user.role === 'BROKER' || user.role === 'PROVIDER');
  const isCustomer = !!user && user.role === 'CUSTOMER';
  const isAdmin = !!user && user.role === 'ADMIN';

  const refreshUnreadMessages = useCallback(async () => {
    if (!isAuthenticated) { setUnreadMessages(0); return; }
    try {
      const result = await chatService.list();
      if (result.success) setUnreadMessages((result.data || []).reduce((sum, item) => sum + item.unreadCount, 0));
    } catch { /* Keep the last known badge while the API reconnects. */ }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshUnreadMessages();
    if (!isAuthenticated) return;

    const onMessagesRead = () => { void refreshUnreadMessages(); };
    const onFocus = () => { void refreshUnreadMessages(); };
    const poll = window.setInterval(() => { void refreshUnreadMessages(); }, 15000);
    window.addEventListener('rentease:messages-read', onMessagesRead);
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(poll);
      window.removeEventListener('rentease:messages-read', onMessagesRead);
      window.removeEventListener('focus', onFocus);
    };
  }, [isAuthenticated, location.pathname, refreshUnreadMessages, user?.id]);

  useEffect(() => {
    if (!isAuthenticated) return;
    return connectChat(() => { void refreshUnreadMessages(); }, () => undefined);
  }, [isAuthenticated, refreshUnreadMessages, user?.id]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Properties', path: '/search?category=RESIDENTIAL' },
    { label: 'Vehicles', path: '/search?category=VEHICLE' },
    { label: 'Venues', path: '/search?category=EVENT' },
  ];

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/95 transition-colors">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#244a3a] shadow-sm transition-transform group-hover:scale-105">
              <span className="font-display text-lg font-black text-white">R</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                RentEase
              </span>
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 tracking-wide">
                Homes · Rides · Venues
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          {navLinks.map((link) => {
            const isActive = location.pathname + location.search === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  isActive
                    ? 'bg-slate-100 text-indigo-600 font-semibold dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions, Compare, Wishlist, Theme & Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Comparison CTA if items selected */}
          {compareItems.length > 0 && (
            <Link
              to="/compare"
              className="relative flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
              title="Compare selected listings"
            >
              <Scale className="h-4 w-4" />
              <span className="hidden md:inline">Compare</span>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] text-white">
                {compareItems.length}
              </span>
            </Link>
          )}

          {/* Saved listings */}
          {isAuthenticated && <Link
            to={isCustomer ? '/dashboard?tab=wishlist' : '/search'}
            className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition"
            title="Saved listings"
          >
            <Heart className="h-5 w-5" />
          </Link>}

          {/* Unread messages */}
          {isAuthenticated && <Link
            to="/messages"
            className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition"
            title="Messages"
            aria-label={unreadMessages > 0 ? `Messages, ${unreadMessages} unread` : 'Messages'}
          >
            <MessageCircle className="h-5 w-5" />
            {unreadMessages > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c87959] px-1 text-[10px] font-bold text-white">{unreadMessages}</span>}
          </Link>}

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* List Rental / Owner CTA Button */}
          {(!isAuthenticated || isProvider) && <Link
            to={isProvider ? '/provider-dashboard' : '/login?mode=register'}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Post Rental</span>
          </Link>}

          {/* User Account / Auth Section */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-1.5 pr-2.5 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:bg-slate-800"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-7 w-7 rounded-lg object-cover ring-1 ring-slate-300 dark:ring-slate-600"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white text-xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <div className="hidden text-left md:block">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                    {user.name.split(' ')[0]}
                  </div>
                  <div className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 leading-none">
                    {user.role}
                  </div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-100 z-50"
                  onClick={() => setIsUserMenuOpen(false)}
                >
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {user.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">{user.email}</div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="rounded bg-indigo-50 px-1.5 py-0.2 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {user.role} Account
                      </span>
                      {user.isVerified && (
                        <span className="flex items-center gap-0.5 text-[10px] font-medium text-emerald-600">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Navigation Links */}
                  <div className="py-1 text-xs">
                    {isCustomer && <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <LayoutDashboard className="h-4 w-4 text-indigo-500" />
                      <span>Renter Dashboard</span>
                    </Link>}
                    {isCustomer && <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Calendar className="h-4 w-4 text-indigo-500" />
                      <span>Bookings & Requests</span>
                    </Link>}
                    {isCustomer && <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <CreditCard className="h-4 w-4 text-indigo-500" />
                      <span>Payments & Deposits</span>
                    </Link>}
                    {isProvider && <Link
                      to="/provider-dashboard"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 font-medium"
                    >
                      <Building className="h-4 w-4 text-emerald-500" />
                      <span>Owner / Broker Portal</span>
                    </Link>}
                    {isAdmin && <Link
                      to="/admin"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 font-medium"
                    >
                      <ShieldCheck className="h-4 w-4 text-purple-500" />
                      <span>Compliance & Moderation</span>
                    </Link>}
                  </div>

                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/login?mode=register"
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs transition"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden animate-in slide-in-from-top-2 duration-150">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {(!isAuthenticated || isProvider) && <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Link
              to={isProvider ? '/provider-dashboard' : '/login?mode=register'}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white"
            >
              Post a Property / Manage Listings
            </Link>
          </div>}
        </div>
      )}
    </header>
  );
};
