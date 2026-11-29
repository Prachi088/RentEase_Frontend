import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Send, Wifi, WifiOff } from 'lucide-react';
import { chatService, ChatConversation, ChatMessage, connectChat, publishChatMessage } from '../services/chatService';
import { useAuth } from '../store/authContext';

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selected, setSelected] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottom = useRef<HTMLDivElement>(null);
  const list = useCallback(async () => {
    try { const result = await chatService.list(); if (result.success && result.data) setConversations(result.data); else setError(result.message || 'Could not load conversations.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load conversations.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void list(); }, [list]);
  useEffect(() => connectChat((message) => {
    setConversations(current => {
      const row = current.find(c => c.id === message.conversationId);
      if (row) return [{ ...row, lastMessage: message.text, lastMessageTime: message.timestamp, unreadCount: selected?.id === row.id ? 0 : row.unreadCount + (message.senderId === user?.id ? 0 : 1) }, ...current.filter(c => c.id !== row.id)];
      void list(); return current;
    });
    if (selected?.id === message.conversationId) {
      setMessages(current => current.some(m => m.id === message.id) ? current : [...current, message]);
      if (message.senderId !== user?.id) {
        void chatService.markRead(message.conversationId).then(result => {
          if (result.success) window.dispatchEvent(new Event('rentease:messages-read'));
        });
      }
    }
  }, setConnected), [list, selected?.id, user?.id]);

  useEffect(() => {
    const listingId = params.get('listingId'); const brokerId = params.get('brokerId');
    if (!listingId && !brokerId) return;
    let active = true;
    chatService.open(brokerId || undefined, listingId || undefined).then(r => {
      if (!active) return;
      if (r.success && r.data) { setSelected(r.data); setConversations(current => [r.data!, ...current.filter(c => c.id !== r.data!.id)]); }
      else setError(r.message || 'Could not start this conversation.');
    }).catch(e => active && setError(e instanceof Error ? e.message : 'Could not start this conversation.'));
    return () => { active = false; };
  }, [params]);

  useEffect(() => {
    if (!selected) { setMessages([]); return; }
    let active = true;
    Promise.all([chatService.messages(selected.id), chatService.markRead(selected.id)]).then(([r, readResult]) => {
      if (active && r.success && r.data) setMessages(r.data);
      if (active && readResult.success) window.dispatchEvent(new Event('rentease:messages-read'));
    }).catch(e => active && setError(e instanceof Error ? e.message : 'Could not load messages.'));
    setConversations(current => current.map(c => c.id === selected.id ? { ...c, unreadCount: 0 } : c));
    return () => { active = false; };
  }, [selected?.id]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const totalUnread = useMemo(() => conversations.reduce((sum, c) => sum + c.unreadCount, 0), [conversations]);
  const send = (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    if (!selected || !draft.trim()) return;
    if (!connected) { setError('Reconnecting to chat. Please try again in a moment.'); return; }
    if (publishChatMessage(selected.id, draft.trim())) setDraft(''); else setError('Message could not be sent. Check your connection and try again.');
  };

  return <main className="min-h-[75vh] bg-[#f8f6f0] px-3 py-5 transition-colors sm:px-6 sm:py-8 dark:bg-slate-950">
    <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[#e5e1d7] bg-white text-[#292c29] shadow-[0_22px_65px_-42px_rgba(36,74,58,.35)] transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      <div className="flex items-center justify-between border-b border-[#efeee8] px-5 py-4 transition-colors sm:px-7 dark:border-slate-800"><div><Link to="/" className="mb-1 inline-flex items-center gap-1 text-xs text-[#78866b] hover:text-[#244a3a] dark:text-[#b0bd9f] dark:hover:text-[#d9e2cb]"><ArrowLeft className="h-3.5 w-3.5"/> Back to RentEase</Link><h1 className="font-display text-2xl font-semibold text-[#292c29] dark:text-white">Your conversations</h1></div><div className="flex items-center gap-2 text-xs text-[#777970] dark:text-slate-400">{connected?<Wifi className="h-4 w-4 text-[#4f7b5d] dark:text-emerald-400"/>:<WifiOff className="h-4 w-4 text-[#c87959]"/>}{connected?'Live':'Connecting'}{totalUnread>0&&<span className="rounded-full bg-[#c87959] px-2 py-0.5 font-bold text-white">{totalUnread}</span>}</div></div>
      <div className="grid min-h-[560px] md:grid-cols-[310px_1fr]">
        <aside className={`${selected?'hidden md:block':''} border-r border-[#efeee8] bg-[#fbfaf7] transition-colors dark:border-slate-800 dark:bg-slate-900`}><div className="border-b border-[#efeee8] px-5 py-4 dark:border-slate-800"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#78866b] dark:text-[#b0bd9f]">Inbox</p></div>
          {loading?<div className="space-y-3 p-5">{[1,2,3].map(i=><div key={i} className="h-16 animate-pulse rounded-xl bg-[#eeece4] dark:bg-slate-800"/>)}</div>:conversations.length?<div className="max-h-[510px] overflow-y-auto">{conversations.map(c=><button key={c.id} onClick={()=>setSelected(c)} className={`flex w-full items-start gap-3 border-b border-[#efeee8] px-4 py-4 text-left transition-colors hover:bg-[#f2f3ed] dark:border-slate-800 dark:hover:bg-slate-800/80 ${selected?.id===c.id?'bg-[#edf2ec] dark:bg-slate-800':''}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#244a3a] text-sm font-bold text-white">{c.partnerName?.charAt(0)||'B'}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><b className="truncate text-sm text-[#292c29] dark:text-slate-100">{c.partnerName}</b><time className="shrink-0 text-[10px] text-[#92958a] dark:text-slate-500">{c.lastMessageTime?new Date(c.lastMessageTime).toLocaleDateString():''}</time></span>{c.listingTitle&&<span className="mt-0.5 block truncate text-[11px] text-[#78866b] dark:text-[#b0bd9f]">Re: {c.listingTitle}</span>}<span className="mt-1 block truncate text-xs text-[#777970] dark:text-slate-400">{c.lastMessage||'Start a conversation'}</span></span>{c.unreadCount>0&&<span className="mt-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#c87959] px-1 text-[10px] font-bold text-white">{c.unreadCount}</span>}</button>)}</div>:<div className="px-6 py-14 text-center"><MessageCircle className="mx-auto h-8 w-8 text-[#b1b3a8] dark:text-slate-600"/><p className="mt-3 text-sm font-semibold text-[#292c29] dark:text-slate-100">No messages yet</p><p className="mt-1 text-xs leading-5 text-[#777970] dark:text-slate-400">Open any listing and message its broker to ask a question.</p><Link to="/search" className="mt-4 inline-block text-xs font-bold text-[#244a3a] hover:underline dark:text-[#c9a18e]">Explore listings</Link></div>}
        </aside>
        <section className={`${selected?'':'hidden md:flex'} min-w-0 flex-col`}>
          {selected?<><div className="flex items-center gap-3 border-b border-[#efeee8] px-4 py-4 transition-colors sm:px-6 dark:border-slate-800"><button className="text-[#5e665d] dark:text-slate-300 md:hidden" onClick={()=>setSelected(null)} aria-label="Back to conversations"><ArrowLeft className="h-5 w-5"/></button><span className="grid h-10 w-10 place-items-center rounded-full bg-[#244a3a] text-sm font-bold text-white">{selected.partnerName?.charAt(0)||'B'}</span><div className="min-w-0"><b className="block truncate text-sm text-[#292c29] dark:text-slate-100">{selected.partnerName}</b><span className="block truncate text-xs text-[#777970] dark:text-slate-400">{selected.listingTitle?`Enquiry: ${selected.listingTitle}`:'Direct message to broker'}</span></div></div>
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#fdfcf9] p-4 transition-colors sm:p-6 dark:bg-slate-950">{messages.length?messages.map(m=><div key={m.id} className={`flex ${m.senderId===user?.id?'justify-end':'justify-start'}`}><div className={`max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${m.senderId===user?.id?'rounded-br-md bg-[#244a3a] text-white':'rounded-bl-md border border-[#e8e5dc] bg-white text-[#292c29] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'}`}><p className="whitespace-pre-wrap break-words text-sm">{m.text}</p><time className={`mt-1 block text-right text-[10px] ${m.senderId===user?.id?'text-white/65':'text-[#92958a] dark:text-slate-400'}`}>{new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</time></div></div>):<div className="grid h-full place-items-center text-center text-sm text-[#92958a] dark:text-slate-500">Start with a question about this listing.</div>}<div ref={bottom}/></div>
            {error&&<p role="alert" className="px-5 py-2 text-xs text-[#a0523b] dark:text-[#e7b19b]">{error}</p>}
            <form onSubmit={send} className="flex items-end gap-2 border-t border-[#efeee8] bg-white p-3 transition-colors sm:p-4 dark:border-slate-800 dark:bg-slate-900"><textarea value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.currentTarget.form?.requestSubmit();}}} maxLength={4000} rows={1} placeholder="Write a message…" className="max-h-32 min-h-11 flex-1 resize-y rounded-xl border border-[#deded4] bg-[#fbfaf7] px-4 py-3 text-sm text-[#292c29] outline-none transition-colors placeholder:text-[#99998f] focus:border-[#78866b] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"/><button disabled={!draft.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#244a3a] text-white transition hover:bg-[#1a392c] disabled:opacity-40" aria-label="Send message"><Send className="h-4 w-4"/></button></form>
          </>:<div className="hidden flex-1 flex-col items-center justify-center p-10 text-center"><MessageCircle className="h-12 w-12 text-[#c6cabc] dark:text-slate-600"/><h2 className="mt-4 font-display text-xl font-semibold text-[#292c29] dark:text-slate-100">Choose a conversation</h2><p className="mt-2 max-w-sm text-sm leading-6 text-[#777970] dark:text-slate-400">Messages about a listing stay together with its broker, so you both have the details in one place.</p></div>}
        </section>
      </div>
      {error&& !selected&&<p role="alert" className="border-t border-[#efeee8] px-5 py-3 text-xs text-[#a0523b] dark:border-slate-800 dark:text-[#e7b19b]">{error}</p>}
    </div>
  </main>;
};
