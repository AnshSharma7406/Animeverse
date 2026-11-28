import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { saveAnime } from '../lib/watchlist';
import { motion } from 'framer-motion';
import { Search, Users, Sparkles, BookmarkPlus, LoaderCircle, ExternalLink, RotateCcw } from 'lucide-react';

type Anime = { id: number; idMal?: number | null; title: { english?: string | null; romaji?: string; native?: string }; coverImage?: { extraLarge?: string; large?: string }; bannerImage?: string; description?: string; seasonYear?: number; episodes?: number; studios?: { nodes: { name: string }[] } };
type Character = { id: number; name: { full: string; native?: string }; image: { large: string }; description?: string | null; gender?: string | null; age?: string | null; dateOfBirth?: { month?: number; day?: number } | null; favourites: number; siteUrl: string; role?: 'MAIN' | 'SUPPORTING' | 'BACKGROUND' };
const API = 'https://graphql.anilist.co';

const TENRAI_API = 'https://api.tenrai.org/v1';
type TenraiCharacter = {
  character?: {
    name?: string;
    images?: {
      webp?: { large_image_url?: string; image_url?: string };
      jpg?: { large_image_url?: string; image_url?: string };
    };
  };
  role?: string;
};
const normalizeCharacterName = (value = '') => value.toLocaleLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9faf]/g, '');
const characterNameKeys = (value = '') => {
  const normalized = normalizeCharacterName(value);
  const tokens = value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/).filter(Boolean).sort();
  return [normalized, tokens.join('')].filter(Boolean);
};
const pickTenraiPortrait = (entry: TenraiCharacter) =>
  entry.character?.images?.webp?.large_image_url ||
  entry.character?.images?.jpg?.large_image_url ||
  entry.character?.images?.webp?.image_url ||
  entry.character?.images?.jpg?.image_url || '';
// Tenrai is the maintained Jikan-compatible public API. The timeout ensures
// character profiles are never held hostage by an external image provider.
async function loadHighQualityPortraits(malId: number | null | undefined, cast: Character[]) {
  if (!malId) return cast;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(`${TENRAI_API}/anime/${malId}/characters`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return cast;
    const payload = await response.json();
    const externalCast: TenraiCharacter[] = payload.data || [];
    const imageByName = new Map<string, string>();
    for (const entry of externalCast) {
      const keys = characterNameKeys(entry.character?.name || '');
      const image = pickTenraiPortrait(entry);
      if (image) keys.forEach(key => imageByName.set(key, image));
    }
    return cast.map(character => {
      const keys = [character.name.full, character.name.native].filter(Boolean).flatMap(characterNameKeys);
      const portrait = keys.map(key => imageByName.get(key)).find(Boolean);
      return portrait ? { ...character, image: { ...character.image, large: portrait } } : character;
    });
  } catch (error) {
    // Keep AniList portraits; API outages must not blank or delay the gallery.
    console.info('Tenrai portrait enrichment unavailable; using AniList portraits.');
    return cast;
  } finally {
    window.clearTimeout(timeout);
  }
}

const clean = (html = '') => html
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/https?:\/\/\S+/g, '')
  .replace(/\*\*(.*?)\*\*/g, '$1')
  .replace(/__(.*?)__/g, '$1')
  .replace(/\*(.*?)\*/g, '$1')
  .replace(/_(.*?)_/g, '$1')
  .replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&')
  .replace(/\s{2,}/g, ' ').trim();
const titleOf = (a: Anime) => a.title.english || a.title.romaji || a.title.native || 'Anime';
const gql = async (query: string, variables: object) => {
  const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables }) });
  if (!res.ok) throw new Error(`AniList returned ${res.status}`);
  const json = await res.json(); if (json.errors?.length) throw new Error(json.errors[0].message || 'AniList query failed');
  return json.data;
};

