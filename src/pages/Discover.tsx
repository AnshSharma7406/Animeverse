import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Star, CalendarDays, ChevronDown, X, Loader2, Compass, Sparkles } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { cleanDescription } from '../hooks/useAniListData';
import WatchlistActions from '../components/WatchlistActions';

type Media = {
  id: number;
  title: { english: string | null; romaji: string };
  description: string | null;
  coverImage: { extraLarge: string; large: string };
  bannerImage: string | null;
  episodes: number | null;
  averageScore: number | null;
  genres: string[];
  seasonYear: number | null;
  startDate: { year: number | null };
  status: string;
  studios: { nodes: { name: string }[] };
};

const GENRES = ['Action','Adventure','Comedy','Drama','Fantasy','Horror','Mystery','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Thriller'];
const SORTS = [
  { value: 'POPULARITY_DESC', label: 'Most Popular' },
  { value: 'TRENDING_DESC', label: 'Trending' },
  { value: 'SCORE_DESC', label: 'Highest Rated' },
  { value: 'START_DATE_DESC', label: 'Recently Released' },
];

const query = `
query DiscoverAnime($page:Int,$perPage:Int,$search:String,$genre:String,$year:Int,$sort:[MediaSort]) {
  Page(page:$page,perPage:$perPage) {
    pageInfo { hasNextPage }
    media(type:ANIME,isAdult:false,search:$search,genre:$genre,seasonYear:$year,sort:$sort) {
      id title { english romaji } description(asHtml:false)
      coverImage { extraLarge large } bannerImage episodes averageScore genres
      seasonYear startDate { year } status studios(isMain:true) { nodes { name } }
    }
  }
}`;

const titleOf = (m: Media) => m.title.english || m.title.romaji;
const studioOf = (m: Media) => m.studios?.nodes?.[0]?.name || 'Studio not listed';

