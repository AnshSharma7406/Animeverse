import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Search, SlidersHorizontal, ShoppingCart, Heart, ArrowUpRight,
  Sparkles, Star, X, Minus, Plus, Trash2, ExternalLink, PackageCheck,
  ShieldCheck, Truck, RotateCcw, ChevronDown, Check
} from 'lucide-react';

type Product = {
  id: string; name: string; anime: string; category: string; price: number;
  rating: number; badge?: string; image: string; animeId: number; description: string;
};
type CartLine = { product: Product; quantity: number };

const products: Product[] = [
  {id:'p1',animeId:52299,name:'Shadow Monarch Collectible',anime:'Solo Leveling',category:'Figures',price:2499,rating:4.9,badge:'Fan favourite',image:'',description:'A display-ready collectible inspired by the dark fantasy world of Solo Leveling.'},
  {id:'p2',animeId:38000,name:'Demon Slayer Art Poster',anime:'Demon Slayer',category:'Posters',price:499,rating:4.8,badge:'Bestseller',image:'',description:'Gallery-style wall art for your anime corner.'},
  {id:'p3',animeId:20,name:'Akatsuki Cloud Hoodie',anime:'Naruto',category:'Apparel',price:1799,rating:4.7,image:'',description:'A relaxed-fit streetwear hoodie with a subtle anime-inspired graphic.'},
  {id:'p4',animeId:21,name:'Straw Hat Crew Figure Set',anime:'One Piece',category:'Figures',price:3299,rating:4.9,badge:'Collector pick',image:'',description:'A shelf-ready crew-inspired figure collection.'},
  {id:'p5',animeId:40748,name:'Jujutsu Kaisen Canvas',anime:'Jujutsu Kaisen',category:'Posters',price:699,rating:4.6,image:'',description:'Premium canvas-inspired art for a clean, modern display.'},
  {id:'p6',animeId:5114,name:'Anime Essentials Tee',anime:'Fullmetal Alchemist',category:'Apparel',price:899,rating:4.5,image:'',description:'Everyday soft cotton tee with a minimal anime aesthetic.'},
  {id:'p7',animeId:16498,name:'Attack on Titan Wall Scroll',anime:'Attack on Titan',category:'Posters',price:599,rating:4.7,image:'',description:'A dramatic vertical art piece for your room or desk setup.'},
  {id:'p8',animeId:38000,name:'Nezuko Mini Figure',anime:'Demon Slayer',category:'Figures',price:1199,rating:4.8,image:'',description:'A compact character-inspired collectible for your display.'},
  {id:'p9',animeId:21,name:'Anime Desk Mat',anime:'One Piece',category:'Accessories',price:799,rating:4.6,badge:'Desk upgrade',image:'',description:'Wide desk mat to give your gaming or study setup a coordinated look.'},
  {id:'p10',animeId:1535,name:'Manga Reading Bundle',anime:'Death Note',category:'Manga',price:1499,rating:4.8,image:'',description:'A starter bundle idea for readers building their manga shelf.'},
  {id:'p11',animeId:40748,name:'Anime Enamel Pin Set',anime:'Jujutsu Kaisen',category:'Accessories',price:399,rating:4.5,image:'',description:'Small collectible pins for bags, jackets, and display boards.'},
  {id:'p12',animeId:52299,name:'Premium Figure Display Case',anime:'Solo Leveling',category:'Accessories',price:1099,rating:4.7,image:'',description:'A clean display solution to keep prized collectibles organised.'},
];
const categories = ['All items','Figures','Apparel','Posters','Manga','Accessories'];
const money = (n:number) => n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const marketLink = (p:Product) => `https://www.amazon.in/s?k=${encodeURIComponent(p.name+' '+p.anime+' merchandise')}`;

