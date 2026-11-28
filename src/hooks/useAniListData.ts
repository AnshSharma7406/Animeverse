import { useState, useEffect } from 'react';

// ─── AniList GraphQL response types ──────────────────────────────────────────
export interface AniListAnime {
  id: number;
  title: { english: string | null; romaji: string };
  description: string | null;
  bannerImage: string | null;
  coverImage: { extraLarge: string; large: string };
  startDate: { year: number | null };
  episodes: number | null;
  averageScore: number | null;
  genres: string[];
  studios: { nodes: Array<{ name: string }> };
  status: 'RELEASING' | 'FINISHED' | 'NOT_YET_RELEASED' | 'CANCELLED' | 'HIATUS';
  popularity: number;
  season?: string | null;
  seasonYear?: number | null;
}

interface AniListPage {
  media: AniListAnime[];
}

interface AniListResponse {
  data: { Page: AniListPage };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
export function getTitle(anime: AniListAnime): string {
  return anime.title.english || anime.title.romaji;
}

export function getStudio(anime: AniListAnime): string {
  return anime.studios?.nodes?.[0]?.name ?? 'Unknown Studio';
}

export function getRating(anime: AniListAnime): number {
  if (!anime.averageScore) return 0;
  return Math.round((anime.averageScore / 10) * 10) / 10; // e.g. 86 → 8.6
}

export function getStatus(anime: AniListAnime): 'Ongoing' | 'Completed' | 'Upcoming' {
  switch (anime.status) {
    case 'RELEASING': return 'Ongoing';
    case 'FINISHED': return 'Completed';
    case 'NOT_YET_RELEASED': return 'Upcoming';
    default: return 'Ongoing';
  }
}

/** Strip HTML tags from AniList descriptions */
export function cleanDescription(desc: string | null): string {
  if (!desc) return 'No description available.';
  return desc.replace(/<[^>]*>/g, '').replace(/\n+/g, ' ').trim().slice(0, 300) + (desc.length > 300 ? '...' : '');
}

/** Map genre or accent colour */
const GENRE_COLORS: Record<string, { accent: string; glow: string }> = {
  Action: { accent: '#ef4444', glow: 'rgba(239,68,68,0.4)' },
  Adventure: { accent: '#f59e0b', glow: 'rgba(245,158,11,0.35)' },
  Fantasy: { accent: '#8b5cf6', glow: 'rgba(139,92,246,0.4)' },
  'Dark Fantasy': { accent: '#7c3aed', glow: 'rgba(124,58,237,0.45)' },
  Supernatural: { accent: '#a855f7', glow: 'rgba(168,85,247,0.4)' },
  Horror: { accent: '#dc2626', glow: 'rgba(220,38,38,0.4)' },
  Mystery: { accent: '#6366f1', glow: 'rgba(99,102,241,0.4)' },
  Sci_Fi: { accent: '#06b6d4', glow: 'rgba(6,182,212,0.4)' },
  'Sci-Fi': { accent: '#06b6d4', glow: 'rgba(6,182,212,0.4)' },
  Comedy: { accent: '#f97316', glow: 'rgba(249,115,22,0.35)' },
  Romance: { accent: '#ec4899', glow: 'rgba(236,72,153,0.4)' },
  Drama: { accent: '#10b981', glow: 'rgba(16,185,129,0.35)' },
  Sports: { accent: '#3b82f6', glow: 'rgba(59,130,246,0.4)' },
  Slice_of_Life: { accent: '#14b8a6', glow: 'rgba(20,184,166,0.35)' },
  'Slice of Life': { accent: '#14b8a6', glow: 'rgba(20,184,166,0.35)' },
  Mecha: { accent: '#64748b', glow: 'rgba(100,116,139,0.4)' },
  Psychological: { accent: '#c026d3', glow: 'rgba(192,38,211,0.4)' },
};

export function getAccentColor(genres: string[]): { accent: string; glow: string } {
  for (const g of genres) {
    if (GENRE_COLORS[g]) return GENRE_COLORS[g];
  }
  return { accent: '#a855f7', glow: 'rgba(168,85,247,0.4)' };
}

// ─── Cache ────────────────────────────────────────────────────────────────────
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes
const cache: Record<string, { data: AniListAnime[]; ts: number }> = {};

async function fetchAniList(query: string, variables: Record<string, unknown>): Promise<AniListAnime[]> {
  const key = JSON.stringify({ query, variables });
  const now = Date.now();
  if (cache[key] && now - cache[key].ts < CACHE_TTL) {
    return cache[key].data;
  }

  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) throw new Error(`AniList API error: ${res.status}`);
  const json: AniListResponse = await res.json();
  const media = json.data?.Page?.media ?? [];
  cache[key] = { data: media, ts: now };
  return media;
}

// ─── GraphQL Queries ──────────────────────────────────────────────────────────
const MEDIA_FIELDS = `
  id
  title { english romaji }
  description(asHtml: false)
  bannerImage
  coverImage { extraLarge large }
  startDate { year }
  episodes
  averageScore
  genres
  studios(isMain: true) { nodes { name } }
  status
  popularity
`;

const TRENDING_QUERY = `
  query TrendingAnime($perPage: Int) {
    Page(page: 1, perPage: $perPage) {
      media(sort: TRENDING_DESC, type: ANIME, isAdult: false, status_in: [RELEASING, FINISHED]) {
        ${MEDIA_FIELDS}
      }
    }
  }
`;

const SEASONAL_QUERY = `
  query SeasonalAnime($season: MediaSeason, $seasonYear: Int, $perPage: Int) {
    Page(page: 1, perPage: $perPage) {
      media(season: $season, seasonYear: $seasonYear, type: ANIME, isAdult: false, sort: POPULARITY_DESC) {
        ${MEDIA_FIELDS}
        season
        seasonYear
      }
    }
  }
`;

// ─── Season helpers ───────────────────────────────────────────────────────────
function getCurrentSeason(): { season: string; year: number } {
  const month = new Date().getMonth() + 1; // 1-12
  const year = new Date().getFullYear();
  let season: string;
  if (month >= 1 && month <= 3) season = 'WINTER';
  else if (month >= 4 && month <= 6) season = 'SPRING';
  else if (month >= 7 && month <= 9) season = 'SUMMER';
  else season = 'FALL';
  return { season, year };
}

// ─── Hooks ────────────────────────────────────────────────────────────────────
export function useTrendingAnime(count = 6) {
  const [data, setData] = useState<AniListAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchAniList(TRENDING_QUERY, { perPage: count })
      .then((media) => { if (!cancelled) { setData(media); setLoading(false); } })
      .catch((e) => { if (!cancelled) { setError(String(e)); setLoading(false); } });
    return () => { cancelled = true; };
  }, [count]);

  return { data, loading, error };
}

export function useSeasonalAnime(count = 8) {
  const [data, setData] = useState<AniListAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seasonInfo, setSeasonInfo] = useState<{ season: string; year: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const { season, year } = getCurrentSeason();
    setSeasonInfo({ season, year });
    setLoading(true);
    fetchAniList(SEASONAL_QUERY, { season, seasonYear: year, perPage: count })
      .then((media) => { if (!cancelled) { setData(media); setLoading(false); } })
      .catch((e) => { if (!cancelled) { setError(String(e)); setLoading(false); } });
    return () => { cancelled = true; };
  }, [count]);

  return { data, loading, error, seasonInfo };
}
