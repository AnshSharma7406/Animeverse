import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDown, Check, ChevronDown, Film, ListOrdered,
  Search, SkipForward, Sparkles, Tv, BookmarkPlus, Heart
} from 'lucide-react';
import { saveAnime, readWatchlist, toggleFavorite } from '../lib/watchlist';

type WatchItem = {
  id: string; title: string; kind: 'Season' | 'Movie' | 'OVA' | 'Special';
  episodes?: string; year: string; note?: string; canon: 'Canon' | 'Mixed' | 'Optional';
  filler?: number; watched?: boolean;
};
type Franchise = {
  id: string; title: string; subtitle: string; aniListId: number; accent: string;
  tags: string[]; summary: string; items: WatchItem[]; totalEpisodes: number;
  fillerEpisodes: number; recommendation: string;
};

const franchises: Franchise[] = [
  {
    id: 'demon-slayer', title: 'Demon Slayer', subtitle: 'Kimetsu no Yaiba',
    aniListId: 101922,
    accent: '#f97316', tags: ['Action', 'Fantasy', 'Adventure'],
    summary: 'Follow Tanjiro’s journey in release/story order. The theatrical Mugen Train film and its TV adaptation cover the same story, so choose one version.',
    totalEpisodes: 63, fillerEpisodes: 0, recommendation: 'For the smoothest experience, watch the Mugen Train movie OR its seven-episode TV version—not both.',
    items: [
      { id:'ds1', title:'Season 1 — Unwavering Resolve Arc', kind:'Season', episodes:'26 episodes', year:'2019', canon:'Canon' },
      { id:'ds2', title:'Mugen Train (Movie)', kind:'Movie', year:'2020', canon:'Canon', note:'Alternative: Mugen Train TV arc (7 episodes). Pick one version.' },
      { id:'ds3', title:'Mugen Train TV Arc', kind:'Season', episodes:'7 episodes', year:'2021', canon:'Canon', note:'Episodic retelling of the movie with an extra original first episode. Skip if you watched the film.' },
      { id:'ds4', title:'Entertainment District Arc', kind:'Season', episodes:'11 episodes', year:'2021–22', canon:'Canon' },
      { id:'ds5', title:'Swordsmith Village Arc', kind:'Season', episodes:'11 episodes', year:'2023', canon:'Canon' },
      { id:'ds6', title:'Hashira Training Arc', kind:'Season', episodes:'8 episodes', year:'2024', canon:'Canon' },
    ],
  },
  {
    id:'attack-titan', title:'Attack on Titan', subtitle:'Shingeki no Kyojin',
    aniListId:16498,
    accent:'#a3a3a3', tags:['Action', 'Drama', 'Dark Fantasy'],
    summary:'The main story is straightforward. Watch the seasons in release order, then finish with the two Final Chapters specials.',
    totalEpisodes:89, fillerEpisodes:0, recommendation:'The OVAs are optional side stories. The Final Chapters specials complete the main story.',
    items:[
      {id:'aot1',title:'Season 1',kind:'Season',episodes:'25 episodes',year:'2013',canon:'Canon'},
      {id:'aot2',title:'OVA Collection (optional)',kind:'OVA',year:'2013–18',canon:'Optional',note:'Side stories; can be watched after Season 1 or between seasons.'},
      {id:'aot3',title:'Season 2',kind:'Season',episodes:'12 episodes',year:'2017',canon:'Canon'},
      {id:'aot4',title:'Season 3 — Part 1',kind:'Season',episodes:'12 episodes',year:'2018',canon:'Canon'},
      {id:'aot5',title:'Season 3 — Part 2',kind:'Season',episodes:'10 episodes',year:'2019',canon:'Canon'},
      {id:'aot6',title:'The Final Season — Part 1',kind:'Season',episodes:'16 episodes',year:'2020–21',canon:'Canon'},
      {id:'aot7',title:'The Final Season — Part 2',kind:'Season',episodes:'12 episodes',year:'2022',canon:'Canon'},
      {id:'aot8',title:'The Final Chapters — Special 1',kind:'Special',year:'2023',canon:'Canon'},
      {id:'aot9',title:'The Final Chapters — Special 2',kind:'Special',year:'2023',canon:'Canon'},
    ],
  },
  {
    id:'naruto', title:'Naruto', subtitle:'Naruto + Naruto: Shippuden',
    aniListId:20,
    accent:'#fb923c', tags:['Action', 'Adventure', 'Ninja'],
    summary:'A long-running ninja saga with a substantial amount of anime-original filler. This guide separates the main series from the sequel.',
    totalEpisodes:720, fillerEpisodes:293, recommendation:'Skip anime-only filler arcs if you want the manga-focused route. Mixed episodes may contain canon scenes.',
    items:[
      {id:'n1',title:'Naruto',kind:'Season',episodes:'Episodes 1–220',year:'2002–07',canon:'Mixed'},
      {id:'n2',title:'Naruto: Shippuden',kind:'Season',episodes:'Episodes 1–500',year:'2007–17',canon:'Mixed'},
      {id:'n3',title:'The Last: Naruto the Movie',kind:'Movie',year:'2014',canon:'Canon',note:'Recommended after Shippuden episode 493, before episodes 494–500.'},
      {id:'n4',title:'Boruto: Naruto Next Generations (sequel)',kind:'Season',episodes:'Episodes 1 onward',year:'2017–',canon:'Mixed',note:'A separate sequel series; not required to finish Naruto/Shippuden.'},
    ],
  },
  {
    id:'fate', title:'Fate', subtitle:'Fate/stay night universe',
    aniListId:10087,
    accent:'#818cf8', tags:['Fantasy', 'Action', 'Supernatural'],
    summary:'Fate has adaptations of different routes and several spin-offs. Start with the core Fate/stay night story before exploring alternate timelines.',
    totalEpisodes:0, fillerEpisodes:0, recommendation:'There are multiple accepted entry points. This is a beginner-friendly route, not the only canon chronology.',
    items:[
      {id:'f1',title:'Fate/Zero',kind:'Season',episodes:'25 episodes',year:'2011–12',canon:'Canon',note:'Prequel; some viewers prefer starting here, while others recommend it after the Stay Night routes.'},
      {id:'f2',title:'Fate/stay night: Unlimited Blade Works',kind:'Season',episodes:'TV series',year:'2014–15',canon:'Canon'},
      {id:'f3',title:'Fate/stay night: Heaven’s Feel (I–III)',kind:'Movie',year:'2017–20',canon:'Canon',note:'Three-film adaptation of a separate route.'},
      {id:'f4',title:'Fate/stay night (2006)',kind:'Season',episodes:'24 episodes',year:'2006',canon:'Canon',note:'Older adaptation of the first route; optional if you prefer the newer adaptations.'},
      {id:'f5',title:'Fate spin-offs & specials',kind:'Special',year:'Various',canon:'Optional',note:'Explore after the core story.'},
    ],
  },
];



