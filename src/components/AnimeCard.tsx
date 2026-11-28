import React from 'react';
import { motion } from 'framer-motion';
import { Star, Play } from 'lucide-react';
import { type AnimeData } from '../data/featuredAnime';

interface AnimeCardProps {
  anime: AnimeData;
  variant?: 'default' | 'compact' | 'upcoming';
  delay?: number;
}

const AnimeCard: React.FC<AnimeCardProps> = ({ anime, variant = 'default', delay = 0 }) => {
  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay }}
        whileHover={{ y: -6, scale: 1.02 }}
        className="relative group cursor-pointer rounded-xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Cover image */}
        <div className="relative overflow-hidden" style={{ aspectRatio: '2/3' }}>
          {anime.coverImage ? (
            <img
              src={anime.coverImage}
              alt={`${anime.title} anime cover`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              onError={(event) => { event.currentTarget.style.display = 'none'; }}
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 p-3">
              <span className="text-center text-xs font-bold uppercase tracking-wider text-white/50">{anime.title}</span>
            </div>
          )}
          {/* Gradient overlay */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: `linear-gradient(to top, ${anime.accentColor}80, transparent)` }}
          />
          {/* Play button on hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="p-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
              <Play className="w-5 h-5 text-white fill-white" />
            </div>
          </div>
          {/* Rating badge */}
          {anime.rating > 0 && (
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-full text-yellow-400 text-xs font-semibold">
              <Star className="w-3 h-3 fill-yellow-400" />
              {anime.rating}
            </div>
          )}
          {/* Status badge */}
          <div
            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{
              background:
                anime.status === 'Ongoing'
                  ? 'rgba(34,197,94,0.2)'
                  : anime.status === 'Upcoming'
                  ? 'rgba(59,130,246,0.2)'
                  : 'rgba(107,114,128,0.2)',
              color:
                anime.status === 'Ongoing'
                  ? '#86efac'
                  : anime.status === 'Upcoming'
                  ? '#93c5fd'
                  : '#d1d5db',
              border: `1px solid ${
                anime.status === 'Ongoing'
                  ? 'rgba(34,197,94,0.4)'
                  : anime.status === 'Upcoming'
                  ? 'rgba(59,130,246,0.4)'
                  : 'rgba(107,114,128,0.4)'
              }`,
            }}
          >
            {anime.status}
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="text-white font-semibold text-sm truncate">{anime.title}</h3>
          <p className="text-white/40 text-xs mt-0.5 truncate">{anime.studio}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {anime.genres.slice(0, 2).map((g) => (
              <span
                key={g}
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  background: anime.accentColor + '20',
                  color: anime.accentColor,
                  border: `1px solid ${anime.accentColor}40`,
                }}
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  if (variant === 'upcoming') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay }}
        whileHover={{ x: 4 }}
        className="flex gap-4 p-4 rounded-xl cursor-pointer group transition-all duration-300"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <div className="relative w-[78px] h-[108px] md:w-[86px] md:h-[116px] flex-shrink-0 rounded-xl overflow-hidden ring-1 ring-white/10 shadow-lg">
          {anime.coverImage ? (
            <img src={anime.coverImage} alt={`${anime.title} anime cover`} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(event) => { event.currentTarget.style.display = 'none'; }} />
          ) : (
            <div className="h-full w-full flex items-center justify-center rounded-lg bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 p-2">
              <span className="text-center text-[10px] font-bold uppercase text-white/50">{anime.title}</span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-white font-semibold text-sm truncate">{anime.title}</h4>
          <p className="text-white/40 text-xs">{anime.studio} · {anime.year}</p>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {anime.genres.slice(0, 2).map((g) => (
              <span key={g} className="text-xs text-purple-300">
                {g}
              </span>
            ))}
          </div>
          <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
            Coming {anime.year}
          </span>
        </div>
      </motion.div>
    );
  }

  // Default variant — large card
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -8 }}
      className="relative group cursor-pointer rounded-2xl overflow-hidden flex-shrink-0"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        width: '220px',
      }}
    >
      <div className="relative overflow-hidden" style={{ aspectRatio: '2/3' }}>
        {anime.coverImage ? (
          <img
            src={anime.coverImage}
            alt={`${anime.title} anime cover`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(event) => { event.currentTarget.style.display = 'none'; }}
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 p-4">
            <span className="text-center text-sm font-bold uppercase tracking-wider text-white/50">{anime.title}</span>
          </div>
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)`,
          }}
        />
        {/* Rating */}
        {anime.rating > 0 && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full text-yellow-400 text-xs font-bold">
            <Star className="w-3 h-3 fill-yellow-400" />
            {anime.rating}
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div
            className="p-4 rounded-full backdrop-blur-sm border border-white/20"
            style={{ background: anime.accentColor + '40' }}
          >
            <Play className="w-6 h-6 text-white fill-white" />
          </div>
        </div>
      </div>
      <div className="p-4 absolute bottom-0 left-0 right-0">
        <h3 className="text-white font-bold text-base truncate">{anime.title}</h3>
        <p className="text-white/50 text-xs mt-0.5">{anime.year} · {anime.episodes ? `${anime.episodes} eps` : anime.status}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {anime.genres.slice(0, 2).map((g) => (
            <span
              key={g}
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: anime.accentColor + '25', color: anime.accentColor }}
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default AnimeCard;
