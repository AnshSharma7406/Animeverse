import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, BookOpen, Bookmark, BookmarkCheck, CalendarDays, Clock3,
  Search, Sparkles, TrendingUp, X, Share2, ChevronRight, Tag,
} from 'lucide-react';
import { featuredAnime } from '../data/featuredAnime';

type Category = 'All' | 'News & Updates' | 'Reviews' | 'Watch Guides' | 'Lists' | 'Industry';
type Article = {
  id: string; title: string; excerpt: string; category: Exclude<Category, 'All'>;
  author: string; date: string; readTime: string; image: string; accent: string;
  tags: string[]; body: string[];
};

const articles: Article[] = [
  {
    id:'reading-anime-announcements', title:'How to Read an Anime Release Announcement',
    excerpt:'Decode premiere windows, cour announcements, production updates and the difference between a teaser and a confirmed date.',
    category:'News & Updates', author:'AnimeVerse Editorial', date:'Nov 26, 2026', readTime:'4 min read',
    image:featuredAnime.find(a=>/solo leveling/i.test(a.title))?.coverImage || '', accent:'#818cf8',
    tags:['Release News','Anime Calendar','Explained'],
    body:[
      'Anime announcements often arrive in stages. A project confirmation, teaser visual, staff reveal, premiere window and exact broadcast date are different kinds of updates.',
      'A season announcement does not always mean episodes are arriving immediately. Look for an official date, season or cour details, and the distributor’s regional schedule before planning a watch party.',
      'Release calendars can also change when production schedules shift. Treat a date as confirmed only when it comes from an official production, broadcaster or streaming announcement.',
      'AnimeVerse Release Calendar helps organize upcoming titles and gives fans one place to check the schedule they are following.'
    ]
  },
  {
    id:'watch-order-beginners', title:'The Beginner’s Guide to Anime Watch Orders',
    excerpt:'Release order, chronological order, movies, specials and recap episodes—here is how to choose the right path.',
    category:'Watch Guides', author:'AnimeVerse Editorial', date:'Nov 24, 2026', readTime:'6 min read',
    image:featuredAnime.find(a=>/demon slayer/i.test(a.title))?.coverImage || '',
    accent:'#a855f7', tags:['Watch Order','Beginner','Guide'],
    body:[
      'Starting a long-running anime can feel confusing when a franchise has multiple seasons, movies, OVAs and specials. The safest starting point is usually the original release order.',
      'Release order lets you experience reveals and character introductions as the creators presented them. Chronological order can be useful for a rewatch, but it may move important scenes out of their intended context.',
      'Before skipping anything, check whether an entry is a recap, a canon movie, a side story or an adaptation of manga chapters. A movie can be essential to the story even when it sits between two seasons.',
      'AnimeVerse Watch Orders is designed to put those entries in one clear sequence. Open a franchise there to see its recommended order and the role of each season or movie.'
    ]
  },
  {
    id:'animation-studios', title:'What Makes an Anime Studio’s Style Feel Unique?',
    excerpt:'From lighting and compositing to timing and action choreography, explore the craft behind a studio’s visual identity.',
    category:'Industry', author:'Mira S.', date:'Nov 21, 2026', readTime:'5 min read',
    image:featuredAnime.find(a=>/jujutsu/i.test(a.title))?.coverImage || '',
    accent:'#22d3ee', tags:['Animation','Studios','Behind the Scenes'],
    body:[
      'A studio’s identity is not just a logo at the end of an episode. It emerges from the artists, directors, compositors and production teams who shape a project.',
      'Some productions stand out through fluid action and dynamic camera movement. Others build atmosphere with careful color design, subtle acting and memorable background art.',
      'It is also important to remember that studios work with different teams and schedules. A studio name can be a useful starting point, but the director and staff credits often explain a specific show’s style more accurately.',
      'On AnimeVerse, open an anime detail to explore its production studio and discover other titles connected to that studio.'
    ]
  },
  {
    id:'filler-explained', title:'Anime Filler: What to Skip—and What Not to Miss',
    excerpt:'Not every anime-original episode is disposable. Learn the difference between filler, recap and meaningful side stories.',
    category:'Watch Guides', author:'Kaito R.', date:'Nov 18, 2026', readTime:'7 min read',
    image:featuredAnime.find(a=>/naruto/i.test(a.title))?.coverImage || '',
    accent:'#f59e0b', tags:['Filler Guide','Episodes','Tips'],
    body:[
      'Filler generally refers to material created for an anime rather than adapted directly from its source manga. It often gives the source material time to move ahead.',
      'A filler label does not automatically mean an episode is bad. Some anime-original stories add character moments, world-building or enjoyable adventures.',
      'Use a filler guide as a planning tool, not as a rule. If you are following the main plot closely, you can skip clearly marked recap or standalone filler arcs and return to the canon sequence.',
      'AnimeVerse aims to make episode status easier to understand by separating main story entries, optional episodes and movies in its watch-order experience.'
    ]
  },
  {
    id:'seasonal-picks', title:'How to Build Your Seasonal Anime Watchlist',
    excerpt:'A simple method to choose a few shows you will actually finish instead of adding every premiere.',
    category:'Lists', author:'AnimeVerse Editorial', date:'Nov 15, 2026', readTime:'4 min read',
    image:featuredAnime[0]?.coverImage || '', accent:'#ec4899',
    tags:['Seasonal Anime','Watchlist','Planning'],
    body:[
      'A good seasonal list balances curiosity with your available time. Start with two or three shows that genuinely match your interests.',
      'Use the release calendar to note premiere dates, then give each series one or two episodes before deciding whether it belongs in your weekly routine.',
      'Keep a separate “maybe later” list. This prevents your active watchlist from becoming a catalog of everything you might someday watch.',
      'AnimeVerse Watchlist lets you keep planned titles separate from shows you have started or completed.'
    ]
  },
  {
    id:'manga-adaptation', title:'Anime vs Manga: Where Should You Continue the Story?',
    excerpt:'A practical way to find the source material after a season finale without accidentally jumping into the wrong arc.',
    category:'Reviews', author:'Ren A.', date:'Nov 12, 2026', readTime:'5 min read',
    image:featuredAnime.find(a=>/attack on titan/i.test(a.title))?.coverImage || '', accent:'#34d399',
    tags:['Manga','Adaptation','Spoiler Safe'],
    body:[
      'The best manga starting point depends on how closely an adaptation follows its source. Some anime rearrange events, combine chapters or add original scenes.',
      'When possible, look for an official volume or chapter guide from the publisher. Community chapter lists can help, but verify the transition if the anime made substantial changes.',
      'If you want to avoid spoilers, search for the anime season and its corresponding manga chapter rather than the final chapter count or ending summary.',
      'AnimeVerse anime pages include source and creator information where available, helping fans explore the original work.'
    ]
  },
  {
    id:'anime-movie-guide', title:'Anime Movies: Canon, Recaps and Standalone Stories',
    excerpt:'A quick checklist to tell whether a film is part of the main storyline or an optional theatrical adventure.',
    category:'Watch Guides', author:'Yuna T.', date:'Nov 09, 2026', readTime:'6 min read',
    image:featuredAnime.find(a=>/one piece/i.test(a.title))?.coverImage || '', accent:'#60a5fa',
    tags:['Anime Movies','Canon','Watch Order'],
    body:[
      'Anime films can serve several purposes: continue the main story, adapt a side story, recap a season or tell a completely standalone adventure.',
      'Check the official synopsis and release placement before watching. A film marketed as a sequel may contain story information that assumes you have finished a particular season.',
      'If a movie is not canon, it can still be a fun addition. Treat watch order as a spoiler-aware recommendation rather than a judgment of quality.',
      'The AnimeVerse watch-order page is the best place to organize films alongside their related seasons.'
    ]
  },
];

