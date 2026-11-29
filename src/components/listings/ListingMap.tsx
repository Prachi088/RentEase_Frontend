import React, { useMemo, useState } from 'react';
import { AnyListing } from '../../types';
import { ExternalLink, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ListingMap: React.FC<{ listings: AnyListing[] }> = ({ listings }) => {
  const mapped = useMemo(() => listings.filter((item) => Number.isFinite(item.location.coordinates.lat) && Number.isFinite(item.location.coordinates.lng) && (item.location.coordinates.lat !== 0 || item.location.coordinates.lng !== 0)), [listings]);
  const [selectedId, setSelectedId] = useState(mapped[0]?.id || '');
  const selected = mapped.find((item) => item.id === selectedId) || mapped[0];
  const lat = selected?.location.coordinates.lat;
  const lng = selected?.location.coordinates.lng;
  const embedUrl = selected && lat !== undefined && lng !== undefined
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.025}%2C${lat - 0.018}%2C${lng + 0.025}%2C${lat + 0.018}&layer=mapnik&marker=${lat}%2C${lng}`
    : '';
  return <div className="overflow-hidden rounded-2xl border border-[#e5e1d7] bg-white">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efeee8] p-4">
      <div><h2 className="font-display text-lg font-semibold text-[#292c29]">Map view</h2><p className="mt-1 text-xs text-[#777970]">OpenStreetMap location data from the listing.</p></div>
      {mapped.length > 1 && <select value={selected?.id} onChange={(e) => setSelectedId(e.target.value)} className="max-w-full rounded-xl border border-[#deded4] bg-[#fbfaf7] px-3 py-2 text-xs text-[#292c29]">{mapped.map((item) => <option key={item.id} value={item.id}>{item.title} · {item.location.city}</option>)}</select>}
    </div>
    {selected && embedUrl ? <><iframe title={`OpenStreetMap location for ${selected.title}`} src={embedUrl} className="h-[420px] w-full border-0" loading="lazy"/><div className="flex items-center justify-between gap-3 p-4"><Link to={`/listing/${selected.id}`} className="min-w-0 truncate text-sm font-semibold text-[#244a3a] hover:text-[#c87959]">{selected.title} · {selected.location.locality}, {selected.location.city}</Link><a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#244a3a] px-3 py-2 text-xs font-semibold text-white">Open map <ExternalLink className="h-3.5 w-3.5"/></a></div></> : <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#edf1e9] text-[#78866b]"><MapPin className="h-5 w-5"/></span><h3 className="mt-4 font-semibold text-[#292c29]">Location coordinates not available</h3><p className="mt-2 max-w-sm text-sm leading-6 text-[#777970]">The current listings don’t include map coordinates, so we can’t place a reliable marker yet.</p></div>}
  </div>;
};
