import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, Mail, ListChecks } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import AnimeCard from '../components/AnimeCard';
import SectionHeader from '../components/SectionHeader';
import { trendingAnime as fallbackTrending, latestReleases as fallbackLatest, upcomingAnime, watchOrders, studios, type StudioData, type AnimeData } from '../data/featuredAnime';
import { useTrendingAnime, useSeasonalAnime, getTitle, getStudio, getRating, getStatus, cleanDescription, getAccentColor } from '../hooks/useAniListData';

/* ─── Scroll carousel helpers ─── */
const useScrollCarousel = () => {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 'left' | 'right') => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir === 'left' ? -300 : 300, behavior: 'smooth' });
  };
  return { ref, scroll };
};

/* ─── Horizontal scrollable section ─── */
interface HScrollSectionProps {
  title: string;
  accent: string;
  subtitle?: string;
  children: React.ReactNode;
}
const HScrollSection: React.FC<HScrollSectionProps> = ({ title, accent, subtitle, children }) => {
  const { ref, scroll } = useScrollCarousel();
  return (
    <section className="mb-16">
      <SectionHeader
        title={title}
        accent={accent}
        subtitle={subtitle}
        action={
          <div className="flex gap-2">
            <button
              onClick={() => scroll('left')}
              className="p-2 rounded-full border border-white/15 bg-white/5 hover:bg-purple-500/20 hover:border-purple-500/40 text-white/60 hover:text-white transition-all duration-200"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-2 rounded-full border border-white/15 bg-white/5 hover:bg-purple-500/20 hover:border-purple-500/40 text-white/60 hover:text-white transition-all duration-200"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        }
      />
      <div
        ref={ref}
        className="flex gap-5 overflow-x-auto pb-4 scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {children}
      </div>
    </section>
  );
};

/* ─── Resolve real anime artwork from AniList in one request ─── */
const HOME_ART_SEARCHES = [
  'Jujutsu Kaisen', 'Demon Slayer: Kimetsu no Yaiba', 'One Piece', 'Solo Leveling',
  'Demon Slayer: Kimetsu no Yaiba', 'Jujutsu Kaisen', 'Frieren: Beyond Journey\'s End',
  'One Piece', 'Vinland Saga', 'Kill la Kill',
  'Demon Slayer', 'Fate/stay night: Unlimited Blade Works',
  'Monogatari Series', 'Mobile Suit Gundam',
  'Attack on Titan', 'Vinland Saga', 'Spy x Family', 'Blue Lock',
  'Dandadan', 'Shangri-La Frontier', 'Delicious in Dungeon', 'Kaiju No. 8',
  'Demon Slayer: Kimetsu no Yaiba', 'Jujutsu Kaisen', 'Solo Leveling',
  'One Piece', 'Frieren: Beyond Journey\'s End', 'Chainsaw Man',
];

const useHomeArtwork = () => {
  const [art, setArt] = useState<Record<string, string>>({});
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    // Small, independent requests avoid AniList rejecting one oversized query.
    const fetchAniListBatch = async (start: number, titles: string[]) => {
      const fields = titles.map((title, offset) =>
        `art${start + offset}: Media(search: ${JSON.stringify(title)}, type: ANIME, isAdult: false) { title { english romaji } coverImage { extraLarge large } bannerImage description(asHtml: false) startDate { year } seasonYear status studios(isMain: true) { nodes { name } } }`
      );
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query: `query HomeArtworkBatch { ${fields.join('\n')} }` }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`AniList artwork request failed (${response.status})`);
      const payload = await response.json();
      if (payload?.errors?.length) throw new Error('AniList returned GraphQL errors');
      return payload?.data || {};
    };

    const fetchKitsuImage = async (title: string) => {
      const url = `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(title)}&page[limit]=1`;
      const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/vnd.api+json' } });
      if (!response.ok) throw new Error('Kitsu artwork fallback unavailable');
      const payload = await response.json();
      const item = payload?.data?.[0]?.attributes;
      return item?.posterImage?.large || item?.posterImage?.medium || item?.coverImage?.large || '';
    };

    const resolve = async () => {
      const next: Record<string, string> = {};
      // Split into groups of four so a single failed query cannot blank every card.
      for (let start = 0; start < HOME_ART_SEARCHES.length; start += 4) {
        if (cancelled) return;
        const batch = HOME_ART_SEARCHES.slice(start, start + 4);
        try {
          const data = await fetchAniListBatch(start, batch);
          batch.forEach((_, offset) => {
            const media = data[`art${start + offset}`];
            const image = media?.coverImage?.extraLarge || media?.coverImage?.large || media?.bannerImage;
            if (image) next[String(start + offset)] = image;
          });
        } catch (error) {
          if (controller.signal.aborted || cancelled) return;
          // Retry only this failed group using Kitsu, preserving successful images.
          const fallbackImages = await Promise.all(batch.map((title) =>
            fetchKitsuImage(title).catch(() => '')
          ));
          fallbackImages.forEach((image, offset) => {
            if (image) next[String(start + offset)] = image;
          });
        }
        if (!cancelled) setArt({ ...next });
      }
    };

    const timeout = window.setTimeout(() => controller.abort(), 35000);
    resolve().catch(() => {
      // Keep already resolved images; each card retains its designed fallback.
    }).finally(() => window.clearTimeout(timeout));
    return () => { cancelled = true; controller.abort(); window.clearTimeout(timeout); };
  }, []);
  return art;
};