const watchSearchLinks = (item: WatchItem) => {
  const titleQuery = encodeURIComponent(`${item.title} ${item.year}`);
  return [
    { name: 'AniKoto', detail: `Open AniKoto and search for ${item.title} (${item.kind}, ${item.year})`, href: 'https://anikoto.ac/watch/', free: true },
    { name: 'JustWatch India', detail: 'Check season/movie availability by service', href: `https://www.justwatch.com/in/search?q=${titleQuery}`, free: false },
    { name: 'Crunchyroll', detail: 'Licensed anime catalogue', href: `https://www.crunchyroll.com/search?q=${titleQuery}`, free: false },
    { name: 'Netflix', detail: 'Search licensed catalogue', href: `https://www.netflix.com/search?q=${titleQuery}`, free: false },
    { name: 'Prime Video', detail: 'Search catalogue and channels', href: `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${titleQuery}`, free: false },
    { name: 'SonyLIV', detail: 'Search available anime', href: `https://www.sonyliv.com/search/${titleQuery}`, free: false },
    { name: 'JioHotstar', detail: 'Search available anime', href: `https://www.hotstar.com/in/search?q=${titleQuery}`, free: false },
    { name: 'YouTube — official uploads', detail: 'Look for licensed episodes on official distributor channels', href: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.title} ${item.kind} official Muse Asia Ani-One India`)}`, free: true },
  ];
};

