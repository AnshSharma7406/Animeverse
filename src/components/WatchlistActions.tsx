import { useEffect, useState } from 'react';
import { BookmarkPlus, BookmarkCheck, Heart, CheckCircle2 } from 'lucide-react';
import { readWatchlist, saveAnime, toggleFavorite, updateAnime, watchlistEvent } from '../lib/watchlist';
type AnimeInput = {id:number; title:string; romaji?:string; cover?:string; banner?:string|null; synopsis?:string|null; genres?:string[]; year?:number|null; episodes?:number|null; score?:number|null; studio?:string};
export default function WatchlistActions({anime, compact=false}: {anime:AnimeInput; compact?:boolean}) {
  const [saved,setSaved]=useState(false); const [favorite,setFavorite]=useState(false); const [watched,setWatched]=useState(false);
  useEffect(()=>{const sync=()=>{const item=readWatchlist().find(x=>x.id===anime.id);setSaved(!!item);setFavorite(!!item?.favorite);setWatched(item?.status==='Completed');};sync();window.addEventListener(watchlistEvent,sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener(watchlistEvent,sync);window.removeEventListener('storage',sync);};},[anime.id]);
  const add=()=>{saveAnime(anime);setSaved(true);};
  const fav=()=>{if(!saved)saveAnime(anime);toggleFavorite(anime.id);setSaved(true);setFavorite(v=>!v);};
  return <div className="flex flex-wrap gap-2" onClick={e=>e.stopPropagation()}>
    <button type="button" onClick={add} aria-pressed={saved} className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition ${saved?'border-emerald-300/25 bg-emerald-500/10 text-emerald-100':'border-fuchsia-300/25 bg-fuchsia-500/10 text-fuchsia-100 hover:bg-fuchsia-500/20'}`}>
      {saved?<BookmarkCheck size={14}/>:<BookmarkPlus size={14}/>} {compact?(saved?'Saved':'Save'):(saved?'In Watchlist':'Add to Watchlist')}
    </button>
    <button type="button" onClick={fav} aria-pressed={favorite} title={favorite?'Remove from favorites':'Add to favorites'} className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition ${favorite?'border-pink-300/30 bg-pink-500/15 text-pink-100':'border-white/10 bg-white/[.04] text-white/65 hover:border-pink-300/25 hover:text-pink-100'}`}>
      <Heart size={14} fill={favorite?'currentColor':'none'}/>{compact?(favorite?'Loved':'Favorite'):(favorite?'Favorited':'Favorite')}
    </button>
    <button type="button" onClick={()=>{if(!saved)saveAnime(anime);const existing=readWatchlist().find(x=>x.id===anime.id);updateAnime(anime.id,{status:'Completed',progress:anime.episodes||existing?.episodes||existing?.progress||0});setSaved(true);setWatched(true);}} aria-pressed={watched} className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition ${watched?'border-emerald-300/25 bg-emerald-500/10 text-emerald-100':'border-white/10 bg-white/[.04] text-white/65 hover:border-emerald-300/25 hover:text-emerald-100'}`}><CheckCircle2 size={14}/>{compact?(watched?'Watched':'Mark watched'):(watched?'Completed':'Mark watched')}</button>
  </div>;
}
