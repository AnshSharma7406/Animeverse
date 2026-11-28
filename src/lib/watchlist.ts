export type WatchStatus = 'Plan to Watch' | 'Watching' | 'Completed' | 'On Hold' | 'Dropped';
export type WatchAnime = {
  id: number;
  title: string;
  romaji?: string;
  cover: string;
  banner?: string;
  synopsis?: string;
  genres: string[];
  year?: number;
  episodes?: number;
  score?: number;
  studio?: string;
  status: WatchStatus;
  favorite: boolean;
  progress: number;
  rating?: number;
  review?: string;
  addedAt: number;
  updatedAt: number;
};
const KEY = 'animeverse-watchlist-v1';
const EVENT = 'animeverse-watchlist-change';
const safeRead = (): WatchAnime[] => {
  try { const value = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(value) ? value : []; }
  catch { return []; }
};
const emit = () => window.dispatchEvent(new CustomEvent(EVENT));
export const readWatchlist = () => safeRead();
export const watchlistEvent = EVENT;
export function saveAnime(input: {id:number; title:string; romaji?:string; cover?:string; banner?:string|null; synopsis?:string|null; genres?:string[]; year?:number|null; episodes?:number|null; score?:number|null; studio?:string}) {
  const list = safeRead(); const now = Date.now(); const old = list.find(x => x.id === input.id);
  const item: WatchAnime = {
    id: input.id, title: input.title, romaji: input.romaji,
    cover: input.cover || old?.cover || '', banner: input.banner || old?.banner,
    synopsis: input.synopsis || old?.synopsis, genres: input.genres || old?.genres || [],
    year: input.year || old?.year, episodes: input.episodes || old?.episodes,
    score: input.score || old?.score, studio: input.studio || old?.studio,
    status: old?.status || 'Plan to Watch', favorite: old?.favorite || false,
    progress: old?.progress || 0, rating: old?.rating, review: old?.review,
    addedAt: old?.addedAt || now, updatedAt: now,
  };
  localStorage.setItem(KEY, JSON.stringify([item, ...list.filter(x => x.id !== input.id)])); emit(); return item;
}
export function updateAnime(id:number, patch:Partial<WatchAnime>) {
  const list = safeRead(); const next = list.map(x => x.id === id ? {...x, ...patch, updatedAt:Date.now()} : x);
  localStorage.setItem(KEY, JSON.stringify(next)); emit(); return next.find(x=>x.id===id);
}
export function removeAnime(id:number) { localStorage.setItem(KEY, JSON.stringify(safeRead().filter(x=>x.id!==id))); emit(); }
export function toggleFavorite(id:number) { const item=safeRead().find(x=>x.id===id); if(item) updateAnime(id,{favorite:!item.favorite}); }
export function statusLabel(status:WatchStatus) { return status; }
