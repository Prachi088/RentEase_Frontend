import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, CarFront, ChevronDown, Compass, MapPin, Search, Sparkles } from 'lucide-react';
import { AnyListing, RentalCategory } from '../types';
import { listingService } from '../services/listingService';
import { catalogService, CityOption } from '../services/catalogService';
import { ListingCard } from '../components/listings/ListingCard';
import { OfflineStorage } from '../services/offlineStorage';

const categoryTabs: { id: RentalCategory | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Everything' }, { id: 'RESIDENTIAL', label: 'Homes' },
  { id: 'VEHICLE', label: 'Vehicles' }, { id: 'COMMERCIAL', label: 'Workspaces' }, { id: 'EVENT', label: 'Venues' },
];

const categoryFilms = [
  { title: 'Homes with a little more room', label: 'Find your next home', href: '/search?category=RESIDENTIAL', poster: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80', video: '/videos/home-interior.mp4' },
  { title: 'Take the long way home', label: 'Browse cars', href: '/search?category=VEHICLE&subCategory=CAR', poster: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80', video: '/videos/cars-on-road.mp4' },
  { title: 'Two wheels, new routes', label: 'Browse bikes', href: '/search?category=VEHICLE&subCategory=BIKE', poster: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=80', video: '/videos/motorcycle-road.mp4' },
];

const MotionCategory: React.FC<{ item: typeof categoryFilms[number] }> = ({ item }) => {
  const [videoFailed, setVideoFailed] = useState(false);
  return <Link to={item.href} className="group relative isolate min-h-64 overflow-hidden rounded-[24px] bg-[#244a3a] text-white sm:min-h-80">
    <img src={item.poster} alt="" aria-hidden="true" className="absolute inset-0 z-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy"/>
    {!videoFailed && <video className="absolute inset-0 z-10 h-full w-full object-cover" src={item.video} autoPlay muted loop playsInline preload="auto" poster={item.poster} aria-hidden="true" onError={() => setVideoFailed(true)}/>}
    <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#15251d]/85 via-[#15251d]/20 to-transparent"/>
    <div className="absolute inset-x-0 bottom-0 z-30 p-5 sm:p-7"><p className="text-xs font-semibold uppercase tracking-[.16em] text-[#e8b299]">{item.label}</p><h3 className="mt-2 max-w-xs font-display text-2xl font-semibold leading-tight sm:text-3xl">{item.title}</h3><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">Explore rentals <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1"/></span></div>
  </Link>;
};

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<AnyListing[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<AnyListing[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [category, setCategory] = useState<RentalCategory | 'ALL'>('ALL');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    const recentIds = OfflineStorage.getRecentlyViewedIds();
    const recentRequest = Promise.all(recentIds.map(async id => {
      const result = await listingService.getListingById(id);
      return result.success && result.data?.status === 'ACTIVE' ? result.data : null;
    }));
    Promise.all([listingService.getListings(), catalogService.getCities(), recentRequest]).then(([listingRes, cityRes, recentRes]) => {
      if (!active) return;
      if (listingRes.success && listingRes.data) setListings(listingRes.data);
      else setLoadError(listingRes.message || 'Listings are temporarily unavailable.');
      if (cityRes.success && cityRes.data) setCities(cityRes.data);
      setRecentlyViewed(recentRes.filter((item): item is AnyListing => item !== null));
      setLoading(false);
    }).catch(() => { if (active) { setLoadError('Could not connect to the rental catalogue.'); setLoading(false); } });
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => category === 'ALL' ? listings : listings.filter(item => item.category === category), [category, listings]);
  const featured = visible.filter(item => item.featured);
  const primary = featured.length ? featured : visible;
  const search = (event: React.FormEvent) => {
    event.preventDefault(); const q = new URLSearchParams();
    if (category !== 'ALL') q.set('category', category);
    if (location.trim()) q.set('city', location.trim());
    navigate(`/search?${q.toString()}`);
  };

  return <div className="bg-[#f8f6f0] text-[#292c29] transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
    <section className="mx-auto max-w-[1440px] px-4 pb-12 pt-5 sm:px-8 lg:px-12 lg:pb-20">
      <div className="relative isolate min-h-[550px] overflow-hidden rounded-[30px] bg-[#244a3a] sm:min-h-[600px]">
        <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=85" alt="Sunlit, warmly furnished living room" className="absolute inset-0 z-0 h-full w-full object-cover object-center" />
        <video className="absolute inset-0 z-10 h-full w-full object-cover" autoPlay muted loop playsInline preload="auto" poster="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=85" aria-hidden="true" src="/videos/home-interior.mp4" />
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#182c23]/90 via-[#1c3428]/65 to-[#1c3428]/10" />
        <div className="relative z-30 flex min-h-[550px] flex-col justify-center px-6 py-14 sm:min-h-[600px] sm:px-12 lg:px-20">
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm"><Sparkles className="h-3.5 w-3.5 text-[#e8b299]"/> One place for all the ways you rent</span>
          <h1 className="max-w-2xl font-display text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl">Find your perfect space.<br/><span className="font-normal italic text-[#e8b299]">Rent your next experience.</span></h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-white/80 sm:text-base">Discover beautiful homes, convenient rides and exceptional venues, all in one place.</p>
          <form onSubmit={search} className="mt-9 grid max-w-3xl gap-2 rounded-2xl bg-white p-2 shadow-[0_20px_70px_-35px_rgba(0,0,0,.65)] transition-colors sm:grid-cols-[1.15fr_1fr_auto] sm:rounded-full sm:p-2 dark:bg-slate-900">
            <label className="flex items-center gap-3 rounded-xl px-4 py-3 sm:rounded-full"><MapPin className="h-5 w-5 shrink-0 text-[#78866b] dark:text-[#b0bd9f]"/><span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-wider text-[#92958a] dark:text-slate-500">Where</span><input list="rent-ease-cities" value={location} onChange={e=>setLocation(e.target.value)} placeholder="City or neighbourhood" className="w-full border-0 bg-transparent p-0 text-sm font-medium text-[#292c29] outline-none placeholder:text-[#92958a] dark:text-slate-100 dark:placeholder:text-slate-500"/><datalist id="rent-ease-cities">{cities.map(city=><option key={city.id} value={city.name}>{city.state}</option>)}</datalist></span></label>
            <label className="flex items-center gap-3 rounded-xl border-t border-[#efeee8] px-4 py-3 transition-colors sm:rounded-full sm:border-l sm:border-t-0 dark:border-slate-700"><Compass className="h-5 w-5 shrink-0 text-[#78866b] dark:text-[#b0bd9f]"/><span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-wider text-[#92958a] dark:text-slate-500">I’m looking for</span><select value={category} onChange={e=>setCategory(e.target.value as RentalCategory|'ALL')} className="w-full border-0 bg-transparent p-0 text-sm font-medium text-[#292c29] outline-none dark:text-slate-100"><option value="ALL">All rentals</option>{categoryTabs.filter(c=>c.id!=='ALL').map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></span><ChevronDown className="h-4 w-4 text-[#92958a] dark:text-slate-500"/></label>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#244a3a] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1a392c] sm:rounded-full"><Search className="h-4 w-4"/>Search</button>
          </form>
          <p className="mt-4 text-xs text-white/65">Browse first. Sign in only when you’re ready to book.</p>
        </div>
        <div className="absolute bottom-6 right-7 z-30 hidden items-center gap-2 rounded-full border border-white/25 bg-black/15 px-3 py-2 text-xs text-white/85 backdrop-blur-sm lg:flex"><span className="h-2 w-2 rounded-full bg-[#d8a087]"/> Homes · Rides · Gathering places</div>
      </div>
    </section>

    <section className="mx-auto max-w-[1440px] px-4 py-5 sm:px-8 lg:px-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#78866b] dark:text-[#b0bd9f]">Find your kind of place</p><h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">A good fit for every plan.</h2></div><Link to="/search" className="inline-flex items-center gap-2 text-sm font-semibold text-[#244a3a] hover:text-[#c87959] dark:text-[#c9a18e] dark:hover:text-[#e7b19b]">Explore all <ArrowRight className="h-4 w-4"/></Link></div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[{id:'RESIDENTIAL' as const,label:'Homes & stays',desc:'A place to settle in',icon:Building2},{id:'VEHICLE' as const,label:'Cars & two-wheelers',desc:'Take the scenic route',icon:CarFront},{id:'EVENT' as const,label:'Venues & celebrations',desc:'Make room for everyone',icon:Sparkles}].map(({id,label,desc,icon:Icon})=><Link key={id} to={`/search?category=${id}`} className="group flex items-center justify-between rounded-2xl border border-[#e5e1d7] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#c6cdbb] hover:shadow-[0_12px_30px_-24px_rgba(36,74,58,.5)] sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800"><span className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf1e9] text-[#244a3a] dark:bg-[#26382e] dark:text-[#d9e2cb]"><Icon className="h-5 w-5"/></span><span><b className="block text-sm sm:text-base">{label}</b><span className="mt-1 block text-xs text-[#777970] dark:text-slate-400">{desc}</span></span></span><ArrowRight className="h-4 w-4 text-[#92958a] transition group-hover:translate-x-1 group-hover:text-[#244a3a] dark:text-slate-500 dark:group-hover:text-[#d9e2cb]"/></Link>)}
      </div>
    </section>

    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12 lg:py-14">
      <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#c87959] dark:text-[#e7b19b]">A feel for what’s out there</p><h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Make room for what’s next.</h2><p className="mt-2 text-sm text-[#777970] dark:text-slate-400">Explore real homes and rides from the RentEase catalogue.</p></div>
      <div className="grid gap-4 md:grid-cols-3">{categoryFilms.map(item=><MotionCategory key={item.label} item={item}/>)}</div>
    </section>

    {cities.length > 0 && <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12"><div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#c87959] dark:text-[#e7b19b]">Choose a place</p><h2 className="mt-2 font-display text-2xl font-semibold">Browse by city</h2></div><span className="text-xs text-[#777970] dark:text-slate-400">Location catalogue</span></div><div className="flex gap-3 overflow-x-auto pb-2">{cities.slice(0, 8).map(city => <Link key={city.id} to={`/search?city=${encodeURIComponent(city.name)}`} className="min-w-44 rounded-2xl border border-[#e5e1d7] bg-white px-5 py-4 transition hover:border-[#c6cdbb] hover:bg-[#f3f4ef] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800"><span className="block text-sm font-semibold">{city.name}</span><span className="mt-1 block text-xs text-[#777970] dark:text-slate-400">{city.state}</span></Link>)}</div></section>}

    <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#c87959] dark:text-[#e7b19b]">From the live catalogue</p><h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Places worth a closer look.</h2><p className="mt-2 text-sm text-[#777970] dark:text-slate-400">{featured.length ? 'Featured by our listing partners.' : 'Recently added rentals from the marketplace.'}</p></div><div className="flex gap-1 rounded-full bg-[#efece3] p-1 dark:bg-slate-800">{categoryTabs.map(tab=><button key={tab.id} onClick={()=>setCategory(tab.id)} className={`rounded-full px-3 py-2 text-xs font-semibold transition ${category===tab.id?'bg-[#244a3a] text-white':'text-[#666b62] hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700'}`}>{tab.label}</button>)}</div></div>
      {loadError && <div role="status" className="rounded-2xl border border-[#e6c8bb] bg-[#fbf0ea] px-5 py-4 text-sm text-[#80523f] dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">{loadError}</div>}
      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map(n=><div key={n} className="h-[330px] animate-pulse rounded-2xl bg-[#eae7df] dark:bg-slate-800"/>)}</div> : primary.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{primary.slice(0,8).map(item=><ListingCard key={item.id} listing={item}/>)}</div> : !loadError && <div className="rounded-2xl border border-dashed border-[#d9d5ca] bg-white/70 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900"><p className="font-display text-xl font-semibold">No listings in this selection yet</p><p className="mt-2 text-sm text-[#777970] dark:text-slate-400">Try another category or check back as new rentals are added.</p><Link to="/search" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#244a3a] px-5 py-3 text-sm font-semibold text-white">Browse all listings<ArrowRight className="h-4 w-4"/></Link></div>}
    </section>

    {recentlyViewed.length > 0 && <section className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-8 lg:px-12 lg:pb-20">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#78866b] dark:text-[#b0bd9f]">Pick up where you left off</p>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Recently viewed</h2>
          <p className="mt-2 text-sm text-[#777970] dark:text-slate-400">Listings you opened recently in this browser.</p>
        </div>
        <Link to="/search" className="inline-flex items-center gap-2 text-sm font-semibold text-[#244a3a] dark:text-[#c9a18e]">Explore all rentals<ArrowRight className="h-4 w-4"/></Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {recentlyViewed.slice(0, 4).map(item => <ListingCard key={item.id} listing={item}/>) }
      </div>
    </section>}

    <section className="bg-[#efece3] py-14 transition-colors sm:py-20 dark:bg-slate-900"><div className="mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-8 md:grid-cols-[.8fr_1.2fr] lg:px-12"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#78866b] dark:text-[#b0bd9f]">The simple way to rent</p><h2 className="mt-2 max-w-sm font-display text-3xl font-semibold sm:text-4xl">A little less searching. A lot more living.</h2><p className="mt-4 max-w-md text-sm leading-6 text-[#777970] dark:text-slate-400">Discover a listing, review the details, then send a booking request. The provider responds before anything is confirmed.</p><Link to="/how-it-works" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#244a3a] dark:text-[#c9a18e]">How RentEase works<ArrowRight className="h-4 w-4"/></Link></div><div className="grid gap-3 sm:grid-cols-3">{[{n:'01',title:'Explore',text:'Search homes, rides and venues from the current catalogue.'},{n:'02',title:'Choose',text:'Compare the details, location and rental terms.'},{n:'03',title:'Request',text:'Send a booking request and track its status in your account.'}].map(s=><article key={s.n} className="rounded-2xl border border-[#dedace] bg-[#f8f6f0] p-5 transition-colors dark:border-slate-700 dark:bg-slate-800"><span className="font-display text-3xl italic text-[#c87959] dark:text-[#e7b19b]">{s.n}</span><h3 className="mt-5 font-semibold">{s.title}</h3><p className="mt-2 text-sm leading-5 text-[#777970] dark:text-slate-400">{s.text}</p></article>)}</div></div></section>

    <section className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-14 sm:px-8 md:flex-row md:items-center lg:px-12"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#78866b] dark:text-[#b0bd9f]">Have a place to share?</p><h2 className="mt-2 font-display text-3xl font-semibold">Bring your listing to RentEase.</h2><p className="mt-2 text-sm text-[#777970] dark:text-slate-400">Create a provider account to submit a home, vehicle or venue.</p></div><Link to="/login?mode=register" className="inline-flex items-center gap-2 rounded-full bg-[#244a3a] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1a392c]">List a rental<ArrowRight className="h-4 w-4"/></Link></section>
  </div>;
};
