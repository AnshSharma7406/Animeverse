import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays, ChevronLeft, ChevronRight, Clock3, Search, Sparkles,
  Flame, Tv, ExternalLink, Loader2, RefreshCw, ListFilter,
  ArrowUpRight, CalendarCheck2, Star, X, BookmarkPlus
} from 'lucide-react';
import { saveAnime } from '../lib/watchlist';
import { useNavigate } from 'react-router-dom';

type ScheduleAnime = {
  id: number;
  title: { english: string | null; romaji: string };
  coverImage: { extraLarge: string; large: string };
  bannerImage: string | null;
  episodes: number | null;
  averageScore: number | null;
  genres: string[];
  seasonYear: number | null;
  startDate: { year: number | null; month: number | null; day: number | null };
  studios: { nodes: { name: string }[] };
};
type Release = { id: number; airingAt: number; episode: number; media: ScheduleAnime };
const titleOf = (a: ScheduleAnime) => a.title.english || a.title.romaji;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const query = `
query AnimeReleaseCalendar($from:Int,$to:Int) {
  Page(page:1,perPage:50) {
    airingSchedules(airingAt_greater:$from,airingAt_lesser:$to,sort:TIME) {
      id airingAt episode
      media {
        id title { english romaji } coverImage { extraLarge large } bannerImage
        episodes averageScore genres seasonYear startDate { year month day }
        studios(isMain:true) { nodes { name } }
      }
    }
  }
}`;