/* ─── Studio Card ─── */
const StudioCard: React.FC<{ studio: StudioData; artwork?: string; delay?: number; onSelect: (studio: StudioData) => void }> = ({ studio, artwork, delay = 0, onSelect }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -5 }}
    onClick={() => onSelect(studio)}
    role="button"
    tabIndex={0}
    onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") onSelect(studio); }}
    aria-label={`Explore ${studio.name} studio and anime`}
    className="relative flex-shrink-0 overflow-hidden rounded-2xl cursor-pointer group transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
    style={{ width: '210px', background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.09)' }}
  >
    <div className="relative h-28 overflow-hidden bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950">
      {artwork && <img src={artwork} alt={`${studio.name} featured anime artwork`} loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-110"
        onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
      <div className="absolute inset-0 bg-gradient-to-t from-[#10051f] via-[#10051f]/20 to-transparent" />
      <div className="absolute left-3 bottom-3 rounded-lg border border-white/25 bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
        <span className="text-white text-sm font-black tracking-wide">{studio.name}</span>
      </div>
      <span className="absolute right-3 top-3 rounded-full bg-black/55 border border-white/20 px-2 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
        Animation studio
      </span>
    </div>
    <div className="p-3.5">
      <p className="text-white/45 text-[10px] uppercase tracking-[.18em] mb-1.5">Featured anime</p>
      {studio.knownFor.slice(0, 3).map((title) => (
        <p key={title} className="text-purple-200 text-xs leading-5 truncate">{title}</p>
      ))}
    </div>
  </motion.div>
);


type StudioAnimeItem = {
  id: number;
  title: { english?: string | null; romaji?: string | null };
  coverImage?: { large?: string | null };
  format?: string | null;
  startDate?: { year?: number | null };
  averageScore?: number | null;
  genres?: string[];
  siteUrl?: string;
  description?: string | null;
};

const STUDIO_PROFILES: Record<string, { founded: string; overview: string; signature: string }> = {
  'Ufotable': {
    founded: '2000 · Japan',
    overview: 'Known for cinematic action, meticulous compositing, and striking effects animation. Its work on the Fate titles and Demon Slayer helped define its visual identity.',
    signature: 'Cinematic action · Digital compositing · Fantasy'
  },
  'MAPPA': {
    founded: '2011 · Japan',
    overview: 'An animation studio recognized for ambitious action productions, expressive direction, and a wide range of contemporary anime adaptations.',
    signature: 'High-energy action · Dramatic direction · Modern hits'
  },
  'Madhouse': {
    founded: '1972 · Japan',
    overview: 'A veteran studio with a broad catalogue spanning acclaimed films, psychological thrillers, fantasy, and influential television anime.',
    signature: 'Distinctive directors · Genre variety · Classic titles'
  },
  'Toei Animation': {
    founded: '1948 · Japan',
    overview: 'One of Japan’s long-running animation studios, responsible for major enduring franchises and a huge body of television and film animation.',
    signature: 'Long-running franchises · Adventure · Family classics'
  },
  'WIT Studio': {
    founded: '2012 · Japan',
    overview: 'Known for bold visual direction and dynamic productions, including early seasons of Attack on Titan and acclaimed adventure dramas.',
    signature: 'Dynamic action · Strong visual direction · Adventure'
  },
  'TRIGGER': {
    founded: '2011 · Japan',
    overview: 'A creator-driven studio celebrated for energetic animation, expressive designs, inventive worlds, and playful, high-impact storytelling.',
    signature: 'Expressive animation · Sci-fi · Original concepts'
  }
};

const StudioDetails: React.FC<{ studio: StudioData; onClose: () => void }> = ({ studio, onClose }) => {
  const [anime, setAnime] = useState<StudioAnimeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const profile = STUDIO_PROFILES[studio.name] || {
    founded: 'Japanese animation studio',
    overview: `${studio.name} is an animation production studio. Explore its credited anime and discover notable productions.`,
    signature: 'Anime production'
  };

  useEffect(() => {
    const controller = new AbortController();
    const query = `query { Studio(search: ${JSON.stringify(studio.name)}) { id name siteUrl media(sort: POPULARITY_DESC, isMain: true, perPage: 24) { nodes { id title { english romaji } coverImage { large } format startDate { year } averageScore genres siteUrl description } } } }`;
    fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query }),
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) throw new Error('Studio catalogue request failed');
        return response.json();
      })
      .then((payload) => {
        const nodes = payload?.data?.Studio?.media?.nodes;
        if (Array.isArray(nodes) && nodes.length) setAnime(nodes);
      })
      .catch(() => {
        // The featured anime listed on the Home card remains available if the API is offline.
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [studio.name]);

  const fallbackTitles = studio.knownFor;
  const visibleAnime = anime.length ? anime : fallbackTitles.map((title, index) => ({
    id: -(index + 1),
    title: { english: title, romaji: title },
    coverImage: undefined,
    format: 'Featured',
    startDate: {},
    averageScore: null,
    genres: [],
    siteUrl: undefined,
    description: undefined
  }));

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md md:p-8"
      role="dialog" aria-modal="true" aria-label={`${studio.name} studio details`} onClick={onClose}>
      <motion.section
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative my-auto w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#10051f] shadow-2xl shadow-purple-950/50"
        onClick={(event) => event.stopPropagation()}>
        <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-purple-950 via-fuchsia-950/70 to-[#10051f] px-6 py-9 md:px-10 md:py-12">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-fuchsia-400 via-purple-700 to-transparent" />
          <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full border border-white/15 bg-black/30 px-3 py-2 text-sm text-white/80 hover:bg-white/10" aria-label="Close studio details">✕</button>
          <p className="relative mb-3 text-xs font-bold uppercase tracking-[.22em] text-fuchsia-300">AnimeVerse · Studio Archive</p>
          <h2 className="relative text-4xl font-black tracking-tight text-white md:text-6xl">{studio.name}</h2>
          <p className="relative mt-3 max-w-3xl text-sm leading-7 text-white/70 md:text-base">{profile.overview}</p>
          <div className="relative mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs text-white/80">{profile.founded}</span>
            <span className="rounded-full border border-fuchsia-300/20 bg-fuchsia-500/10 px-3 py-1.5 text-xs text-fuchsia-200">{profile.signature}</span>
            {anime.length > 0 && <span className="rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs text-white/80">{anime.length} popular credits</span>}
          </div>
        </div>

        <div className="px-5 py-7 md:px-10 md:py-9">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.24em] text-fuchsia-300">Production catalogue</p>
              <h3 className="mt-1 text-2xl font-extrabold text-white md:text-3xl">Famous anime & productions</h3>
            </div>
            <p className="text-xs text-white/45">{anime.length ? 'Popular titles · AniList credits' : 'Featured titles · Live catalogue loading'}</p>
          </div>
          {loading && <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-1/3 animate-pulse rounded-full bg-fuchsia-500" /></div>}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {visibleAnime.map((title) => (
              <a key={title.id} href={title.siteUrl || `https://anilist.co/search/anime?search=${encodeURIComponent(title.title.english || title.title.romaji || '')}`}
                target="_blank" rel="noreferrer"
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[.035] transition hover:-translate-y-1 hover:border-fuchsia-400/40 hover:bg-purple-500/10">
                <div className="aspect-[3/4] overflow-hidden bg-gradient-to-br from-purple-900 to-slate-950">
                  {title.coverImage?.large
                    ? <img src={title.coverImage.large} alt={title.title.english || title.title.romaji || 'Anime poster'} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    : <div className="flex h-full items-center justify-center p-3 text-center text-sm font-bold text-purple-200">{title.title.english || title.title.romaji}</div>}
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 min-h-10 text-sm font-bold text-white">{title.title.english || title.title.romaji}</p>
                  <p className="mt-1 text-[11px] text-white/45">{title.format || 'Anime'}{typeof title.startDate === 'object' && title.startDate !== null && 'year' in title.startDate && typeof title.startDate.year === 'number' ? ` · ${title.startDate.year}` : ''}</p>
                  {title.averageScore ? <p className="mt-2 text-xs text-amber-300">★ {(title.averageScore / 10).toFixed(1)}</p> : null}
                </div>
              </a>
            ))}
          </div>
          <p className="mt-5 text-[11px] leading-5 text-white/40">Anime credits and posters are provided through AniList. Studio credits may include co-productions; featured titles are shown as a fallback when the catalogue cannot load.</p>
        </div>
      </motion.section>
    </div>
  );
};