const categories: Category[] = ['All','News & Updates','Reviews','Watch Guides','Lists','Industry'];


const Blog: React.FC = () => {
  const [category, setCategory] = useState<Category>('All');
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<Article | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [animeCovers, setAnimeCovers] = useState<Record<string, string>>({});

  // Fetch real anime cover art from AniList for editorial cards; gracefully fall back to gradients.
  useEffect(() => {
    let cancelled = false;
    const topics: Record<string, string> = {
      'watch-order-beginners': 'Demon Slayer',
      'animation-studios': 'Jujutsu Kaisen',
      'filler-explained': 'Naruto',
      'seasonal-picks': 'Solo Leveling',
      'manga-adaptation': 'Attack on Titan',
      'anime-movie-guide': 'One Piece',
      'reading-anime-announcements': 'Frieren Beyond Journey\'s End',
    };
    const query = `query ($search:String) { Media(search:$search,type:ANIME,isAdult:false) { coverImage { extraLarge large } } }`;
    Promise.all(Object.entries(topics).map(async ([articleId, title]) => {
      try {
        const response = await fetch('https://graphql.anilist.co', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ query, variables: { search: title } }),
        });
        if (!response.ok) return null;
        const result = await response.json();
        const cover = result.data?.Media?.coverImage?.extraLarge || result.data?.Media?.coverImage?.large;
        return cover ? [articleId, cover] as const : null;
      } catch { return null; }
    })).then(results => {
      if (cancelled) return;
      const entries = results.filter((item): item is readonly [string, string] => Boolean(item));
      setAnimeCovers(Object.fromEntries(entries));
    });
    return () => { cancelled = true; };
  }, []);

  const imageFor = (article: Article) => animeCovers[article.id] || article.image;

  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem('animeverse-blog-saved') || '[]')); } catch { setSaved([]); }
  }, []);

  const toggleSaved = (id: string) => {
    setSaved(previous => {
      const next = previous.includes(id) ? previous.filter(x=>x!==id) : [...previous,id];
      try { localStorage.setItem('animeverse-blog-saved', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const filtered = useMemo(() => articles.filter(article =>
    (!showSaved || saved.includes(article.id)) &&
    (category === 'All' || article.category === category) &&
    `${article.title} ${article.excerpt} ${article.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase().trim())
  ), [category, search, showSaved, saved]);

  const featured = articles[0];
  const cards = filtered.filter(a=>a.id!==featured.id);
  const openArticle = (article: Article) => {
    setActive(article);
    window.history.replaceState(null, '', `${window.location.pathname}#article-${article.id}`);
  };

  return (
    <main className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 lg:px-10">
      <section className="mb-10 overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-br from-[#17072b] via-[#20083b] to-[#0c1025] p-6 sm:p-10 lg:p-14">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-500/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.18em] text-fuchsia-200"><Sparkles size={14}/> AnimeVerse Journal</div>
            <h1 className="max-w-2xl text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">Stories behind<br/><span className="bg-gradient-to-r from-fuchsia-300 via-purple-300 to-cyan-200 bg-clip-text text-transparent">your next anime.</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/60 sm:text-base">Watch guides, thoughtful reviews, anime culture and studio insights—made for fans who want to explore beyond the episode.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#blog-feed" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-fuchsia-900/30 transition hover:-translate-y-0.5">Explore articles <ArrowRight size={16}/></a>
              <button onClick={()=>setShowSaved(v=>!v)} className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition ${showSaved?'border-fuchsia-300/40 bg-fuchsia-500/15 text-fuchsia-100':'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'}`}><Bookmark size={16}/>{showSaved?'Showing saved':'Saved reads'} <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{saved.length}</span></button>
            </div>
          </div>
          <button onClick={()=>openArticle(featured)} className="group relative min-h-[270px] overflow-hidden rounded-2xl border border-white/10 text-left sm:min-h-[350px]">
            {imageFor(featured) ? <img src={imageFor(featured)} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"/> : <div className="absolute inset-0 bg-gradient-to-br from-purple-700 to-cyan-900"/>}
            <div className="absolute inset-0 bg-gradient-to-t from-[#090411] via-[#090411]/45 to-transparent"/>
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
              <span className="mb-3 inline-flex rounded-full bg-fuchsia-500/90 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">Editor's pick</span>
              <h2 className="max-w-xl text-2xl font-black leading-tight text-white sm:text-3xl">{featured.title}</h2>
              <p className="mt-2 line-clamp-2 max-w-lg text-sm leading-6 text-white/70">{featured.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-fuchsia-200">Read story <ArrowRight size={15}/></span>
            </div>
          </button>
        </div>
      </section>

      <section id="blog-feed">
        <div className="mb-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-fuchsia-300">The journal</p><h2 className="text-3xl font-black text-white sm:text-4xl">Latest articles</h2><p className="mt-2 text-sm text-white/50">Browse the AnimeVerse editorial collection.</p></div>
          <div className="relative w-full md:max-w-sm"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search articles, topics..." className="w-full rounded-full border border-white/10 bg-white/[.04] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-fuchsia-400/50 focus:bg-white/[.07]"/></div>
        </div>
        <div className="mb-7 flex gap-2 overflow-x-auto pb-2" style={{scrollbarWidth:'none'}}>
          {categories.map(item=><button key={item} onClick={()=>setCategory(item)} className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition ${category===item?'border-fuchsia-300/30 bg-fuchsia-500/20 text-fuchsia-100':'border-white/10 bg-white/[.03] text-white/55 hover:border-white/20 hover:text-white/80'}`}>{item}</button>)}
        </div>
        {filtered.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((article,index)=><motion.article key={article.id} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:index*.04}} className="group overflow-hidden rounded-2xl border border-white/[.09] bg-white/[.035] transition duration-300 hover:-translate-y-1 hover:border-fuchsia-300/25 hover:bg-white/[.06]">
            <button onClick={()=>openArticle(article)} className="relative block aspect-[16/9] w-full overflow-hidden text-left">
              {imageFor(article)?<img src={imageFor(article)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>:<div className="h-full w-full bg-gradient-to-br from-purple-800 to-indigo-950"/>}
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent"/>
              <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-fuchsia-100 backdrop-blur">{article.category}</span>
            </button>
            <div className="p-5">
              <div className="mb-3 flex items-center gap-2 text-[11px] text-white/40"><CalendarDays size={12}/>{article.date}<span>·</span><Clock3 size={12}/>{article.readTime}</div>
              <button onClick={()=>openArticle(article)} className="text-left"><h3 className="line-clamp-2 text-xl font-extrabold leading-snug text-white transition group-hover:text-fuchsia-200">{article.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-6 text-white/55">{article.excerpt}</p></button>
              <div className="mt-5 flex items-center justify-between border-t border-white/[.07] pt-4"><span className="text-xs font-medium text-white/45">By {article.author}</span><button aria-label={saved.includes(article.id)?'Remove bookmark':'Save article'} onClick={()=>toggleSaved(article.id)} className="rounded-full p-2 text-white/45 transition hover:bg-fuchsia-500/15 hover:text-fuchsia-200">{saved.includes(article.id)?<BookmarkCheck size={17}/>:<Bookmark size={17}/>}</button></div>
            </div>
          </motion.article>)}
        </div> : <div className="rounded-2xl border border-white/10 bg-white/[.03] px-6 py-16 text-center"><BookOpen className="mx-auto mb-4 text-fuchsia-300" size={32}/><h3 className="text-xl font-bold text-white">No articles found</h3><p className="mt-2 text-sm text-white/50">Try another keyword or category{showSaved?', or save an article first.':'.'}</p><button onClick={()=>{setSearch('');setCategory('All');setShowSaved(false);}} className="mt-5 rounded-full border border-white/15 px-4 py-2 text-sm text-white/70 hover:bg-white/5">Clear filters</button></div>}
      </section>

      <section className="mt-14 rounded-2xl border border-fuchsia-300/15 bg-gradient-to-r from-purple-900/30 to-fuchsia-900/20 p-6 sm:flex sm:items-center sm:justify-between sm:p-8">
        <div><div className="flex items-center gap-2 text-fuchsia-200"><TrendingUp size={17}/><span className="text-xs font-bold uppercase tracking-[.16em]">Keep exploring</span></div><h3 className="mt-2 text-xl font-black text-white">Find your next favorite anime</h3><p className="mt-1 text-sm text-white/55">Discover trending series and build your personal watchlist.</p></div>
        <a href="/discover" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-purple-950 transition hover:bg-fuchsia-100 sm:mt-0">Go to Discover <ChevronRight size={16}/></a>
      </section>

      <AnimatePresence>
        {active && <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 p-3 pt-8 backdrop-blur-md sm:p-8" onClick={()=>setActive(null)}>
          <motion.article initial={{opacity:0,y:24,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12}} onClick={e=>e.stopPropagation()} className="relative my-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-[#10071d] shadow-2xl">
            <button onClick={()=>setActive(null)} aria-label="Close article" className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/50 p-2 text-white hover:bg-black/80"><X size={18}/></button>
            <div className="relative h-52 sm:h-72">{imageFor(active)?<img src={imageFor(active)} alt="" className="h-full w-full object-cover"/>:<div className="h-full bg-gradient-to-br from-purple-800 to-indigo-950"/>}<div className="absolute inset-0 bg-gradient-to-t from-[#10071d] via-black/20 to-transparent"/></div>
            <div className="px-5 pb-8 sm:px-10">
              <span className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-xs font-bold text-fuchsia-200">{active.category}</span>
              <h2 className="mt-4 text-3xl font-black leading-tight text-white sm:text-4xl">{active.title}</h2>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-white/45"><span>{active.author}</span><span>·</span><span>{active.date}</span><span>·</span><span>{active.readTime}</span></div>
              <p className="mt-5 text-lg leading-8 text-white/65">{active.excerpt}</p>
              <div className="mt-6 space-y-5 text-[15px] leading-8 text-white/75">{active.body.map((paragraph,i)=><p key={i}>{paragraph}</p>)}</div>
              <div className="mt-8 flex flex-wrap gap-2">{active.tags.map(tag=><span key={tag} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/55"><Tag size={11}/>{tag}</span>)}</div>
              <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6"><button onClick={()=>toggleSaved(active.id)} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-white/75 hover:bg-white/5">{saved.includes(active.id)?<BookmarkCheck size={16}/>:<Bookmark size={16}/>} {saved.includes(active.id)?'Saved':'Save article'}</button><button onClick={()=>{if(navigator.share) void navigator.share({title:active.title,text:active.excerpt,url:window.location.href});else void navigator.clipboard?.writeText(window.location.href);}} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-white/75 hover:bg-white/5"><Share2 size={16}/> Share</button></div>
            </div>
          </motion.article>
        </motion.div>}
      </AnimatePresence>
    </main>
  );
};
export default Blog;