// Artwork comes from AniList (the app's existing anime data provider), rather
// than a separate Jikan request that was timing out in the user's browser.
// Every card has an immediate local SVG fallback, so the Store never depends
// on an external image/API being online to render its layout.
const posterCacheKey = 'animeverse-store-poster-cache-v2';
const posterFallback = (title:string) => {
  const safe = title.replace(/[<>&"]/g,'').slice(0,46);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#311052"/><stop offset=".55" stop-color="#160827"/><stop offset="1" stop-color="#090411"/></linearGradient><radialGradient id="r"><stop stop-color="#d946ef" stop-opacity=".55"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient></defs><rect width="600" height="850" fill="url(#g)"/><circle cx="420" cy="250" r="310" fill="url(#r)"/><path d="M-40 600 250 120 650 720M0 760 520 80" stroke="#c084fc" stroke-opacity=".22" stroke-width="22" fill="none"/><text x="42" y="75" fill="#e9d5ff" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="5">ANIMEVERSE • ART ARCHIVE</text><text x="42" y="650" fill="#fff" font-family="Arial,sans-serif" font-size="48" font-weight="900">${safe.replace(/&/g,'&amp;')}</text><text x="42" y="705" fill="#d8b4fe" font-family="Arial,sans-serif" font-size="18" letter-spacing="4">SERIES ARTWORK</text><rect x="42" y="755" width="516" height="2" fill="#d946ef" fill-opacity=".7"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const Store: React.FC = () => {
  const [posterMap,setPosterMap]=useState<Record<number,string>>({});
  useEffect(()=>{
    let cancelled=false;
    let cached:Record<number,string>={};
    try { cached=JSON.parse(localStorage.getItem(posterCacheKey)||'{}'); } catch {}
    setPosterMap(cached);

    // One compact AniList request for all Store series; no per-series Jikan
    // requests/rate-limit bursts. If AniList is offline, local poster tiles stay.
    const aliases=[...new Set(products.map(p=>p.animeId))];
    const fields=aliases.map((id,index)=>`poster${index}: Media(idMal:${id}, type:ANIME) { id coverImage { extraLarge large } }`).join('\n');
    const query=`query StorePosterArtwork { ${fields} }`;
    const controller=new AbortController();
    const timeout=window.setTimeout(()=>controller.abort(),10000);
    fetch('https://graphql.anilist.co',{
      method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({query}),
      signal:controller.signal,
    }).then(async response=>{
      if(!response.ok) throw new Error(`AniList artwork request failed (${response.status})`);
      return response.json();
    }).then(payload=>{
      if(cancelled) return;
      const data=payload?.data||{};
      const next:Record<number,string>={...cached};
      aliases.forEach((id,index)=>{
        const image=data[`poster${index}`]?.coverImage?.extraLarge||data[`poster${index}`]?.coverImage?.large;
        if(typeof image==='string' && image.startsWith('https://')) next[id]=image;
      });
      setPosterMap(next);
      try{localStorage.setItem(posterCacheKey,JSON.stringify(next));}catch{}
    }).catch(()=>{
      // Intentionally silent: the Store remains fully usable with local art.
    }).finally(()=>window.clearTimeout(timeout));
    return ()=>{cancelled=true;window.clearTimeout(timeout);controller.abort();};
  },[]);
  const posterFor=(p:Product)=>posterMap[p.animeId]||posterFallback(p.anime);
  const [category,setCategory]=useState('All items');
  const [search,setSearch]=useState('');
  const [sort,setSort]=useState('featured');
  const [cart,setCart]=useState<CartLine[]>([]);
  const [wishlist,setWishlist]=useState<string[]>([]);
  const [cartOpen,setCartOpen]=useState(false);
  const [notice,setNotice]=useState('');
  const [mobileFilters,setMobileFilters]=useState(false);

  const filtered=useMemo(()=>{
    const q=search.trim().toLowerCase();
    const list=products.filter(p=>(category==='All items'||p.category===category)&&(!q||`${p.name} ${p.anime} ${p.category}`.toLowerCase().includes(q)));
    if(sort==='price-low') list.sort((a,b)=>a.price-b.price);
    if(sort==='price-high') list.sort((a,b)=>b.price-a.price);
    if(sort==='rating') list.sort((a,b)=>b.rating-a.rating);
    return list;
  },[category,search,sort]);

  const add=(p:Product)=>{
    setCart(prev=>{const found=prev.find(x=>x.product.id===p.id);return found?prev.map(x=>x.product.id===p.id?{...x,quantity:x.quantity+1}:x):[...prev,{product:p,quantity:1}];});
    setNotice(`${p.name} added to your bag`);window.setTimeout(()=>setNotice(''),2400);
  };
  const quantity=(id:string,delta:number)=>setCart(prev=>prev.map(x=>x.product.id===id?{...x,quantity:x.quantity+delta}:x).filter(x=>x.quantity>0));
  const count=cart.reduce((s,x)=>s+x.quantity,0);
  const total=cart.reduce((s,x)=>s+x.product.price*x.quantity,0);
  const toggleWish=(id:string)=>setWishlist(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);

  return <main className="store-page relative z-10 px-4 pb-16 pt-7 md:px-8 lg:px-12">
    <section className="store-hero relative mb-8 overflow-hidden rounded-[30px] border border-violet-300/15 p-6 md:p-10 lg:p-12">
      <div className="store-hero-glow"/>
      <div className="relative z-10 grid gap-8 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.2em] text-fuchsia-200"><Sparkles className="h-3.5 w-3.5"/> AnimeVerse • Collector's corner</div>
          <h1 className="max-w-3xl text-4xl font-black leading-[.98] tracking-tight text-white md:text-6xl">Your fandom.<br/><span className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-cyan-200 bg-clip-text text-transparent">Your collection.</span></h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-white/60 md:text-base">Discover figure displays, manga shelf essentials, anime-inspired apparel, and artwork for your own little anime universe.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#store-catalog" className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white">Explore collection <ArrowUpRight className="h-4 w-4"/></a>
            <button onClick={()=>setCartOpen(true)} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"><ShoppingCart className="h-4 w-4"/> My bag <span className="rounded-full bg-fuchsia-500 px-2 py-0.5 text-xs">{count}</span></button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/55">
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300"/> Marketplace links</span>
            <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-violet-300"/> Compare sellers</span>
            <span className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-cyan-200"/> Check seller policies</span>
          </div>
        </div>
        <div className="store-feature-grid">
          <div className="store-feature-card store-feature-card--large"><img src={posterFor(products[3])} alt="One Piece anime poster artwork" onError={e=>{e.currentTarget.src=posterFallback(products[3].anime);}}/><span>ANIME KEY VISUALS</span></div>
          <div className="store-feature-card"><img src={posterFor(products[2])} alt="Naruto anime poster artwork" onError={e=>{e.currentTarget.src=posterFallback(products[2].anime);}}/><span>SERIES ARTWORK</span></div>
          <div className="store-feature-card"><img src={posterFor(products[1])} alt="Demon Slayer anime poster artwork" onError={e=>{e.currentTarget.src=posterFallback(products[1].anime);}}/><span>POSTER INSPIRATION</span></div>
          <div className="store-feature-stamp"><span>AV</span><small>FAN<br/>MADE<br/>FEELING</small></div>
        </div>
      </div>
    </section>

    <section className="store-trust-strip mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {[{icon:PackageCheck,title:'Curated finds',desc:'A neat starting point for your collection'},{icon:ShieldCheck,title:'Seller-first shopping',desc:'Check ratings and policies before buying'},{icon:ExternalLink,title:'Shop on marketplace',desc:'Product links open an external search'}].map(x=><div key={x.title} className="flex items-center gap-3 rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><x.icon className="h-5 w-5 text-fuchsia-300"/><div><p className="text-sm font-bold text-white/85">{x.title}</p><p className="mt-0.5 text-xs text-white/40">{x.desc}</p></div></div>)}
    </section>

    <section id="store-catalog" className="scroll-mt-8">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div><span className="text-xs font-bold uppercase tracking-[.2em] text-fuchsia-300">The anime shelf</span><h2 className="mt-1 text-2xl font-black text-white md:text-3xl">Find your next favourite</h2><p className="mt-1 text-sm text-white/45">Browse the collection, filter your vibe, and open a seller search.</p></div>
        <button onClick={()=>setCartOpen(true)} className="relative self-start rounded-xl border border-fuchsia-300/20 bg-fuchsia-400/10 p-3 text-white transition hover:bg-fuchsia-400/20 md:self-auto"><ShoppingBag className="h-5 w-5"/>{count>0&&<span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-fuchsia-500 px-1 text-[10px] font-bold">{count}</span>}</button>
      </div>
      <div className="store-toolbar mb-6">
        <label className="store-search"><Search className="h-4 w-4 text-white/40"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search figures, anime, manga..." aria-label="Search store products"/>{search&&<button onClick={()=>setSearch('')} aria-label="Clear search"><X className="h-4 w-4"/></button>}</label>
        <div className="flex flex-wrap items-center gap-2">
          <button className="store-filter-toggle md:hidden" onClick={()=>setMobileFilters(v=>!v)}><SlidersHorizontal className="h-4 w-4"/> Filters</button>
          <label className="store-sort"><span>Sort</span><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select><ChevronDown className="h-3.5 w-3.5"/></label>
        </div>
      </div>
      <div className={`store-categories ${mobileFilters?'is-open':''}`}>
        {categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'active':''}>{c}{c==='All items'&&<span>{products.length}</span>}</button>)}
      </div>
      <div className="mb-4 flex items-center justify-between text-xs text-white/40"><span>{filtered.length} curated picks</span>{(category!=='All items'||search)&&<button onClick={()=>{setCategory('All items');setSearch('');}} className="text-fuchsia-300 hover:text-white">Clear filters</button>}</div>
      {filtered.length===0?<div className="store-empty"><Search className="h-8 w-8 text-fuchsia-300"/><h3>No products found</h3><p>Try another anime title or category.</p><button onClick={()=>{setSearch('');setCategory('All items');}}>Reset search</button></div>:
      <div className="store-product-grid">
        {filtered.map((p,i)=><motion.article key={p.id} initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.25,delay:Math.min(i*.035,.2)}} className="store-product-card">
          <div className="store-product-image"><img src={posterFor(p)} alt={`${p.anime} official anime artwork`} loading="lazy" onError={e=>{e.currentTarget.src=posterFallback(p.anime);}}/><div className="store-product-image-shade"/>{p.badge&&<span className="store-product-badge">{p.badge}</span>}<button className={`store-wishlist ${wishlist.includes(p.id)?'is-liked':''}`} onClick={()=>toggleWish(p.id)} aria-label={wishlist.includes(p.id)?'Remove from wishlist':'Add to wishlist'}><Heart className="h-4 w-4" fill={wishlist.includes(p.id)?'currentColor':'none'}/></button><span className="store-product-category">{p.category}</span></div>
          <div className="store-product-info"><p className="store-product-anime">{p.anime}</p><h3>{p.name}</h3><p className="store-product-desc">{p.description}</p><div className="store-product-meta"><span><Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300"/> {p.rating.toFixed(1)} <small>demo rating</small></span><strong>{money(p.price)} <small>sample</small></strong></div><div className="store-product-actions"><button onClick={()=>add(p)} className="store-add-button"><Plus className="h-4 w-4"/> Add to bag</button><a href={marketLink(p)} target="_blank" rel="noreferrer" className="store-external-button" aria-label={`Search sellers for ${p.name}`}><ExternalLink className="h-4 w-4"/></a></div></div>
        </motion.article>)}
      </div>}
    </section>
    <p className="store-disclaimer mt-8">Artwork preview: anime poster/key-visual images are loaded from Jikan's MyAnimeList artwork metadata. They represent the series, not photos of the physical item. Product names, ratings, and INR amounts are sample UI content—not verified live listings. Use the marketplace search to check current availability, seller authenticity, final price, shipping, and return terms before purchasing. AnimeVerse does not process payments.</p>

    <AnimatePresence>{notice&&<motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}} className="store-toast"><Check className="h-4 w-4"/>{notice}</motion.div>}</AnimatePresence>
    <AnimatePresence>{cartOpen&&<><motion.button aria-label="Close bag" className="store-cart-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setCartOpen(false)}/><motion.aside className="store-cart-drawer" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:28,stiffness:260}}><div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-fuchsia-300">Your collection</p><h2 className="mt-1 text-2xl font-black">Shopping bag <span className="text-white/40">({count})</span></h2></div><button onClick={()=>setCartOpen(false)} className="rounded-xl border border-white/10 p-2 text-white/70 hover:bg-white/10" aria-label="Close bag"><X className="h-5 w-5"/></button></div>{cart.length===0?<div className="store-cart-empty"><ShoppingBag className="h-10 w-10 text-fuchsia-300"/><h3>Your bag is waiting</h3><p>Add a few fandom favourites to get started.</p><button onClick={()=>setCartOpen(false)}>Explore store</button></div>:<><div className="store-cart-items">{cart.map(line=><div key={line.product.id} className="store-cart-line"><img src={posterFor(line.product)} alt={`${line.product.anime} poster thumbnail`} onError={e=>{e.currentTarget.src=posterFallback(line.product.anime);}}/><div className="min-w-0 flex-1"><h3>{line.product.name}</h3><p>{money(line.product.price)} · sample price</p><div className="store-quantity"><button onClick={()=>quantity(line.product.id,-1)} aria-label="Decrease quantity"><Minus className="h-3 w-3"/></button><span>{line.quantity}</span><button onClick={()=>quantity(line.product.id,1)} aria-label="Increase quantity"><Plus className="h-3 w-3"/></button></div></div><button onClick={()=>quantity(line.product.id,-line.quantity)} className="text-white/35 hover:text-rose-300" aria-label="Remove item"><Trash2 className="h-4 w-4"/></button></div>)}</div><div className="store-cart-footer"><div className="flex justify-between text-sm text-white/60"><span>Estimated preview total</span><strong className="text-xl text-white">{money(total)}</strong></div><p>Not a checkout total. Prices and availability must be confirmed with the seller.</p><a href={marketLink(cart[0].product)} target="_blank" rel="noreferrer" className="store-add-button justify-center">Find items on marketplace <ArrowUpRight className="h-4 w-4"/></a><button onClick={()=>setCart([])} className="mt-3 w-full text-xs text-white/40 hover:text-white">Clear bag</button></div></>}</motion.aside></>}</AnimatePresence>
  </main>;
};
export default Store;