const ReleaseCalendar: React.FC = () => {
  const navigate = useNavigate();
  const today = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<'all'|'premiere'|'episodes'>('all');
  const [selected, setSelected] = useState<Release | null>(null);
  const [view, setView] = useState<'month'|'list'>('month');

  const monthStart = useMemo(() => new Date(month.getFullYear(), month.getMonth(), 1), [month]);
  const monthEnd = useMemo(() => new Date(month.getFullYear(), month.getMonth()+1, 0), [month]);
  const from = Math.floor(new Date(month.getFullYear(),month.getMonth(),1,0,0,0).getTime()/1000);
  const to = Math.floor(new Date(month.getFullYear(),month.getMonth()+1,1,0,0,0).getTime()/1000);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('https://graphql.anilist.co', {
        method:'POST',
        headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({query,variables:{from,to}})
      });
      if (!response.ok) throw new Error(response.status===429?'AniList is receiving too many requests. Wait a moment and retry.':`Calendar request failed (${response.status}).`);
      const json = await response.json();
      if (json.errors?.length) throw new Error(json.errors[0].message || 'The release schedule could not be loaded.');
      const rows: Release[] = json.data?.Page?.airingSchedules || [];
      setReleases(rows.filter(r=>r.media).sort((a,b)=>a.airingAt-b.airingAt));
    } catch(e) {
      setError(e instanceof Error ? e.message : 'Could not load releases. Check your connection and retry.');
      setReleases([]);
    } finally { setLoading(false); }
  },[from,to]);
  useEffect(()=>{load();},[load]);

  const filtered = useMemo(()=>releases.filter(r=>{
    const text=search.trim().toLowerCase();
    const matches=!text || titleOf(r.media).toLowerCase().includes(text) || r.media.genres.some(g=>g.toLowerCase().includes(text));
    const premiere= r.episode===1;
    return matches && (kind==='all'||(kind==='premiere'?premiere:!premiere));
  }),[releases,search,kind]);

  const days = useMemo(()=>{
    const firstDay=monthStart.getDay();
    const count=monthEnd.getDate();
    const cells: (Date|null)[]=[];
    for(let i=0;i<firstDay;i++) cells.push(null);
    for(let d=1;d<=count;d++) cells.push(new Date(month.getFullYear(),month.getMonth(),d));
    while(cells.length%7!==0) cells.push(null);
    return cells;
  },[month,monthStart,monthEnd]);

  const onDay = (date:Date) => filtered.filter(r=>{
    const d=new Date(r.airingAt*1000);
    return d.getFullYear()===date.getFullYear()&&d.getMonth()===date.getMonth()&&d.getDate()===date.getDate();
  });
  const upcoming = filtered.filter(r=>r.airingAt>=Math.floor(Date.now()/1000)).slice(0,5);
  const countPremieres = releases.filter(r=>r.episode===1).length;
  const uniqueAnime = new Set(releases.map(r=>r.media.id)).size;
  const shiftMonth=(n:number)=>setMonth(new Date(month.getFullYear(),month.getMonth()+n,1));
  const dateLabel=(timestamp:number)=>new Date(timestamp*1000).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  const dateFull=(timestamp:number)=>new Date(timestamp*1000).toLocaleDateString([], {weekday:'short',month:'short',day:'numeric'});
  const todayKey=`${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  return <main className="relative z-10 px-4 pb-14 pt-7 md:px-8 lg:px-12">
    <section className="relative mb-7 overflow-hidden rounded-[28px] border border-fuchsia-300/15 bg-[#10051f] p-6 md:p-9">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_82%_10%,rgba(168,85,247,.28),transparent_38%),radial-gradient(ellipse_at_5%_100%,rgba(217,70,239,.13),transparent_35%)]"/>
      <div className="absolute -right-14 -top-20 h-72 w-72 rounded-full border border-fuchsia-300/10"/>
      <div className="absolute right-12 top-10 h-40 w-40 rounded-full border border-violet-300/10"/>
      <div className="relative grid gap-7 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.2em] text-fuchsia-200"><Sparkles className="h-3.5 w-3.5"/> AnimeVerse • Live schedule</div>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight text-white md:text-6xl">Every episode.<br/><span className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-cyan-200 bg-clip-text text-transparent">Right on time.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-white/55 md:text-base">A living calendar for premieres, weekly episodes, and the next anime you’ll fall in love with.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={()=>{setMonth(new Date(today.getFullYear(),today.getMonth(),1));setKind('all');setSearch('');}} className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"><CalendarCheck2 className="h-4 w-4"/> Jump to today</button>
            <button onClick={()=>navigate('/seasons')} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.05] px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/10">Explore seasonal anime <ArrowUpRight className="h-4 w-4"/></button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[{label:'Scheduled',value:loading?'—':releases.length,icon:CalendarDays},{label:'Premieres',value:loading?'—':countPremieres,icon:Flame},{label:'Anime titles',value:loading?'—':uniqueAnime,icon:Tv}].map(s=><div key={s.label} className="rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4"><s.icon className="mb-3 h-4 w-4 text-fuchsia-300"/><div className="text-2xl font-black text-white sm:text-3xl">{s.value}</div><div className="mt-1 text-[11px] text-white/45 sm:text-xs">{s.label}</div></div>)}
        </div>
      </div>
    </section>

    <section className="mb-5 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#10051f]/80 p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <button onClick={()=>shiftMonth(-1)} aria-label="Previous month" className="rounded-xl border border-white/10 bg-white/[.04] p-2.5 text-white/70 hover:bg-white/10"><ChevronLeft className="h-5 w-5"/></button>
        <div className="min-w-[180px]"><div className="text-xl font-bold text-white">{MONTHS[month.getMonth()]} <span className="text-fuchsia-300">{month.getFullYear()}</span></div><div className="text-xs text-white/40">Release schedule · your local time</div></div>
        <button onClick={()=>shiftMonth(1)} aria-label="Next month" className="rounded-xl border border-white/10 bg-white/[.04] p-2.5 text-white/70 hover:bg-white/10"><ChevronRight className="h-5 w-5"/></button>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative min-w-0 flex-1 sm:min-w-[220px]"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find anime or genre..." className="h-11 w-full rounded-xl border border-white/10 bg-black/20 pl-10 pr-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-fuchsia-400/50"/></label>
        <label className="relative"><ListFilter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fuchsia-300"/><select value={kind} onChange={e=>setKind(e.target.value as typeof kind)} className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-[#1a0b2c] pl-9 pr-4 text-sm text-white outline-none sm:w-auto"><option value="all">All releases</option><option value="premiere">Premieres</option><option value="episodes">Episodes</option></select></label>
        <div className="flex rounded-xl border border-white/10 bg-black/20 p-1"><button onClick={()=>setView('month')} className={`rounded-lg px-3 py-2 text-xs font-semibold ${view==='month'?'bg-fuchsia-500/20 text-fuchsia-200':'text-white/45'}`}>Month</button><button onClick={()=>setView('list')} className={`rounded-lg px-3 py-2 text-xs font-semibold ${view==='list'?'bg-fuchsia-500/20 text-fuchsia-200':'text-white/45'}`}>Agenda</button></div>
      </div>
    </section>

    {error && <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/[.06] p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-rose-200">Schedule couldn’t load</p><p className="mt-1 text-sm text-white/55">{error}</p></div><button onClick={load} className="inline-flex items-center gap-2 self-start rounded-xl border border-white/10 px-4 py-2 text-sm text-white hover:bg-white/10"><RefreshCw className="h-4 w-4"/> Retry</button></div>}

    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#10051f]/80">
        <div className="flex items-center justify-between border-b border-white/[.07] px-4 py-4 md:px-5"><div className="flex items-center gap-2 text-sm font-bold text-white"><CalendarDays className="h-4 w-4 text-fuchsia-300"/>{view==='month'?'Monthly lineup':'Release agenda'}</div><span className="text-xs text-white/40">{filtered.length} events</span></div>
        {loading ? <div className="flex min-h-[420px] items-center justify-center gap-3 text-sm text-white/50"><Loader2 className="h-5 w-5 animate-spin text-fuchsia-300"/> Syncing release dates from AniList…</div> : view==='month' ? <>
          <div className="grid grid-cols-7 border-b border-white/[.06] bg-white/[.025]">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d} className="py-3 text-center text-[10px] font-bold uppercase tracking-wider text-white/35 sm:text-xs">{d}</div>)}</div>
          <div className="grid grid-cols-7">
            {days.map((date,i)=>{
              if(!date)return <div key={`blank-${i}`} className="min-h-[92px] border-b border-r border-white/[.045] bg-black/[.08] sm:min-h-[126px]"/>;
              const events=onDay(date); const isToday=`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`===todayKey;
              return <div key={date.toISOString()} className={`min-h-[92px] border-b border-r border-white/[.045] p-1.5 sm:min-h-[126px] sm:p-2 ${isToday?'bg-fuchsia-500/[.07]':''}`}>
                <div className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${isToday?'bg-gradient-to-br from-fuchsia-500 to-violet-500 text-white':'text-white/45'}`}>{date.getDate()}</div>
                <div className="space-y-1">
                  {events.slice(0,2).map(r=><button key={r.id} onClick={()=>setSelected(r)} title={`${titleOf(r.media)} · Episode ${r.episode}`} className={`group block w-full overflow-hidden rounded-md border px-1.5 py-1 text-left text-[9px] leading-tight transition sm:px-2 sm:text-[10px] ${r.episode===1?'border-fuchsia-400/20 bg-fuchsia-500/15 text-fuchsia-100 hover:bg-fuchsia-500/25':'border-violet-400/15 bg-violet-500/10 text-violet-100 hover:bg-violet-500/20'}`}><span className="block truncate font-semibold">{titleOf(r.media)}</span><span className="mt-0.5 block text-white/45">Ep {r.episode}</span></button>)}
                  {events.length>2&&<button onClick={()=>setView('list')} className="text-[9px] font-semibold text-fuchsia-300">+{events.length-2} more</button>}
                </div>
              </div>;
            })}
          </div>
        </> : <div className="divide-y divide-white/[.06]">{filtered.length===0?<div className="p-10 text-center text-sm text-white/45">No releases match these filters for this month.</div>:filtered.map(r=><button key={r.id} onClick={()=>setSelected(r)} className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-white/[.035] sm:p-4"><img src={r.media.coverImage.large||r.media.coverImage.extraLarge} alt="" className="h-16 w-11 rounded-lg object-cover"/><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold text-white">{titleOf(r.media)}</div><div className="mt-1 text-xs text-white/45">{dateFull(r.airingAt)} · Episode {r.episode}</div></div><div className="text-right"><div className="text-sm font-bold text-fuchsia-200">{dateLabel(r.airingAt)}</div><div className="text-[10px] text-white/35">{r.episode===1?'Premiere':'New episode'}</div></div><ChevronRight className="h-4 w-4 text-white/30"/></button>)}</div>}
      </section>

      <aside className="space-y-5">
        <section className="rounded-2xl border border-fuchsia-300/15 bg-gradient-to-br from-[#21103a] to-[#10051f] p-4">
          <div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Flame className="h-4 w-4 text-orange-300"/> Coming up next</h2><span className="rounded-full bg-white/[.06] px-2 py-1 text-[10px] text-white/45">Live list</span></div>
          {loading?<div className="space-y-3">{[1,2,3].map(n=><div key={n} className="h-16 animate-pulse rounded-xl bg-white/[.05]"/>)}</div>:upcoming.length===0?<p className="text-sm text-white/45">No upcoming releases match your filters.</p>:<div className="space-y-3">{upcoming.map((r,i)=><button key={r.id} onClick={()=>setSelected(r)} className="flex w-full items-center gap-3 text-left"><div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg"><img src={r.media.coverImage.large||r.media.coverImage.extraLarge} alt="" className="h-full w-full object-cover"/><span className="absolute bottom-0 left-0 right-0 bg-black/75 py-0.5 text-center text-[9px] font-bold">#{i+1}</span></div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-white">{titleOf(r.media)}</div><div className="mt-1 flex items-center gap-1 text-[10px] text-white/45"><Clock3 className="h-3 w-3"/>{dateFull(r.airingAt)} · Ep {r.episode}</div></div><ChevronRight className="h-4 w-4 shrink-0 text-fuchsia-300/60"/></button>)}</div>}
        </section>
        <section className="rounded-2xl border border-white/10 bg-[#10051f]/70 p-4"><div className="mb-3 flex items-center gap-2 text-sm font-bold text-white"><Sparkles className="h-4 w-4 text-cyan-200"/> Calendar tip</div><p className="text-xs leading-5 text-white/50">Premiere badges mark episode 1. Airing times are displayed in your device’s local timezone, so the date may differ from the original Japanese broadcast day.</p><button onClick={()=>navigate('/discover')} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-300 hover:text-fuchsia-200">Discover more anime <ArrowUpRight className="h-3.5 w-3.5"/></button></section>
      </aside>
    </div>

    <AnimatePresence>{selected&&<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={()=>setSelected(null)}><motion.div initial={{opacity:0,y:18,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10}} onClick={e=>e.stopPropagation()} className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-fuchsia-300/20 bg-[#140725] shadow-2xl shadow-fuchsia-950/40"><button onClick={()=>setSelected(null)} aria-label="Close release details" className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-2 text-white/70 hover:text-white"><X className="h-4 w-4"/></button><div className="relative h-44 overflow-hidden sm:h-56"><img src={selected.media.bannerImage||selected.media.coverImage.extraLarge} alt="" className="h-full w-full object-cover opacity-70"/><div className="absolute inset-0 bg-gradient-to-t from-[#140725] via-[#140725]/20 to-transparent"/><div className="absolute bottom-4 left-5 right-5 flex items-end gap-3"><img src={selected.media.coverImage.extraLarge} alt="" className="h-24 w-16 rounded-xl border border-white/20 object-cover shadow-lg"/><div className="pb-1"><div className="mb-1 inline-flex rounded-full bg-fuchsia-500/20 px-2 py-1 text-[10px] font-bold text-fuchsia-200">{selected.episode===1?'SERIES PREMIERE':'NEW EPISODE'}</div><h3 className="text-xl font-black text-white sm:text-2xl">{titleOf(selected.media)}</h3></div></div></div><div className="p-5 sm:p-6"><div className="flex flex-wrap gap-2 text-xs text-white/50"><span className="rounded-full border border-white/10 px-3 py-1.5">Episode {selected.episode}{selected.media.episodes?` / ${selected.media.episodes}`:''}</span>{selected.media.averageScore&&<span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5"><Star className="h-3 w-3 text-amber-300"/> {(selected.media.averageScore/10).toFixed(1)}</span>}{selected.media.studios?.nodes?.[0]?.name&&<span className="rounded-full border border-white/10 px-3 py-1.5">{selected.media.studios.nodes[0].name}</span>}</div><p className="mt-4 text-sm text-white/65">{dateFull(selected.airingAt)} at {dateLabel(selected.airingAt)} · local time</p><div className="mt-5 flex flex-wrap gap-3"><button onClick={()=>saveAnime({id:selected.media.id,title:titleOf(selected.media),romaji:selected.media.title.romaji,cover:selected.media.coverImage.extraLarge||selected.media.coverImage.large,banner:selected.media.bannerImage,genres:selected.media.genres,year:selected.media.startDate?.year||selected.media.seasonYear,episodes:selected.media.episodes,score:selected.media.averageScore?selected.media.averageScore/10:undefined,studio:selected.media.studios?.nodes?.[0]?.name})} className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-300/20 bg-fuchsia-500/10 px-4 py-2.5 text-sm font-semibold text-fuchsia-100 hover:bg-fuchsia-500/20"><BookmarkPlus className="h-4 w-4"/> Save to Watchlist</button><button onClick={()=>navigate(`/watch-orders?search=${encodeURIComponent(titleOf(selected.media))}`)} className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white"><ListFilter className="h-4 w-4"/> Find watch order</button><a href={`https://anilist.co/anime/${selected.media.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.05] px-4 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10">AniList details <ExternalLink className="h-3.5 w-3.5"/></a></div></div></motion.div></motion.div>}</AnimatePresence>
  </main>;
};
export default ReleaseCalendar;