const Discover: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');
  const [sort, setSort] = useState('POPULARITY_DESC');
  const [items, setItems] = useState<Media[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Media | null>(null);

  const request = useCallback(async (nextPage: number, append = false) => {
    append ? setLoadingMore(true) : setLoading(true);
    setError('');
    try {
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          query,
          variables: {
            page: nextPage, perPage: 24,
            search: search.trim() || undefined,
            genre: genre || undefined,
            year: year ? Number(year) : undefined,
            sort: [sort],
          },
        }),
      });
      if (!response.ok) throw new Error(`Anime catalog request failed (${response.status})`);
      const result = await response.json();
      const pageData = result?.data?.Page;
      if (!pageData) throw new Error('Anime catalog response was empty. Please try again.');
      setItems((current) => append ? [...current, ...(pageData.media || [])] : (pageData.media || []));
      setHasNext(Boolean(pageData.pageInfo?.hasNextPage));
      setPage(nextPage);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load anime right now.');
      if (!append) setItems([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [search, genre, year, sort]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      request(1);
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      setSearchParams(params, { replace: true });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search, genre, year, sort, request, setSearchParams]);

  const activeFilters = useMemo(() => [genre, year].filter(Boolean).length, [genre, year]);

  const clearFilters = () => { setGenre(''); setYear(''); setSearch(''); };

  return (
    <main className="relative z-10 px-5 py-10 md:px-10 lg:px-14">
      <section className="mb-9">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.22em] text-fuchsia-300">
          <Compass className="h-4 w-4" /> Anime explorer
        </div>
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">Discover <span className="text-fuchsia-400">Anime</span></h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55 md:text-base">Find your next obsession. Search thousands of titles, explore genres, and discover your next watch.</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm text-white/60">
            <Sparkles className="h-4 w-4 text-fuchsia-300" /> Live catalog powered by AniList
          </div>
        </div>
      </section>

      <section className="mb-7 rounded-2xl border border-white/10 bg-[#10051f]/75 p-4 md:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search anime titles..." aria-label="Search anime"
              className="h-12 w-full rounded-xl border border-white/10 bg-black/20 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-fuchsia-400/60 focus:ring-2 focus:ring-fuchsia-500/15" />
          </label>
          <div className="flex flex-wrap gap-3">
            <label className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fuchsia-300" />
              <select value={genre} onChange={(e) => setGenre(e.target.value)} aria-label="Filter by genre"
                className="h-12 min-w-[155px] appearance-none rounded-xl border border-white/10 bg-[#1a0b2c] pl-10 pr-9 text-sm text-white outline-none focus:border-fuchsia-400/60">
                <option value="">All genres</option>
                {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            </label>
            <label className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fuchsia-300" />
              <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by year"
                className="h-12 min-w-[125px] appearance-none rounded-xl border border-white/10 bg-[#1a0b2c] pl-10 pr-9 text-sm text-white outline-none focus:border-fuchsia-400/60">
                <option value="">Any year</option>
                {Array.from({ length: 35 }, (_, i) => new Date().getFullYear() - i).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            </label>
            <label className="relative">
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort anime"
                className="h-12 min-w-[155px] appearance-none rounded-xl border border-white/10 bg-[#1a0b2c] px-4 pr-9 text-sm text-white outline-none focus:border-fuchsia-400/60">
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            </label>
          </div>
        </div>
        {(activeFilters > 0 || search) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/50">
            <span>Active filters:</span>
            {search && <span className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-fuchsia-200">“{search}”</span>}
            {genre && <span className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-fuchsia-200">{genre}</span>}
            {year && <span className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-fuchsia-200">{year}</span>}
            <button onClick={clearFilters} className="ml-1 inline-flex items-center gap-1 text-white/65 hover:text-white"><X className="h-3 w-3" /> Clear all</button>
          </div>
        )}
      </section>

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">{search ? `Results for “${search}”` : genre ? `${genre} Anime` : 'Explore the Catalog'}</h2>
          {!loading && <p className="mt-1 text-xs text-white/40">{items.length} titles loaded{hasNext ? ' · more available' : ''}</p>}
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
          {error} <button className="ml-2 underline" onClick={() => request(1)}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => <div key={i} className="animate-pulse overflow-hidden rounded-xl border border-white/5 bg-white/[.03]"><div className="aspect-[2/3] bg-white/[.06]" /><div className="p-3"><div className="h-3 w-4/5 rounded bg-white/[.07]" /><div className="mt-2 h-2 w-1/2 rounded bg-white/[.05]" /></div></div>)}
        </div>
      ) : items.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((anime, index) => (
            <motion.div role="button" tabIndex={0} key={anime.id} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ' ) { e.preventDefault(); setSelected(anime); } }} onClick={() => setSelected(anime)}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, delay: Math.min(index * .025, .25) }}
              className="group overflow-hidden rounded-xl border border-white/[.08] bg-white/[.035] text-left transition hover:-translate-y-1 hover:border-fuchsia-400/35 hover:bg-white/[.06] focus:outline-none focus:ring-2 focus:ring-fuchsia-400/50">
              <div className="relative aspect-[2/3] overflow-hidden bg-gradient-to-br from-purple-950 to-slate-950">
                <img src={anime.coverImage.extraLarge || anime.coverImage.large} alt={`${titleOf(anime)} cover`} loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  onError={(e) => { e.currentTarget.style.opacity = '0'; }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/5 to-transparent" />
                {anime.averageScore && <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-[11px] font-bold text-yellow-300 backdrop-blur"><Star className="h-3 w-3 fill-yellow-300" />{(anime.averageScore / 10).toFixed(1)}</span>}
                <span className="absolute bottom-2 left-2 rounded-md border border-white/15 bg-black/55 px-2 py-1 text-[10px] text-white/75 backdrop-blur">{anime.startDate?.year || anime.seasonYear || 'Year n/a'}</span>
              </div>
              <div className="p-3">
                <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-white">{titleOf(anime)}</h3>
                <p className="mt-1 truncate text-[11px] text-white/40">{studioOf(anime)}</p>
                <div className="mt-2 flex min-h-5 flex-wrap gap-1">
                  {anime.genres.slice(0, 2).map((g) => <span key={g} className="rounded-full bg-fuchsia-500/10 px-2 py-0.5 text-[10px] text-fuchsia-200/80">{g}</span>)}
                {anime.episodes && <span className="text-[10px] text-white/35">{anime.episodes} eps</span>}
              </div>
              <div className="mt-3"><WatchlistActions compact anime={{id:anime.id,title:titleOf(anime),romaji:anime.title.romaji,cover:anime.coverImage.extraLarge||anime.coverImage.large,banner:anime.bannerImage,synopsis:anime.description,genres:anime.genres,year:anime.startDate?.year||anime.seasonYear,episodes:anime.episodes,score:anime.averageScore?anime.averageScore/10:undefined,studio:studioOf(anime)}}/></div>
            </div>
          </motion.div>
        ))}
      </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[.025] px-6 py-16 text-center">
          <Compass className="mx-auto h-10 w-10 text-fuchsia-300/60" />
          <h3 className="mt-4 text-lg font-semibold text-white">No anime found</h3>
          <p className="mt-2 text-sm text-white/45">Try a different title, genre, or release year.</p>
          <button onClick={clearFilters} className="mt-5 rounded-full bg-fuchsia-600 px-5 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500">Reset filters</button>
        </div>
      )}

      {!loading && hasNext && items.length > 0 && (
        <div className="mt-9 flex justify-center">
          <button onClick={() => request(page + 1, true)} disabled={loadingMore}
            className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-6 py-3 text-sm font-semibold text-fuchsia-100 transition hover:bg-fuchsia-500/20 disabled:opacity-50">
            {loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" /> Loading more</> : 'Load More Anime'}
          </button>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`${titleOf(selected)} details`} onClick={() => setSelected(null)}>
          <motion.div initial={{ opacity: 0, y: 14, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#10051f] shadow-2xl">
            <button onClick={() => setSelected(null)} aria-label="Close anime details" className="absolute right-3 top-3 z-10 rounded-full border border-white/15 bg-black/50 p-2 text-white/70 hover:text-white"><X className="h-4 w-4" /></button>
            <div className="relative h-44 sm:h-60">
              {selected.bannerImage && <img src={selected.bannerImage} alt="" className="h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-[#10051f] via-[#10051f]/30 to-transparent" />
            </div>
            <div className="relative -mt-16 flex flex-col gap-5 p-5 sm:flex-row sm:p-7">
              <img src={selected.coverImage.extraLarge || selected.coverImage.large} alt="" className="h-40 w-28 rounded-lg border border-white/10 object-cover shadow-xl sm:h-52 sm:w-36" />
              <div className="min-w-0 flex-1 pt-1">
                <h2 className="text-2xl font-black text-white sm:text-3xl">{titleOf(selected)}</h2>
                <p className="mt-2 text-xs text-fuchsia-200/70">{studioOf(selected)} · {selected.startDate?.year || selected.seasonYear || 'Year unknown'} · {selected.episodes ? `${selected.episodes} episodes` : 'Episode count TBA'}</p>
                <div className="mt-3 flex flex-wrap gap-2">{selected.genres.slice(0, 5).map((g) => <span key={g} className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-xs text-fuchsia-100">{g}</span>)}</div>
                <p className="mt-4 text-sm leading-6 text-white/65">{cleanDescription(selected.description)}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <WatchlistActions anime={{id:selected.id,title:titleOf(selected),romaji:selected.title.romaji,cover:selected.coverImage.extraLarge||selected.coverImage.large,banner:selected.bannerImage,synopsis:selected.description,genres:selected.genres,year:selected.startDate?.year||selected.seasonYear,episodes:selected.episodes,score:selected.averageScore?selected.averageScore/10:undefined,studio:studioOf(selected)}}/>
                  <button onClick={() => { setSelected(null); navigate(`/watch-orders?search=${encodeURIComponent(titleOf(selected))}&animeId=${selected.id}`); }}
                    className="rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110">Find Watch Order</button>
                  <button onClick={() => { setSelected(null); navigate(`/characters?anime=${encodeURIComponent(titleOf(selected))}&animeId=${selected.id}`); }}
                    className="rounded-full border border-fuchsia-300/25 bg-fuchsia-500/10 px-5 py-2.5 text-sm font-semibold text-fuchsia-100 transition hover:border-fuchsia-300/50 hover:bg-fuchsia-500/20">Characters</button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
};

export default Discover;