/* ─── Watch Order Card ─── */
const WatchOrderCard: React.FC<{ wo: (typeof watchOrders)[0]; delay?: number }> = ({ wo, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -6 }}
    className="relative flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer group"
    style={{ width: '260px', height: '160px' }}
  >
    {wo.image ? <img src={wo.image} alt={`${wo.franchise} watch order artwork`} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" /> : <div className="w-full h-full bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 transition-transform duration-500 group-hover:scale-110" />}
    <div
      className="absolute inset-0"
      style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)' }}
    />
    <div className="absolute bottom-0 left-0 right-0 p-4">
      <div className="flex items-center gap-2 mb-1">
        <ListChecks className="w-3.5 h-3.5 text-fuchsia-400" />
        <span className="text-fuchsia-400 text-xs font-semibold">{wo.entries} entries</span>
      </div>
      <h4 className="text-white font-bold text-sm">{wo.franchise}</h4>
      <p className="text-white/60 text-xs mt-0.5">{wo.description}</p>
    </div>
  </motion.div>
);

/* ─── Newsletter Section ─── */
const NewsletterSection: React.FC = () => {
  const [email, setEmail] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail('');
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mb-16 relative overflow-hidden rounded-2xl p-8 md:p-12"
      style={{
        background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(192,38,211,0.15))',
        border: '1px solid rgba(167,139,250,0.2)',
      }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: 'radial-gradient(ellipse at 50% 100%, rgba(167,139,250,0.3), transparent 70%)',
        }}
      />
      <div className="relative text-center max-w-xl mx-auto">
        <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30">
          <Mail className="w-4 h-4 text-fuchsia-400" />
          <span className="text-fuchsia-400 text-xs font-semibold tracking-wider uppercase">Newsletter</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
          Stay Ahead of Every Release
        </h2>
        <p className="text-white/50 text-sm mb-6">
          Get notified about new seasons, movie releases, and anime news before anyone else. No spam, only anime.
        </p>
        {submitted ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-fuchsia-400 font-semibold text-sm"
          >
            🎉 You're in! Welcome to AnimeVerse.
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-3 max-w-sm mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="flex-1 bg-white/8 border border-white/15 rounded-full px-4 py-2.5 text-white placeholder-white/30 text-sm outline-none focus:border-purple-400/60 transition-colors"
            />
            <button type="submit" className="btn-primary text-white text-sm font-semibold px-5 py-2.5 rounded-full whitespace-nowrap flex items-center gap-1">
              Subscribe <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}
      </div>
    </motion.section>
  );
};