const kindIcon = (kind: WatchItem['kind']) => kind === 'Movie' ? Film : kind === 'OVA' || kind === 'Special' ? Sparkles : Tv;
const WatchOrders: React.FC = () => {
  const [routeParams] = useSearchParams();
  const routeSearch = routeParams.get('search') || '';
  const routeAnimeId = routeParams.get('animeId') || '';
  const autoHandledRef = useRef('');
  const [query, setQuery] = useState(routeSearch);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [apiResults, setApiResults] = useState<any[]>([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [dynamicGuide, setDynamicGuide] = useState<Franchise | null>(null);
  const [dynamicLoading, setDynamicLoading] = useState(false);
  const [active, setActive] = useState(franchises[0].id);
  const guideRef = useRef<HTMLElement | null>(null);

  // Search the full AniList anime catalog, not just the curated examples.
  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) { setApiResults([]); setApiError(''); setApiLoading(false); return; }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setApiLoading(true); setApiError('');
      try {
        const response = await fetch('https://graphql.anilist.co', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ query: `query($search:String){Page(perPage:12){media(search:$search,type:ANIME,sort:SEARCH_MATCH){id title{romaji english native} format episodes seasonYear coverImage{large} genres description studios(isMain:true){nodes{name}}}}}`, variables: { search: term } }),
        });
        if (!response.ok) throw new Error('AniList search is temporarily unavailable.');
        const json = await response.json();
        if (json.errors?.length) throw new Error(json.errors[0].message || 'AniList search error');
        if (!cancelled) setApiResults(json.data?.Page?.media || []);
      } catch (e) { if (!cancelled) setApiError(e instanceof Error ? `AniList search failed: ${e.message}` : 'AniList search failed. Check your connection and try again.'); }
      finally { if (!cancelled) setApiLoading(false); }
    }, 400);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [query, searchTrigger]);

  const selectAniListAnime = async (media: any) => {
    setDynamicLoading(true); setApiError('');
    try {
      const api = async (query: string, variables: Record<string, unknown>) => {
        const response = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ query, variables }),
        });
        if (!response.ok) throw new Error(`AniList request failed (${response.status}).`);
        const json = await response.json();
        if (json.errors?.length) throw new Error(json.errors[0].message || 'AniList returned an error.');
        return json.data;
      };

      const detailQuery = `query($id:Int){Media(id:$id,type:ANIME){id title{romaji english} format episodes seasonYear startDate{year} coverImage{large} genres description studios(isMain:true){nodes{name}} relations{edges{relationType node{id type format episodes seasonYear startDate{year} title{romaji english} coverImage{large}}}}}}`;
      const first = await api(detailQuery, { id: media.id });
      const selected = first?.Media;
      if (!selected) throw new Error('Anime details were not returned.');

      // Expand the selected entry into its connected franchise. We prioritize
      // parent/prequel/sequel links, and include movies/OVAs/specials attached
      // to those main entries. This prevents a clicked movie/season from
      // becoming the entire watch guide by itself.
      const allowed = new Set(['PREQUEL','SEQUEL','PARENT','SIDE_STORY','SUMMARY','ALTERNATIVE']);
      const primary = new Set(['PREQUEL','SEQUEL','PARENT']);
      const nodes = new Map<number, any>();
      const relationToSelected = new Map<number, string>();
      nodes.set(selected.id, { ...selected, relation: 'SELECTED' });
      relationToSelected.set(selected.id, 'SELECTED');
      let frontier: any[] = [selected];
      let depth = 0;
      const maxNodes = 30;
      while (frontier.length && depth < 4 && nodes.size < maxNodes) {
        const nextIds = new Set<number>();
        const fetched = await Promise.all(frontier.slice(0, 8).map(async (node:any) => {
          if (node.relations?.edges) return node;
          const data = await api(detailQuery, { id: node.id });
          return data?.Media;
        }));
        for (const node of fetched) {
          if (!node) continue;
          const edges = (node.relations?.edges || []).filter((edge:any) =>
            edge.node?.type === 'ANIME' && allowed.has(edge.relationType));
          // Main-series links first; alternative universes are lower priority.
          edges.sort((a:any,b:any) => (primary.has(a.relationType) ? 0 : 1) - (primary.has(b.relationType) ? 0 : 1));
          for (const edge of edges) {
            const child = edge.node;
            if (!nodes.has(child.id) && nodes.size < maxNodes) {
              nodes.set(child.id, { ...child, relation: edge.relationType, fromId: node.id });
              relationToSelected.set(child.id, edge.relationType);
              if (depth < 2 || primary.has(edge.relationType)) nextIds.add(child.id);
            }
          }
        }
        frontier = [...nextIds].map(id => nodes.get(id)).filter(Boolean);
        depth += 1;
      }

      // Add selected entry's direct franchise links even when graph expansion
      // is bounded, then deduplicate. A generated list is release-order based.
      const all = [...nodes.values()];
      const yearOf = (m:any) => m.seasonYear || m.startDate?.year || 9999;
      const formatOf = (m:any) => String(m.format || 'TV');
      const mainTv = all.filter((m:any) => ['TV','TV_SHORT'].includes(formatOf(m)));
      const earliestMain = mainTv.sort((a:any,b:any) => yearOf(a)-yearOf(b))[0];
      const franchiseTitle = earliestMain?.title?.english || earliestMain?.title?.romaji ||
        selected.title?.english || selected.title?.romaji || 'Anime franchise';
      const selectedTitle = selected.title?.english || selected.title?.romaji || franchiseTitle;

      const ordered = all.sort((a:any,b:any) => {
        const ya=yearOf(a), yb=yearOf(b);
        if (ya !== yb) return ya-yb;
        const rank=(m:any) => {
          const f=formatOf(m);
          return ['TV','TV_SHORT'].includes(f) ? 0 : f==='MOVIE' ? 1 : ['OVA','ONA'].includes(f) ? 2 : 3;
        };
        return rank(a)-rank(b) || a.id-b.id;
      });

      const entries: WatchItem[] = ordered.map((m:any) => {
        const fmt=formatOf(m);
        const kind: WatchItem['kind'] = fmt==='MOVIE' ? 'Movie' : ['OVA','ONA'].includes(fmt) ? 'OVA' : ['SPECIAL','MUSIC'].includes(fmt) ? 'Special' : 'Season';
        const relation=m.relation || relationToSelected.get(m.id) || 'RELATED';
        const label=relation==='PREQUEL'?'Prequel':relation==='SEQUEL'?'Sequel':relation==='PARENT'?'Main/parent series':relation==='SIDE_STORY'?'Side story':relation==='ALTERNATIVE'?'Alternative adaptation':relation==='SUMMARY'?'Recap / summary':m.id===selected.id?'Selected anime':'Franchise entry';
        const optional=['SIDE_STORY','ALTERNATIVE','SUMMARY'].includes(relation);
        const title=m.title?.english || m.title?.romaji || 'Untitled anime';
        return {
          id:`ani-${m.id}`, title, kind,
          episodes:m.episodes ? `${m.episodes} episodes` : undefined,
          year:yearOf(m)!==9999 ? String(yearOf(m)) : 'Release year unavailable',
          canon:optional?'Optional':'Canon',
          note:`${label}${m.id===selected.id ? ' — the title you searched/selected' : ''}. Included in the connected franchise graph. Confirm exact movie placement and filler details for this series.`
        };
      });

      if (earliestMain?.id && (earliestMain.coverImage?.large || selected.coverImage?.large)) {
        setPosters(prev => ({...prev, [earliestMain.id]: earliestMain.coverImage?.large || selected.coverImage?.large || ''}));
      }
      setDynamicGuide({
        id:`ani-franchise-${selected.id}`,
        title:`${franchiseTitle} — Watch Order`,
        subtitle:`Complete connected anime guide · selected: ${selectedTitle}`,
        aniListId: earliestMain?.id || selected.id,
        accent:'#c084fc',
        tags:selected.genres || [],
        summary:`Franchise-level guide for ${franchiseTitle}. It includes connected main-series entries, seasons, movies, OVAs, and specials found through AniList relationships—not just the individual search result. Entries are arranged by release year as a practical starting order.`,
        items:entries,
        totalEpisodes:entries.reduce((sum:any,m:any)=>sum+(Number.parseInt(String(m.episodes||'').replace(/[^0-9]/g,''),10)||0),0),
        fillerEpisodes:0,
        recommendation:'This is a franchise-wide release-order starting point. AniList relations may omit entries or exact chronology; filler episode ranges and movie placement should be verified before labeling them definitive.'
      });
      setActive(`ani-franchise-${selected.id}`);
    } catch (e) {
      setApiError(e instanceof Error ? `Could not generate franchise watch order: ${e.message}` : 'Could not generate this franchise guide. Please try again.');
    } finally {
      setDynamicLoading(false);
    }
  };
  useEffect(() => {
    // Discover can pass an AniList ID + title. Once the API search returns,
    // automatically build the guide so users don't need to search/select twice.
    if (!routeSearch.trim() || apiLoading || dynamicLoading || !apiResults.length) return;
    const requestKey = `${routeAnimeId}:${routeSearch.toLowerCase()}`;
    if (autoHandledRef.current === requestKey) return;
    const requestedId = Number(routeAnimeId);
    const exactById = Number.isFinite(requestedId) && requestedId > 0
      ? apiResults.find((anime:any) => anime.id === requestedId)
      : undefined;
    const normalized = routeSearch.trim().toLowerCase();
    const exactByTitle = apiResults.find((anime:any) =>
      [anime.title?.english, anime.title?.romaji, anime.title?.native]
        .filter(Boolean).some((title:string) => title.trim().toLowerCase() === normalized));
    const bestMatch = exactById || exactByTitle || apiResults[0];
    autoHandledRef.current = requestKey;
    if (bestMatch) void selectAniListAnime(bestMatch);
  }, [routeSearch, routeAnimeId, apiLoading, apiResults, dynamicLoading]);

  useEffect(() => {
    if (dynamicGuide && active === dynamicGuide.id) {
      guideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [dynamicGuide, active]);

  const [posters, setPosters] = useState<Record<number, string>>({});
  useEffect(() => {
    const ids = franchises.map((f) => f.aniListId);
    fetch('https://graphql.anilist.co', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: 'query($ids:[Int]){Page{media(id_in:$ids,type:ANIME){id coverImage{large}}}}', variables: { ids } }),
    }).then((r) => r.ok ? r.json() : Promise.reject()).then((json) => {
      const next: Record<number, string> = {};
      (json.data?.Page?.media || []).forEach((m: {id:number;coverImage:{large:string}}) => { next[m.id] = m.coverImage.large; });
      setPosters(next);
    }).catch(() => { /* poster art is decorative; cards retain gradient fallbacks */ });
  }, []);
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try { return typeof window !== 'undefined' ? JSON.parse(window.localStorage.getItem('animeverse-watch-order-progress') || '{}') : {}; }
    catch { return {}; }
  });
  useEffect(() => {
    try { if (typeof window !== 'undefined') window.localStorage.setItem('animeverse-watch-order-progress', JSON.stringify(completed)); } catch { /* storage may be unavailable */ }
  }, [completed]);
  const [showOptional, setShowOptional] = useState(true);
  const [watchSourceEntry, setWatchSourceEntry] = useState<WatchItem | null>(null);
  const [showNotes, setShowNotes] = useState(true);
  const filtered = useMemo(() => franchises.filter((f) => `${f.title} ${f.subtitle} ${f.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const selected = (dynamicGuide && dynamicGuide.id === active ? dynamicGuide : null) || franchises.find((f) => f.id === active) || filtered[0] || franchises[0];
  const visibleItems = selected.items.filter((i) => showOptional || i.canon !== 'Optional');
  const doneCount = visibleItems.filter((i) => completed[i.id]).length;
  const progress = visibleItems.length ? Math.round(doneCount / visibleItems.length * 100) : 0;

  return <main className="relative z-10 px-5 pb-16 pt-8 md:px-10 lg:px-14">
    <section className="relative mb-8 overflow-hidden rounded-3xl border border-fuchsia-300/15 bg-gradient-to-br from-[#210b3b] via-[#10051f] to-[#260943] p-6 md:p-9">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/15 blur-3xl" />
      <div className="relative max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.17em] text-fuchsia-200"><ListOrdered className="h-3.5 w-3.5"/> Franchise guide</span>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">The right way to <span className="bg-gradient-to-r from-fuchsia-300 to-violet-400 bg-clip-text text-transparent">watch anime.</span></h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60 md:text-base">Season, movie, OVA, special—or skip it? Follow a clean story order, track your progress, and avoid duplicate adaptations.</p>
      </div>
      <div className="relative mt-6 flex flex-wrap gap-2">
        <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-white/65">Release-aware orders</span>
        <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-white/65">Optional side stories</span>
        <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-white/65">Personal progress</span>
      </div>
    </section>

    <section className="mb-7">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-fuchsia-300">Choose a franchise</p><h2 className="mt-1 text-2xl font-bold text-white">Popular watch guides</h2></div>
        <form onSubmit={(e)=>{e.preventDefault(); if(query.trim().length>=2) setSearchTrigger((v)=>v+1);}} className="flex w-full gap-2 sm:max-w-md">
          <label className="relative block min-w-0 flex-1"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search any anime title…" aria-label="Search anime title" className="h-11 w-full rounded-xl border border-white/10 bg-[#10051f]/80 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-fuchsia-300/50"/></label>
          <button type="submit" disabled={query.trim().length<2 || apiLoading} className="h-11 shrink-0 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{apiLoading?'Searching…':'Search'}</button>
        </form>
      </div>
      {query.trim().length >= 2 && <div className="mb-4 rounded-2xl border border-fuchsia-300/15 bg-fuchsia-500/[.045] p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between"><p className="text-xs font-semibold text-fuchsia-200">Search all anime on AniList</p>{apiLoading && <span className="text-xs text-white/40">Searching…</span>}</div>
        {apiError && <p className="mb-3 text-xs text-rose-200/80">{apiError}</p>}
        {dynamicLoading && <p className="mb-3 text-xs text-white/55">Building the relationship-based watch guide…</p>}
        {apiResults.length > 0 && <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">{apiResults.map((anime:any)=><button key={anime.id} onClick={()=>selectAniListAnime(anime)} className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-2.5 text-left transition hover:border-fuchsia-300/30 hover:bg-fuchsia-500/[.07]">
          <img src={anime.coverImage?.large} alt="" loading="lazy" className="h-14 w-10 shrink-0 rounded-md object-cover"/>
          <span className="min-w-0"><span className="block truncate text-sm font-semibold text-white">{anime.title?.english || anime.title?.romaji}</span><span className="mt-1 block text-xs text-white/45">{anime.format || 'Anime'} · {anime.seasonYear || 'Year n/a'} · {anime.episodes ? `${anime.episodes} eps` : 'Episode count n/a'}</span><span className="mt-1.5 block text-[11px] font-semibold text-fuchsia-200">Generate watch order →</span>
        </span></button>)}</div>}
        {!apiLoading && !apiError && !apiResults.length && <p className="text-xs text-white/45">No matches found. Check the spelling or try the Japanese/English title.</p>}
      </div>}
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[.14em] text-white/35">Quick-start guides</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {filtered.map((f) => <button key={f.id} onClick={()=>setActive(f.id)} className={`group flex min-h-[112px] items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition ${active===f.id?'border-fuchsia-300/35 bg-fuchsia-500/10 shadow-[0_0_25px_rgba(192,38,211,.08)]':'border-white/10 bg-white/[.025] hover:border-white/20 hover:bg-white/[.05]'}`}>
          <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-violet-950"><div className="absolute inset-0 bg-gradient-to-br from-fuchsia-900/60 to-violet-950/80"/>{posters[f.aniListId] && <img src={posters[f.aniListId]} alt={`${f.title} poster`} loading="lazy" className="relative h-full w-full object-cover" onError={(e)=>{e.currentTarget.style.display="none";}}/>}</div>
          <div className="min-w-0"><p className="truncate text-sm font-bold text-white">{f.title}</p><p className="mt-1 truncate text-xs text-white/45">{f.subtitle}</p><div className="mt-2 flex flex-wrap gap-1">{f.tags.slice(0,2).map(t=><span key={t} className="rounded-full bg-white/[.06] px-2 py-0.5 text-[10px] text-white/50">{t}</span>)}</div></div>
          <ChevronDown className={`ml-auto h-4 w-4 shrink-0 -rotate-90 ${active===f.id?'text-fuchsia-200':'text-white/25'}`}/>
        </button>)}
      </div>
      {!filtered.length && <p className="rounded-xl border border-white/10 p-6 text-center text-sm text-white/50">No quick guide matches. Search above to load any anime from AniList.</p>}
    </section>

    <section ref={guideRef} className="scroll-mt-24 overflow-hidden rounded-3xl border border-white/10 bg-[#10051f]/80">
      <div className="relative border-b border-white/10 p-5 md:p-7">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{background:`radial-gradient(ellipse at 85% 0%, ${selected.accent}30, transparent 55%)`}}/>
        <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-fuchsia-300">{selected.id.startsWith('ani-franchise-') ? 'Generated from AniList relations' : 'Watch order'}</p><h2 className="mt-2 text-3xl font-black text-white md:text-4xl">{selected.title}</h2><p className="mt-2 text-sm text-white/50">{selected.subtitle}</p><p className="mt-4 text-sm leading-6 text-white/65">{selected.summary}</p></div>
          <div className="min-w-[180px] rounded-2xl border border-white/10 bg-black/20 p-4"><div className="flex items-center justify-between text-xs"><span className="text-white/45">Your progress</span><span className="font-bold text-fuchsia-200">{progress}%</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all" style={{width:`${progress}%`}}/></div><p className="mt-2 text-[11px] text-white/40">{doneCount} of {visibleItems.length} entries completed</p></div>
        </div>
        <div className="relative mt-5 flex flex-wrap items-center gap-3">
          <button onClick={()=>saveAnime({id:selected.aniListId,title:selected.title,cover:posters[selected.aniListId]||'',genres:selected.tags, synopsis:selected.summary})} className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/25 bg-fuchsia-500/10 px-4 py-2 text-xs font-semibold text-fuchsia-100 hover:bg-fuchsia-500/20"><BookmarkPlus className="h-3.5 w-3.5"/> Save anime to Watchlist</button>
          <button onClick={()=>{const existing=readWatchlist().find(x=>x.id===selected.aniListId);if(!existing)saveAnime({id:selected.aniListId,title:selected.title,cover:posters[selected.aniListId]||'',genres:selected.tags,synopsis:selected.summary});toggleFavorite(selected.aniListId);}} className="inline-flex items-center gap-2 rounded-full border border-pink-300/20 bg-pink-500/[.06] px-4 py-2 text-xs font-semibold text-pink-100 hover:bg-pink-500/15"><Heart className="h-3.5 w-3.5"/> Favorite series</button>
          {selected.fillerEpisodes > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/15 bg-amber-400/[.06] px-3 py-2 text-xs text-amber-100/75"><SkipForward className="h-3.5 w-3.5"/> About {selected.fillerEpisodes} filler episodes across the main saga (guide estimate)</span>}
          <label className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-white/60"><input type="checkbox" checked={showOptional} onChange={(e)=>setShowOptional(e.target.checked)} className="accent-fuchsia-500"/> Show optional entries</label>
          <label className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-white/60"><input type="checkbox" checked={showNotes} onChange={(e)=>setShowNotes(e.target.checked)} className="accent-fuchsia-500"/> Show watch notes</label>
          <button onClick={()=>setCompleted({})} className="ml-auto text-xs text-white/40 underline decoration-white/20 underline-offset-4 hover:text-white/75">Reset progress</button>
        </div>
      </div>

      <div className="p-5 md:p-7">
        <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-white/40"><ArrowDown className="h-4 w-4 text-fuchsia-300"/> Follow this order</div>
        <div className="relative">
          <div className="absolute bottom-8 left-[19px] top-8 w-px bg-gradient-to-b from-fuchsia-400/70 via-violet-400/25 to-transparent sm:left-[23px]"/>
          <div className="space-y-3">
            {visibleItems.map((item,index)=>{
              const Icon=kindIcon(item.kind); const isDone=!!completed[item.id];
              return <motion.article key={item.id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:Math.min(index*.035,.25)}} className={`relative flex gap-3 sm:gap-4 ${isDone?'opacity-60':''}`}>
                <div className={`relative z-10 mt-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:h-12 sm:w-12 ${isDone?'border-emerald-300/30 bg-emerald-500/15 text-emerald-200':'border-fuchsia-300/20 bg-[#1c0b31] text-fuchsia-200'}`}>{isDone?<Check className="h-5 w-5"/>:<span className="text-sm font-black">{index+1}</span>}</div>
                <div className={`min-w-0 flex-1 rounded-2xl border p-4 transition sm:p-5 ${isDone?'border-emerald-300/15 bg-emerald-500/[.035]':'border-white/10 bg-white/[.025] hover:border-white/15'}`}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-white/[.06] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white/60"><Icon className="h-3 w-3"/>{item.kind}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.canon==='Canon'?'bg-emerald-500/10 text-emerald-200':item.canon==='Mixed'?'bg-amber-500/10 text-amber-200':'bg-sky-500/10 text-sky-200'}`}>{item.canon}</span><span className="text-[11px] text-white/35">{item.year}</span></div><h3 className={`mt-2 text-base font-bold leading-6 ${isDone?'text-white/65':'text-white'}`}>{item.title}</h3>{item.episodes&&<p className="mt-1 inline-flex items-center gap-1.5 text-xs text-white/45"><Tv className="h-3.5 w-3.5"/>{item.episodes}</p>}{showNotes&&item.note&&<p className="mt-3 rounded-lg border border-amber-200/10 bg-amber-400/[.04] px-3 py-2 text-xs leading-5 text-amber-100/65"><Sparkles className="mr-1.5 inline h-3.5 w-3.5"/>{item.note}</p>}</div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button onClick={()=>setWatchSourceEntry(watchSourceEntry?.id===item.id?null:item)} aria-expanded={watchSourceEntry?.id===item.id} className="inline-flex items-center justify-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-500/10 px-4 py-2 text-xs font-semibold text-fuchsia-100 transition hover:bg-fuchsia-500/20">Where to watch <ChevronDown className={`h-3.5 w-3.5 transition ${watchSourceEntry?.id===item.id?'rotate-180':''}`}/></button>
                      <button onClick={()=>setCompleted((prev)=>({...prev,[item.id]:!prev[item.id]}))} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${isDone?'border-emerald-300/20 bg-emerald-500/10 text-emerald-100':'border-white/10 bg-white/[.04] text-white/65 hover:border-fuchsia-300/25 hover:text-white'}`}>{isDone?<><Check className="h-3.5 w-3.5"/> Watched</>:'Mark watched'}</button>
                    </div>
                  </div>
                  {watchSourceEntry?.id===item.id && <div className="mt-4 rounded-xl border border-fuchsia-300/15 bg-[#160727] p-3 sm:p-4">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-bold text-white">Watch {item.title}</p><p className="mt-1 text-xs text-white/45">Links search for this specific entry ({item.kind}, {item.year}). Availability and language tracks vary by country and can change.</p></div><button onClick={()=>setWatchSourceEntry(null)} className="text-xs text-white/45 hover:text-white">Close</button></div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">{watchSearchLinks(item).map((source)=><a key={source.name} href={source.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[.035] px-3 py-2.5 transition hover:border-fuchsia-300/25 hover:bg-fuchsia-500/[.07]"><span><span className="block text-xs font-semibold text-white">{source.name}{source.free&&<span className="ml-1.5 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] text-emerald-200">Free / official search</span>}</span><span className="mt-1 block text-[10px] leading-4 text-white/40">{source.detail}</span></span><span className="text-xs text-fuchsia-200">↗</span></a>)}</div>
                    <p className="mt-3 text-[11px] leading-5 text-white/40">AnimeVerse links to licensed services and official distributor searches. It does not provide pirated streams or downloads. Check the platform's listing before watching.</p>
                  </div>}
                </div>
              </motion.article>
            })}
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-fuchsia-300/15 bg-fuchsia-500/[.06] p-4"><p className="text-xs font-bold uppercase tracking-[.13em] text-fuchsia-200"><SkipForward className="mr-1.5 inline h-3.5 w-3.5"/> Guide tip</p><p className="mt-2 text-sm leading-6 text-white/60">{selected.recommendation}</p></div>
      </div>
    </section>
    <p className="mt-4 text-center text-[11px] leading-5 text-white/30">Watch-order guides are editorial recommendations. Franchise adaptations and canon classifications can vary; verify special release details before publishing.</p>
  </main>;
};
export default WatchOrders;
