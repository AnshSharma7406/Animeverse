import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, BookOpen, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { featuredAnime, type AnimeData } from '../data/featuredAnime';
import { useTrendingAnime, getTitle, getStudio, getRating, getStatus, cleanDescription, getAccentColor } from '../hooks/useAniListData';
import ParticleField from './ParticleField';

const AUTO_PLAY_INTERVAL = 6500;

const HeroSection: React.FC = () => {
  const { data: liveAnime, loading, error } = useTrendingAnime(6);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();

  const liveSlides = useMemo<AnimeData[]>(() => liveAnime.map((item) => {
    const title = getTitle(item);
    const colors = getAccentColor(item.genres || []);
    return {
      id: item.id,
      title,
      subtitle: item.title.romaji,
      studio: getStudio(item),
      genres: item.genres || [],
      synopsis: cleanDescription(item.description),
      rating: getRating(item),
      year: item.startDate?.year || item.seasonYear || new Date().getFullYear(),
      episodes: item.episodes ?? undefined,
      status: getStatus(item),
      // AniList banner is a genuine landscape key visual; cover is a real anime fallback.
      coverImage: item.coverImage?.extraLarge || item.coverImage?.large || '',
      heroImage: item.bannerImage || item.coverImage?.extraLarge || item.coverImage?.large || '',
      accentColor: colors.accent,
      glowColor: colors.glow,
      watchOrderSlug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    };
  }), [liveAnime]);

  // Keep a text-only local fallback. Never show the old Picsum stock images.
  const slides = liveSlides.length ? liveSlides : featuredAnime.map((item) => ({ ...item, heroImage: '', coverImage: '' }));
  const currentIndexSafe = Math.min(currentIndex, Math.max(0, slides.length - 1));
  const anime = slides[currentIndexSafe];

  const goTo = useCallback((index: number, dir: number) => {
    setDirection(dir);
    setCurrentIndex(index);
  }, []);

  const next = useCallback(() => {
    if (slides.length > 1) goTo((currentIndexSafe + 1) % slides.length, 1);
  }, [currentIndexSafe, goTo, slides.length]);

  const prev = useCallback(() => {
    if (slides.length > 1) goTo((currentIndexSafe - 1 + slides.length) % slides.length, -1);
  }, [currentIndexSafe, goTo, slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    timerRef.current = setTimeout(next, AUTO_PLAY_INTERVAL);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [currentIndexSafe, paused, next, slides.length]);

  const handleInteraction = () => {
    setPaused(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (resumeRef.current) clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => setPaused(false), 10000);
  };

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (resumeRef.current) clearTimeout(resumeRef.current);
  }, []);

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? '5%' : '-5%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? '-4%' : '4%', opacity: 0 }),
  };

  return (
    <section className="anime-hero relative w-full overflow-hidden rounded-2xl" aria-label="Live trending anime">
      <ParticleField />

      <AnimatePresence mode="sync">
        <motion.div
          key={`hero-color-${anime.id}`}
          className="anime-hero__ambient-bg absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          style={{
            background: `radial-gradient(ellipse at 76% 48%, ${anime.glowColor} 0%, transparent 58%), linear-gradient(125deg, #0a001a 0%, #17052d 58%, #080616 100%)`,
          }}
        />
      </AnimatePresence>

      {anime.heroImage && (
        <AnimatePresence custom={direction} mode="sync">
          <motion.img
            key={`hero-art-${anime.id}`}
            custom={direction}
            variants={{
              enter: (dir: number) => ({ x: dir > 0 ? '4%' : '-4%', opacity: 0, scale: 1.035 }),
              center: { x: 0, opacity: 1, scale: 1 },
              exit: (dir: number) => ({ x: dir > 0 ? '-2%' : '2%', opacity: 0, scale: 1.015 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.75, ease: [0.22, 0.55, 0.35, 1] }}
            src={anime.heroImage}
            alt={`${anime.title} official anime artwork`}
            className="anime-hero__art absolute inset-y-0 right-0 h-full w-[70%] object-cover"
            loading={currentIndexSafe === 0 ? 'eager' : 'lazy'}
            onError={(event) => {
              // Remove a bad remote image gracefully instead of showing a broken-image square.
              event.currentTarget.style.display = 'none';
            }}
          />
        </AnimatePresence>
      )}

      <div className="anime-hero__blend absolute inset-0 pointer-events-none" />

      <div className="relative z-10 flex min-h-[580px] flex-col">
        <div className="flex flex-1 items-center px-7 py-10 md:px-14">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`hero-copy-${anime.id}`}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45 }}
              className="anime-hero__copy w-full max-w-[520px] flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border px-3 py-1 text-xs font-semibold"
                  style={{ color: anime.accentColor, borderColor: `${anime.accentColor}65`, background: `${anime.accentColor}18` }}>
                  {anime.studio || 'Trending Anime'}
                </span>
                <span className="text-xs text-white/45">{anime.year || '—'}</span>
                {anime.rating > 0 && <span className="flex items-center gap-1 text-xs text-yellow-400"><Star className="h-3 w-3 fill-yellow-400" />{anime.rating.toFixed(1)}</span>}
                {loading && <span className="text-xs text-white/40">Loading live trends…</span>}
                {error && !liveSlides.length && <span className="text-xs text-white/40">Live data unavailable · showing safe fallback</span>}
              </div>

              <h1 className="anime-hero__title font-black uppercase tracking-tight text-white">
                {anime.title}
              </h1>

              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-white/50">Genre:</span>
                {anime.genres.slice(0, 4).map((genre) => <span key={genre} className="text-sm text-fuchsia-300">{genre}</span>)}
              </div>

              <p className="max-w-md text-sm leading-relaxed text-white/65 line-clamp-4">{anime.synopsis}</p>

              <div className="mt-2 flex flex-wrap gap-3">
                <button onClick={() => navigate(`/watch-orders#${anime.watchOrderSlug || ''}`)}
                  className="btn-primary flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white">
                  <BookOpen className="h-4 w-4" /> Explore Watch Order
                </button>
                <button onClick={() => navigate(`/discover?search=${encodeURIComponent(anime.title)}`)}
                  className="btn-secondary flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white">
                  <Play className="h-4 w-4 fill-white" /> Discover Anime
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between px-7 py-4 md:px-14">
          <div className="flex items-center gap-2" aria-label="Choose trending anime">
            {slides.slice(0, 6).map((item, i) => (
              <button key={item.id} onClick={() => { handleInteraction(); goTo(i, i > currentIndexSafe ? 1 : -1); }}
                className="rounded-full transition-all duration-300"
                style={{ width: i === currentIndexSafe ? 30 : 8, height: 8, background: i === currentIndexSafe ? 'linear-gradient(90deg,#a855f7,#e879f9)' : 'rgba(255,255,255,.32)' }}
                aria-label={`Show ${item.title}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { handleInteraction(); prev(); }} className="rounded-full border border-white/20 bg-white/5 p-2 text-white/70 transition hover:border-purple-500/50 hover:bg-purple-500/20 hover:text-white" aria-label="Previous anime"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => { handleInteraction(); next(); }} className="rounded-full border border-white/20 bg-white/5 p-2 text-white/70 transition hover:border-purple-500/50 hover:bg-purple-500/20 hover:text-white" aria-label="Next anime"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