const Characters: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialId = Number(params.get('animeId')) || 0;
  const [animeTitle, setAnimeTitle] = useState(params.get('anime') || '');
  const [search, setSearch] = useState(params.get('anime') || '');
  const [suggestions, setSuggestions] = useState<Anime[]>([]);
  const [anime, setAnime] = useState<Anime | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selected, setSelected] = useState<Character | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const portraitRunRef = useRef(0);

  const loadAnime = useCallback(async (id: number, name = '') => {
    const portraitRun = ++portraitRunRef.current;
    setAnimeTitle(name); setLoading(true); setError(''); setCharacters([]); setSelected(null);
    try {
      const data = await gql(`query ($id:Int!) { Media(id:$id,type:ANIME) { id idMal title { english romaji native } bannerImage coverImage { extraLarge large } description seasonYear episodes studios { nodes { name } } characters(sort: [ROLE, FAVOURITES], page:1, perPage:50) { edges { role node { id name { full native } image { large } description gender age dateOfBirth { month day } favourites siteUrl } } } } }`, { id });
      const m = data.Media; if (!m) throw new Error('Anime could not be found in AniList.');
      setAnime(m); setAnimeTitle(titleOf(m)); setSearch(titleOf(m));
      const list = (m.characters?.edges || [])
        .filter((edge: any) => edge.role === 'MAIN' || edge.role === 'SUPPORTING')
        .map((e: any) => ({ ...e.node, role: e.role }))
        .filter((c: Character) => c.image?.large)
        .sort((a: Character, b: Character) => Number(b.role === 'MAIN') - Number(a.role === 'MAIN') || (b.favourites || 0) - (a.favourites || 0))
        .slice(0, 12);
      // Show only the most relevant cast: MAIN characters first, then the most popular SUPPORTING characters (maximum 12). Enrich portrait URLs in the background.
      setCharacters(list);
      setSelected(list[0] || null);
      void loadHighQualityPortraits(m.idMal, list).then(enriched => {
        if (portraitRun !== portraitRunRef.current) return;
        if (enriched !== list) {
          setCharacters(enriched);
          setSelected(previous => previous
            ? enriched.find(character => character.id === previous.id) || previous
            : enriched[0] || null);
        }
      });
      setParams({ anime: titleOf(m), animeId: String(m.id) }, { replace: true });
    } catch (e: any) { setError(e.message || 'Unable to load character profiles.'); }
    finally { setLoading(false); }
  }, [setParams]);

  useEffect(() => { if (initialId) void loadAnime(initialId, params.get('anime') || ''); }, [initialId]); // deep link from Discover

  const findAnime = async () => {
    if (!search.trim()) return;
    setSearching(true); setError(''); setSuggestions([]);
    try {
      const data = await gql(`query ($search:String!) { Page(page:1,perPage:8) { media(search:$search,type:ANIME,sort: [SEARCH_MATCH]) { id title { english romaji native } coverImage { extraLarge large } bannerImage } } }`, { search: search.trim() });
      setSuggestions(data.Page.media || []);
      if (!data.Page.media?.length) setError('No anime found. Try another title.');
    } catch (e: any) { setError(e.message || 'Anime search failed.'); }
    finally { setSearching(false); }
  };

  const studio = anime?.studios?.nodes?.[0]?.name || 'Anime studio details unavailable';

  return <main className="relative min-h-[85vh] px-4 pb-20 pt-10 sm:px-7 lg:px-12">
    <div className="mx-auto max-w-[1450px]">
      <header className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div><p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.28em] text-fuchsia-300"><Sparkles size={14}/> AnimeVerse character archive</p>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">Character <span className="text-gradient">Gallery</span></h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55 sm:text-base">Explore high-resolution character portraits, profiles, and the world behind every anime.</p></div>
        <form className="flex w-full max-w-xl gap-2" onSubmit={e => { e.preventDefault(); void findAnime(); }}>
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-white/[.055] px-4 py-3 focus-within:border-fuchsia-400/50"><Search className="shrink-0 text-fuchsia-300" size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search anime to explore its characters..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"/></div>
          <button disabled={searching || !search.trim()} className="rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 text-sm font-bold text-white disabled:opacity-50">{searching ? <LoaderCircle className="animate-spin" size={18}/> : 'Search'}</button>
        </form>
      </header>

      {suggestions.length > 0 && <section className="mb-8 rounded-2xl border border-fuchsia-300/15 bg-[#10051e]/90 p-4"><div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-white">Choose anime</h2><button onClick={() => setSuggestions([])} className="text-xs text-white/45">Close</button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">{suggestions.map(a=><button key={a.id} onClick={()=>{setSuggestions([]);void loadAnime(a.id,titleOf(a));}} className="group overflow-hidden rounded-xl border border-white/10 bg-white/[.03] text-left hover:border-fuchsia-300/40"><img src={a.coverImage?.extraLarge||a.coverImage?.large} alt={titleOf(a)} className="aspect-[2/3] w-full object-cover transition group-hover:scale-[1.03]"/><span className="block truncate p-2 text-xs font-semibold text-white/80">{titleOf(a)}</span></button>)}</div></section>}

      {error && <div className="mb-6 rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200">{error}</div>}
      {!anime && !loading && <section className="flex min-h-[390px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[.025] px-6 text-center"><div className="mb-4 rounded-2xl border border-fuchsia-300/20 bg-fuchsia-500/10 p-5 text-fuchsia-200"><Users size={34}/></div><h2 className="text-2xl font-bold text-white">Find your favourite anime characters</h2><p className="mt-3 max-w-lg text-sm leading-6 text-white/50">Search an anime above, or open Characters from an anime's Discover detail card to load its cast automatically.</p></section>}
      {loading && <div className="flex min-h-[420px] items-center justify-center gap-3 text-fuchsia-200"><LoaderCircle className="animate-spin" size={24}/> Loading character gallery…</div>}

      {anime && !loading && <>
        <section id="character-feature" className="relative isolate mb-10 min-h-[610px] overflow-hidden rounded-[28px] border border-white/15 bg-[#10051e] shadow-[0_35px_100px_rgba(0,0,0,.45)] sm:min-h-[650px]">
          {anime.bannerImage && <img src={anime.bannerImage} alt="" className="absolute inset-0 h-full w-full object-cover object-center opacity-55" />}
          <div className="absolute inset-0 bg-gradient-to-r from-[#10051e] via-[#10051e]/75 to-[#10051e]/15"/><div className="absolute inset-0 bg-gradient-to-t from-[#10051e] via-transparent to-[#10051e]/20"/>
          <div className="relative grid min-h-[610px] items-end gap-7 p-5 sm:min-h-[650px] sm:p-9 lg:grid-cols-[minmax(0,1fr)_minmax(320px,.78fr)] lg:items-center lg:p-12">
            <div className="max-w-2xl self-end lg:self-center">
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs"><span className="rounded-full border border-fuchsia-300/30 bg-black/30 px-3 py-1.5 text-fuchsia-100">{studio}</span>{anime.seasonYear && <span className="text-white/55">{anime.seasonYear}</span>}{anime.episodes && <span className="text-white/55">• {anime.episodes} episodes</span>}</div>
              <h2 className="mb-4 text-4xl font-black leading-[.98] tracking-tight text-white drop-shadow-xl sm:text-6xl">{animeTitle}</h2>
              <p className="mb-6 max-w-xl text-sm leading-7 text-white/70 sm:text-base">{clean(anime.description || 'Discover the memorable characters and stories from this anime.') .slice(0,420)}{clean(anime.description || '').length>420?'…':''}</p>
              <div className="flex flex-wrap gap-2"><button onClick={()=>saveAnime({id:anime.id,title:animeTitle,cover:anime.coverImage?.extraLarge||anime.coverImage?.large||'',banner:anime.bannerImage,synopsis:anime.description,genres:[],year:anime.seasonYear,episodes:anime.episodes,studio})} className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/25 bg-fuchsia-500/10 px-4 py-2.5 text-xs font-semibold text-fuchsia-100 hover:bg-fuchsia-500/20"><BookmarkPlus size={14}/> Add to Watchlist</button><button onClick={()=>{setAnime(null);setCharacters([]);setSelected(null);setAnimeTitle('');setSearch('');setParams({}, {replace:true});}} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2.5 text-xs font-semibold text-white/80 hover:bg-white/10"><RotateCcw size={14}/> Choose another anime</button><a href={`https://anilist.co/anime/${anime.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-500/15 px-4 py-2.5 text-xs font-semibold text-fuchsia-100">Anime details <ExternalLink size={13}/></a></div>
            </div>
            {selected && <motion.div key={selected.id} initial={{opacity:0,x:25}} animate={{opacity:1,x:0}} className="relative mx-auto w-full max-w-[520px] lg:mx-0 lg:justify-self-end"><div className="portrait-frame relative overflow-hidden rounded-[28px] border border-fuchsia-200/30 bg-gradient-to-br from-fuchsia-400/20 via-white/5 to-emerald-300/15 p-2.5 shadow-[0_28px_90px_rgba(168,85,247,.22)] backdrop-blur-md"><div className="overflow-hidden rounded-[21px] border border-white/10 bg-[#080610]/55"><img src={selected.image.large} alt={selected.name.full} className="max-h-[560px] w-full rounded-[21px] object-contain object-center sm:max-h-[640px]"/><div className="absolute inset-x-2.5 bottom-2.5 rounded-b-[21px] bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-4 pt-12"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-fuchsia-200">Featured character</p><h3 className="mt-1 text-2xl font-black text-white">{selected.name.full}</h3>{selected.name.native && <p className="mt-1 text-sm text-white/60">{selected.name.native}</p>}</div></div></div></motion.div>}
          </div>
        </section>

        <section className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.25em] text-fuchsia-300">Character archive</p>
            <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">Every character from <span className="text-gradient">{animeTitle}</span></h2>
            <p className="mt-2 text-sm text-white/45">Browse the available cast profiles — each character gets their own cinematic feature card.</p>
          </div>
          <span className="rounded-full border border-fuchsia-300/20 bg-fuchsia-500/10 px-4 py-2 text-xs font-semibold text-fuchsia-100">{characters.length} profiles loaded</span>
        </section>

        {characters.length===0 ? (
          <p className="rounded-2xl border border-white/10 p-8 text-center text-white/50">AniList has no character portraits listed for this anime yet.</p>
        ) : (
          <div className="space-y-7">
            {characters.map((c) => (
              <motion.article key={c.id} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true, amount:.12}} transition={{duration:.45}}
                className="character-cinema-card group relative isolate min-h-[540px] overflow-hidden rounded-[30px] border border-white/20 bg-[#101b12] shadow-[0_25px_80px_rgba(0,0,0,.35)] sm:min-h-[590px]">
                <img src={c.image.large} alt="" aria-hidden="true" loading="lazy"
                  className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover object-center blur-[2px] opacity-45 transition duration-700 group-hover:scale-[1.13]"/>
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07150d]/95 via-[#17351d]/75 to-[#193b23]/25"/>
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06120b]/80 via-transparent to-[#06120b]/20"/>
                <div className="grid min-h-[540px] items-center gap-5 p-5 sm:min-h-[590px] sm:p-8 lg:grid-cols-[minmax(250px,.78fr)_minmax(320px,1.12fr)_minmax(120px,.42fr)] lg:gap-7 lg:p-10">
                  <div className="relative z-10 max-w-xl py-3">
                    <p className="mb-5 inline-flex rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-white/80 backdrop-blur-md">{titleOf(anime)} · {c.role === 'MAIN' ? 'Main Character' : 'Supporting Character'}</p>
                    <h3 className="max-w-[14ch] text-4xl font-black uppercase leading-[.98] tracking-tight text-white drop-shadow-xl sm:text-5xl lg:text-6xl">{c.name.full}</h3>
                    {c.name.native && <p className="mt-3 text-sm font-medium tracking-wide text-white/75">{c.name.native}</p>}
                    <p className="mt-5 max-w-lg text-sm leading-7 text-white/85 sm:text-base sm:leading-8">{clean(c.description || `Discover ${c.name.full}, a character from ${titleOf(anime)}.`).slice(0,520)}{clean(c.description||'').length>520?'…':''}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {c.gender && <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-xs text-white/85 backdrop-blur">{c.gender}</span>}
                      {c.age && <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-xs text-white/85 backdrop-blur">Age {c.age}</span>}
                      {c.dateOfBirth?.month && c.dateOfBirth?.day && <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-xs text-white/85 backdrop-blur">Birthday {c.dateOfBirth.month}/{c.dateOfBirth.day}</span>}
                    </div>
                    <a href={c.siteUrl} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/25 bg-emerald-900/70 px-5 py-3 text-xs font-bold text-white shadow-lg backdrop-blur-md transition hover:bg-emerald-700/80">Character archive <ExternalLink size={14}/></a>
                  </div>
                  <div className="relative flex h-full min-h-[430px] items-center justify-center px-1 py-6 sm:px-3 lg:min-h-[610px]">
                    <div className="portrait-frame relative h-full w-full max-w-[510px] overflow-hidden rounded-[30px] border border-fuchsia-200/30 bg-gradient-to-br from-fuchsia-400/20 via-white/5 to-emerald-300/15 p-2.5 shadow-[0_28px_90px_rgba(168,85,247,.20)] transition duration-500 group-hover:border-fuchsia-200/50 group-hover:shadow-[0_32px_100px_rgba(168,85,247,.30)]">
                      <div className="flex h-full min-h-[405px] items-center justify-center overflow-hidden rounded-[22px] border border-white/10 bg-[#080610]/45 sm:min-h-[500px] lg:min-h-[585px]">
                        <img src={c.image.large} alt={c.name.full} loading="lazy" className="h-full max-h-[690px] w-full object-contain object-center drop-shadow-[0_24px_35px_rgba(0,0,0,.5)] transition duration-500 group-hover:scale-[1.025] sm:max-h-[760px]"/>
                      </div>
                    </div>
                  </div>
                  <div className="hidden self-center text-right lg:block">
                    {c.name.native && <p className="break-words text-3xl font-light leading-[1.5] tracking-[.14em] text-white/90 [writing-mode:vertical-rl]">{c.name.native}</p>}
                    <p className="mt-5 text-xs font-bold uppercase tracking-[.25em] text-white/60">{(c.favourites||0).toLocaleString()} fans</p>
                  </div>
                </div>
                <div className="absolute bottom-4 right-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-white/55 sm:bottom-6 sm:right-8"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/> AnimeVerse Character Archive</div>
              </motion.article>
            ))}
          </div>
        )}
      </>}
    </div>
  </main>;
};
export default Characters;