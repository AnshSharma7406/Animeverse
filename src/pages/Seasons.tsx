import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3,
  Loader2, PlayCircle, RefreshCw, Search, Sparkles, Star, Tv2, X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cleanDescription } from '../hooks/useAniListData';
import WatchlistActions from '../components/WatchlistActions';

type SeasonName = 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';
type AnimeStatus = 'RELEASING' | 'FINISHED' | 'NOT_YET_RELEASED' | 'CANCELLED' | 'HIATUS';
type SeasonAnime = {
  id: number;
  title: { english: string | null; romaji: string };
  description: string | null;
  coverImage: { extraLarge: string; large: string };
  bannerImage: string | null;
  episodes: number | null;
  averageScore: number | null;
  genres: string[];
  season: SeasonName | null;
  seasonYear: number | null;
  startDate: { year: number | null; month?: number | null; day?: number | null };
  status: AnimeStatus;
  studios: { nodes: { name: string }[] };
};

const SEASONS: { value: SeasonName; label: string; months: string }[] = [
  { value: 'WINTER', label: 'Winter', months: 'Jan – Mar' },
  { value: 'SPRING', label: 'Spring', months: 'Apr – Jun' },
  { value: 'SUMMER', label: 'Summer', months: 'Jul – Sep' },
  { value: 'FALL', label: 'Fall', months: 'Oct – Dec' },
];

const getSeasonNow = (): SeasonName => {
  const m = new Date().getMonth() + 1;
  if (m <= 3) return 'WINTER';
  if (m <= 6) return 'SPRING';
  if (m <= 9) return 'SUMMER';
  return 'FALL';
};

const seasonQuery = `
query SeasonCatalog($season: MediaSeason!, $year: Int!, $page: Int!) {
  Page(page: $page, perPage: 30) {
    pageInfo { hasNextPage }
    media(type: ANIME, isAdult: false, season: $season, seasonYear: $year, sort: POPULARITY_DESC) {
      id
      title { english romaji }
      description(asHtml: false)
      coverImage { extraLarge large }
      bannerImage
      episodes
      averageScore
      genres
      season
      seasonYear
      startDate { year month day }
      status
      studios(isMain: true) { nodes { name } }
    }
  }
}`;

const titleOf = (a: SeasonAnime) => a.title.english || a.title.romaji;
const studioOf = (a: SeasonAnime) => a.studios?.nodes?.[0]?.name || 'Studio details unavailable';
const scoreOf = (a: SeasonAnime) => a.averageScore ? (a.averageScore / 10).toFixed(1) : '—';
const statusLabel = (s: AnimeStatus) => s === 'RELEASING' ? 'Airing' : s === 'NOT_YET_RELEASED' ? 'Upcoming' : s === 'FINISHED' ? 'Completed' : s === 'HIATUS' ? 'On hiatus' : 'Status unknown';