/* ─── Watchlist Preview ─── */
const WatchlistPreview: React.FC = () => (
  <motion.section
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5 }}
    className="mb-16 p-6 md:p-8 rounded-2xl"
    style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
    }}
  >
    <div className="flex items-center justify-between mb-6">
      <div>
        <span className="text-xs font-semibold tracking-widest uppercase text-fuchsia-400 mb-1 block">Personal</span>
        <h2 className="text-2xl font-bold text-white">My Watchlist</h2>
      </div>
      <button className="btn-primary text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1">
        Sign In to Access <ArrowRight className="w-3 h-3" />
      </button>
    </div>
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
        <ListChecks className="w-7 h-7 text-purple-400" />
      </div>
      <p className="text-white/50 text-sm text-center max-w-xs">
        Sign in to track your anime, mark episodes watched, and get personalised recommendations.
      </p>
    </div>
  </motion.section>
);

/* ─── Home Page ─── */
const Home: React.FC = () => {
  const { data: liveTrending } = useTrendingAnime(12);
  const { data: liveSeasonal } = useSeasonalAnime(12);
  const homeArtwork = useHomeArtwork();
  const [selectedStudio, setSelectedStudio] = useState<StudioData | null>(null);

  const mapLiveAnime = (items: typeof liveTrending): AnimeData[] => items.map((item) => {
    const colors = getAccentColor(item.genres || []);
    const image = item.bannerImage || item.coverImage?.extraLarge || item.coverImage?.large || '';
    return {
      id: item.id,
      title: getTitle(item),
      subtitle: item.title.romaji,
      studio: getStudio(item),
      genres: item.genres || [],
      synopsis: cleanDescription(item.description),
      rating: getRating(item),
      year: item.startDate?.year || item.seasonYear || new Date().getFullYear(),
      episodes: item.episodes ?? undefined,
      status: getStatus(item),
      coverImage: item.coverImage?.extraLarge || item.coverImage?.large || '',
      heroImage: image,
      accentColor: colors.accent,
      glowColor: colors.glow,
    };
  });

  const trendingDisplay = liveTrending.length
    ? mapLiveAnime(liveTrending)
    : fallbackTrending.map((anime, index) => ({ ...anime, coverImage: homeArtwork[String(index + 14)] || anime.coverImage }));
  const latestDisplay = liveSeasonal.length
    ? mapLiveAnime(liveSeasonal)
    : fallbackLatest.map((anime, index) => ({ ...anime, coverImage: homeArtwork[String(index + 18)] || anime.coverImage }));

  return (
    <main>
      {/* Hero */}
      <HeroSection />

      {/* Sections inside main container padding */}
      <div className="px-6 md:px-8 lg:px-12 pt-12">

        {/* Trending Anime */}
        <HScrollSection title="Trending Now" accent="🔥 Popular" subtitle="Most watched anime this season">
          {trendingDisplay.map((anime, i) => (
            <AnimeCard key={anime.id} anime={anime} variant="default" delay={i * 0.1} />
          ))}
        </HScrollSection>

        {/* Latest Releases */}
        <HScrollSection title="Latest Releases" accent="⚡ New" subtitle="Freshly aired episodes and seasons">
          {latestDisplay.map((anime, i) => (
            <AnimeCard key={anime.id} anime={anime} variant="default" delay={i * 0.1} />
          ))}
        </HScrollSection>

        {/* Upcoming Anime + Studios side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {/* Upcoming */}
          <section>
            <SectionHeader
              title="Upcoming Releases"
              accent="📅 Coming Soon"
              subtitle="Upcoming seasons and new anime"
            />
            <div className="flex flex-col gap-3">
              {upcomingAnime.map((anime, i) => {
                const artworkIndex: Record<number, number> = { 15: 0, 16: 1, 17: 2, 18: 3 };
                const image = homeArtwork[String(artworkIndex[anime.id])];
                return <AnimeCard key={anime.id} anime={{ ...anime, coverImage: image || anime.coverImage }} variant="upcoming" delay={i * 0.1} />;
              })}
            </div>
          </section>

          {/* Studios */}
          <section>
            <SectionHeader
              title="Anime Studios"
              accent="🏢 Studios"
              subtitle="Explore by production house"
            />
            <div className="flex flex-wrap gap-4">
              {studios.map((studio, i) => {
                const artworkIndex: Record<number, number> = { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9 };
                return <StudioCard key={studio.id} studio={studio} artwork={homeArtwork[String(artworkIndex[studio.id])]} delay={i * 0.08} onSelect={setSelectedStudio} />;
              })}
            </div>
          </section>
        </div>

        {/* Watch Orders */}
        <section className="mb-16">
          <SectionHeader
            title="Popular Watch Orders"
            accent="📖 Guides"
            subtitle="Never get lost in a franchise again"
            action={
              <button className="text-sm text-fuchsia-400 hover:text-fuchsia-300 transition-colors flex items-center gap-1 font-medium">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />
          <div
            className="flex gap-5 overflow-x-auto pb-4"
            style={{ scrollbarWidth: 'none' }}
          >
            {watchOrders.map((wo, i) => {
              const artworkIndex: Record<number, number> = { 1: 10, 2: 11, 3: 12, 4: 13 };
              const image = homeArtwork[String(artworkIndex[wo.id])];
              return <WatchOrderCard key={wo.id} wo={{ ...wo, image: image || wo.image }} delay={i * 0.1} />;
            })}
          </div>
        </section>

        {/* Watchlist preview */}
        <WatchlistPreview />

        {/* Newsletter */}
        <NewsletterSection />
      </div>
      {selectedStudio && <StudioDetails studio={selectedStudio} onClose={() => setSelectedStudio(null)} />}
    </main>
  );
};

export default Home;