const Seasons: React.FC = () => {
  const navigate = useNavigate();
  const now = new Date();
  const [season, setSeason] = useState<SeasonName>(getSeasonNow());
  const [year, setYear] = useState(now.getFullYear());
  const [status, setStatus] = useState<'ALL' | 'RELEASING' | 'NOT_YET_RELEASED' | 'FINISHED'>('ALL');
  const [search, setSearch] = useState('');
  const [anime, setAnime] = useState<SeasonAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasNext, setHasNext] = useState(false);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState<SeasonAnime | null>(null);

  const loadSeason = useCallback(async (nextPage = 1, append = false) => {
    append ? setLoadingMore(true) : setLoading(true);
    setError('');
    try {
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query: seasonQuery, variables: { season, year, page: nextPage } }),
      });
      if (!response.ok) throw new Error(`Catalog request returned ${response.status}`);
      const json = await response.json();
      if (json.errors?.length) throw new Error(json.errors[0].message || 'AniList query failed');
      const result = json.data?.Page;
      if (!result) throw new Error('No seasonal catalog data received.');
      setAnime((old) => append ? [...old, ...(result.media || [])] : (result.media || []));
      setHasNext(Boolean(result.pageInfo?.hasNextPage));
      setPage(nextPage);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load seasonal anime.');
      if (!append) setAnime([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [season, year]);

  useEffect(() => { loadSeason(1); }, [loadSeason]);

  const visible = useMemo(() => anime.filter((a) => {
    const matchesStatus = status === 'ALL' || a.status === status;
    const matchesSearch = !search.trim() || titleOf(a).toLowerCase().includes(search.trim().toLowerCase()) ||
      a.genres.some((g) => g.toLowerCase().includes(search.trim().toLowerCase()));
    return matchesStatus && matchesSearch;
  }), [anime, status, search]);

  const seasonLabel = SEASONS.find((s) => s.value === season)?.label || season;
  const seasonIndex = SEASONS.findIndex((s) => s.value === season);
  const shiftSeason = (direction: number) => {
    const next = seasonIndex + direction;
    if (next < 0) { setSeason('FALL'); setYear((y) => y - 1); }
    else if (next > 3) { setSeason('WINTER'); setYear((y) => y + 1); }
    else setSeason(SEASONS[next].value);
  };

  return (
    <main className="relative z-10 px-5 pb-14 pt-8 md:px-10 lg:px-14">
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-fuchsia-300/15 bg-gradient-to-br from-[#1d0b38] via-[#10051f] to-[#22083d] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.18em] text-fuchsia-200">
              <Sparkles className="h-3.5 w-3.5" /> Seasonal anime guide
            </div>
            <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">Anime <span className="bg-gradient-to-r from-fuchsia-300 to-violet-400 bg-clip-text text-transparent">Seasons</span></h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60 md:text-base">Explore every seasonal lineup, discover what's airing, and find the next series for your watchlist.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => shiftSeason(-1)} aria-label="Previous season" className="rounded-xl border border-white/10 bg-white/[.04] p-3 text-white/70 transition hover:bg-white/10 hover:text-white"><ChevronLeft className="h-5 w-5" /></button>
            <div className="min-w-[155px] rounded-xl border border-fuchsia-300/20 bg-black/20 px-4 py-2.5 text-center">
              <p className="text-sm font-bold text-white">{seasonLabel} {year}</p>
              <p className="mt-0.5 text-[11px] text-white/45">{SEASONS[seasonIndex]?.months}</p>
            </div>
            <button onClick={() => shiftSeason(1)} aria-label="Next season" className="rounded-xl border border-white/10 bg-white/[.04] p-3 text-white/70 transition hover:bg-white/10 hover:text-white"><ChevronRight className="h-5 w-5" /></button>
            <label className="relative">
              <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Select season year" className="h-[52px] appearance-none rounded-xl border border-white/10 bg-[#1b0a2e] pl-4 pr-10 text-sm font-semibold text-white outline-none focus:border-fuchsia-300/50">
                {Array.from({ length: 26 }, (_, i) => now.getFullYear() + 2 - i).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
            </label>
          </div>
        </div>
        <div className="relative mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SEASONS.map((s) => (
            <button key={s.value} onClick={() => setSeason(s.value)} className={`rounded-xl border px-4 py-3 text-left transition ${season === s.value ? 'border-fuchsia-300/40 bg-fuchsia-500/15 shadow-[0_0_25px_rgba(192,38,211,.09)]' : 'border-white/8 bg-white/[.025] hover:border-white/20 hover:bg-white/[.05]'}`}>
              <span className={`block text-sm font-bold ${season === s.value ? 'text-fuchsia-100' : 'text-white/70'}`}>{s.label}</span>
              <span className="mt-1 block text-[11px] text-white/40">{s.months}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mb-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#10051f]/70 p-4 md:flex-row md:items-center md:justify-between">
        <label className="relative block flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search this season by anime or genre…" aria-label="Search seasonal anime" className="h-11 w-full rounded-xl border border-white/10 bg-black/20 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-fuchsia-300/50" />
        </label>
        <div className="flex flex-wrap gap-2">
          {([{ value: 'ALL', label: 'All titles' }, { value: 'RELEASING', label: 'Airing' }, { value: 'NOT_YET_RELEASED', label: 'Upcoming' }, { value: 'FINISHED', label: 'Completed' }] as const).map((f) => (
            <button key={f.value} onClick={() => setStatus(f.value)} className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${status === f.value ? 'border-fuchsia-300/30 bg-fuchsia-500/15 text-fuchsia-100' : 'border-white/10 bg-white/[.025] text-white/55 hover:text-white'}`}>{f.label}</button>
          ))}
        </div>
      </section>

      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-fuchsia-300"><Tv2 className="mr-1.5 inline h-3.5 w-3.5" /> Seasonal lineup</p>
          <h2 className="mt-1 text-2xl font-bold text-white">{seasonLabel} {year} Anime</h2>
          {!loading && <p className="mt-1 text-xs text-white/40">{visible.length} titles shown · data from AniList</p>}
        </div>
        <button onClick={() => loadSeason(1)} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60 transition hover:bg-white/[.05] hover:text-white disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh</button>
      </div>

      {error && <div className="mb-5 rounded-xl border border-rose-300/20 bg-rose-500/10 p-4 text-sm text-rose-100">{error}<button onClick={() => loadSeason(1)} className="ml-3 underline">Try again</button></div>}

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-white/5 bg-white/[.025]"><div className="aspect-[2/3] bg-white/[.06]" /><div className="p-3"><div className="h-3 w-4/5 rounded bg-white/[.07]" /><div className="mt-2 h-2 w-1/2 rounded bg-white/[.05]" /></div></div>)}
        </div>
      ) : visible.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((a, i) => (
            <motion.button type="button" key={a.id} onClick={() => setSelected(a)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22, delay: Math.min(i * .02, .2) }}
              className="group overflow-hidden rounded-2xl border border-white/[.08] bg-white/[.035] text-left transition hover:-translate-y-1 hover:border-fuchsia-300/35 hover:bg-white/[.06] focus:outline-none focus:ring-2 focus:ring-fuchsia-300/50">
              <div className="relative aspect-[2/3] overflow-hidden bg-gradient-to-br from-violet-950 to-slate-950">
                <img src={a.coverImage.extraLarge || a.coverImage.large} alt={`${titleOf(a)} poster`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/5 to-transparent" />
                <span className={`absolute left-2 top-2 rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur ${a.status === 'RELEASING' ? 'border-emerald-300/25 bg-emerald-950/65 text-emerald-200' : a.status === 'NOT_YET_RELEASED' ? 'border-sky-300/25 bg-sky-950/65 text-sky-200' : 'border-white/15 bg-black/55 text-white/70'}`}>{statusLabel(a.status)}</span>
                {a.averageScore && <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-[11px] font-bold text-amber-200 backdrop-blur"><Star className="h-3 w-3 fill-amber-200" />{scoreOf(a)}</span>}
                <div className="absolute bottom-2 left-2 right-2"><p className="line-clamp-2 text-sm font-bold leading-5 text-white">{titleOf(a)}</p><p className="mt-1 truncate text-[10px] text-white/55">{studioOf(a)}</p></div>
              </div>
              <div className="flex items-center justify-between gap-2 p-3 text-[11px] text-white/45">
                <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{a.startDate?.month ? `${a.startDate.month}/${a.startDate.day || 1}` : year}</span>
                <span className="inline-flex items-center gap-1"><PlayCircle className="h-3.5 w-3.5" />{a.episodes ? `${a.episodes} eps` : 'TBA'}</span>
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[.025] px-6 py-16 text-center">
          <Tv2 className="mx-auto h-10 w-10 text-fuchsia-300/60" /><h3 className="mt-4 text-lg font-semibold text-white">No titles match these filters</h3><p className="mt-2 text-sm text-white/45">Try another status or clear your search.</p>
          <button onClick={() => { setSearch(''); setStatus('ALL'); }} className="mt-5 rounded-full bg-fuchsia-600 px-5 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500">Clear filters</button>
        </div>
      )}

      {!loading && hasNext && !search && status === 'ALL' && <div className="mt-9 flex justify-center"><button onClick={() => loadSeason(page + 1, true)} disabled={loadingMore} className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/25 bg-fuchsia-500/10 px-6 py-3 text-sm font-semibold text-fuchsia-100 transition hover:bg-fuchsia-500/20 disabled:opacity-50">{loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" /> Loading</> : 'Load more seasonal anime'}</button></div>}

      {selected && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`${titleOf(selected)} details`} onClick={() => setSelected(null)}>
        <motion.div initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} onClick={(e) => e.stopPropagation()} className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#10051f] shadow-2xl">
          <button onClick={() => setSelected(null)} aria-label="Close details" className="absolute right-3 top-3 z-10 rounded-full border border-white/15 bg-black/55 p-2 text-white/75 hover:text-white"><X className="h-4 w-4" /></button>
          <div className="relative h-44 sm:h-60">{selected.bannerImage && <img src={selected.bannerImage} alt="" className="h-full w-full object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-[#10051f] via-[#10051f]/25 to-transparent" /></div>
          <div className="relative -mt-14 flex flex-col gap-5 p-5 sm:flex-row sm:p-7">
            <img src={selected.coverImage.extraLarge || selected.coverImage.large} alt="" className="h-40 w-28 rounded-xl border border-white/10 object-cover shadow-xl sm:h-52 sm:w-36" />
            <div className="min-w-0 flex-1 pt-1">
              <h2 className="text-2xl font-black text-white sm:text-3xl">{titleOf(selected)}</h2>
              <p className="mt-2 text-xs text-fuchsia-200/70">{studioOf(selected)} · {seasonLabel} {year} · {selected.episodes ? `${selected.episodes} episodes` : 'Episode count TBA'} · {statusLabel(selected.status)}</p>
              <div className="mt-3 flex flex-wrap gap-2">{selected.genres.slice(0, 6).map((g) => <span key={g} className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-xs text-fuchsia-100">{g}</span>)}</div>
              <p className="mt-4 text-sm leading-6 text-white/65">{cleanDescription(selected.description)}</p>
              <WatchlistActions anime={{id:selected.id,title:titleOf(selected),romaji:selected.title.romaji,cover:selected.coverImage.extraLarge||selected.coverImage.large,banner:selected.bannerImage,synopsis:selected.description,genres:selected.genres,year:selected.startDate?.year||selected.seasonYear,episodes:selected.episodes,score:selected.averageScore?selected.averageScore/10:undefined,studio:studioOf(selected)}}/><button onClick={() => { const title = titleOf(selected); setSelected(null); navigate(`/watch-orders?search=${encodeURIComponent(title)}`); }} className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"><Clock3 className="h-4 w-4" /> Explore watch order</button>
            </div>
          </div>
        </motion.div>
      </div>}
    </main>
  );
};

export default Seasons;
