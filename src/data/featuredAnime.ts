export interface AnimeData {
  id: number;
  title: string;
  subtitle?: string;
  studio: string;
  genres: string[];
  synopsis: string;
  rating: number;
  year: number;
  episodes?: number;
  status: 'Ongoing' | 'Completed' | 'Upcoming';
  coverImage: string;
  heroImage: string;
  accentColor: string;
  glowColor: string;
  trailerUrl?: string;
  watchOrderSlug?: string;
}

export interface StudioData {
  id: number;
  name: string;
  logo: string;
  knownFor: string[];
  animeCount: number;
}

export interface WatchOrderData {
  id: number;
  franchise: string;
  entries: number;
  image: string;
  description: string;
}

export const featuredAnime: AnimeData[] = [
  {
    id: 1,
    title: 'Demon Slayer',
    subtitle: 'Kimetsu no Yaiba',
    studio: 'Ufotable',
    genres: ['Adventure', 'Dark Fantasy', 'Martial Arts'],
    synopsis:
      'Tanjiro Kamado begins a perilous journey to protect humanity and find a cure for his sister Nezuko after a devastating demon attack destroys his family. Joining the Demon Slayer Corps, he trains relentlessly to master his breathing techniques and face the most fearsome demons.',
    rating: 9.1,
    year: 2019,
    episodes: 44,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#e63946',
    glowColor: 'rgba(230,57,70,0.4)',
    watchOrderSlug: 'demon-slayer',
  },
  {
    id: 2,
    title: 'Jujutsu Kaisen',
    subtitle: 'The Sorcerers\' Battle',
    studio: 'MAPPA',
    genres: ['Supernatural', 'Dark Fantasy', 'Action'],
    synopsis:
      'Yuji Itadori swallows a cursed finger of the legendary demon Ryomen Sukuna to save his friends, becoming the host to the most powerful curse. He joins Jujutsu High to master his power before he is exorcised.',
    rating: 8.9,
    year: 2020,
    episodes: 47,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#7c3aed',
    glowColor: 'rgba(124,58,237,0.4)',
    watchOrderSlug: 'jujutsu-kaisen',
  },
  {
    id: 3,
    title: 'Solo Leveling',
    subtitle: 'Ore dake Level Up na Ken',
    studio: 'A-1 Pictures',
    genres: ['Action', 'Fantasy', 'Adventure'],
    synopsis:
      'Sung Jinwoo, the weakest hunter in existence, discovers a mysterious system that grants him the power to level up endlessly. Rising from the bottom, he transforms into the most powerful hunter in the world.',
    rating: 8.5,
    year: 2024,
    episodes: 24,
    status: 'Completed',
    coverImage: '',
    heroImage: '',
    accentColor: '#3b82f6',
    glowColor: 'rgba(59,130,246,0.4)',
    watchOrderSlug: 'solo-leveling',
  },
  {
    id: 4,
    title: 'One Piece',
    subtitle: 'The Pirate King\'s Journey',
    studio: 'Toei Animation',
    genres: ['Adventure', 'Fantasy', 'Comedy'],
    synopsis:
      'Monkey D. Luffy sets sail to become the Pirate King and find the legendary treasure One Piece. With his crew, he faces the dangers of the Grand Line and battles powerful enemies across the seas.',
    rating: 9.0,
    year: 1999,
    episodes: 1100,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#f59e0b',
    glowColor: 'rgba(245,158,11,0.4)',
    watchOrderSlug: 'one-piece',
  },
  {
    id: 5,
    title: 'Frieren',
    subtitle: 'Beyond Journey\'s End',
    studio: 'Madhouse',
    genres: ['Fantasy', 'Slice of Life', 'Drama'],
    synopsis:
      'An elven mage named Frieren journeys across the continent to reach the Aureole after the defeat of the Demon King. Reflecting on her long life and short-lived relationships, she learns what it truly means to connect.',
    rating: 9.3,
    year: 2023,
    episodes: 28,
    status: 'Completed',
    coverImage: '',
    heroImage: '',
    accentColor: '#10b981',
    glowColor: 'rgba(16,185,129,0.4)',
    watchOrderSlug: 'frieren',
  },
  {
    id: 6,
    title: 'Chainsaw Man',
    subtitle: 'The Devil Hunter',
    studio: 'MAPPA',
    genres: ['Action', 'Dark Fantasy', 'Horror'],
    synopsis:
      'Denji merges with his chainsaw devil Pochita to become Chainsaw Man and join the Public Safety Devil Hunters. In a world where devils embody human fears, he battles through chaos seeking simple dreams.',
    rating: 8.7,
    year: 2022,
    episodes: 12,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#ef4444',
    glowColor: 'rgba(239,68,68,0.4)',
    watchOrderSlug: 'chainsaw-man',
  },
];

export const trendingAnime: AnimeData[] = [
  {
    id: 7,
    title: 'Attack on Titan',
    studio: 'MAPPA / WIT Studio',
    genres: ['Action', 'Dark Fantasy'],
    synopsis: 'Humanity fights for survival against giant humanoid Titans.',
    rating: 9.1,
    year: 2013,
    status: 'Completed',
    coverImage: '',
    heroImage: '',
    accentColor: '#6b7280',
    glowColor: 'rgba(107,114,128,0.4)',
  },
  {
    id: 8,
    title: 'Vinland Saga',
    studio: 'WIT Studio',
    genres: ['Action', 'Historical', 'Drama'],
    synopsis: 'A young Viking warrior seeks revenge for his father\'s death.',
    rating: 8.8,
    year: 2019,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#d97706',
    glowColor: 'rgba(217,119,6,0.4)',
  },
  {
    id: 9,
    title: 'Spy x Family',
    studio: 'WIT Studio / CloverWorks',
    genres: ['Comedy', 'Action', 'Slice of Life'],
    synopsis: 'A spy, an assassin, and a telepath pose as a family.',
    rating: 8.4,
    year: 2022,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#f59e0b',
    glowColor: 'rgba(245,158,11,0.4)',
  },
  {
    id: 10,
    title: 'Blue Lock',
    studio: '8bit',
    genres: ['Sports', 'Drama'],
    synopsis: '300 strikers compete to become Japan\'s next football ace.',
    rating: 8.3,
    year: 2022,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#3b82f6',
    glowColor: 'rgba(59,130,246,0.4)',
  },
];

export const latestReleases: AnimeData[] = [
  {
    id: 11,
    title: 'Dandadan',
    studio: 'Science SARU',
    genres: ['Sci-Fi', 'Comedy', 'Romance'],
    synopsis: 'Aliens and ghosts collide in a wild supernatural romance.',
    rating: 8.6,
    year: 2024,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#a855f7',
    glowColor: 'rgba(168,85,247,0.4)',
  },
  {
    id: 12,
    title: 'Shangri-La Frontier',
    studio: 'C2C',
    genres: ['Isekai', 'Adventure', 'Gaming'],
    synopsis: 'A gamer enters the ultimate VR world to conquer its hardest challenges.',
    rating: 8.0,
    year: 2023,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#06b6d4',
    glowColor: 'rgba(6,182,212,0.4)',
  },
  {
    id: 13,
    title: 'Delicious in Dungeon',
    studio: 'TRIGGER',
    genres: ['Adventure', 'Fantasy', 'Comedy'],
    synopsis: 'An adventurer cooks dungeon monsters to survive.',
    rating: 8.7,
    year: 2024,
    status: 'Completed',
    coverImage: '',
    heroImage: '',
    accentColor: '#f97316',
    glowColor: 'rgba(249,115,22,0.4)',
  },
  {
    id: 14,
    title: 'Kaiju No. 8',
    studio: 'Production I.G',
    genres: ['Action', 'Sci-Fi'],
    synopsis: 'A man transforms into a kaiju and fights to protect humanity.',
    rating: 8.1,
    year: 2024,
    status: 'Ongoing',
    coverImage: '',
    heroImage: '',
    accentColor: '#6366f1',
    glowColor: 'rgba(99,102,241,0.4)',
  },
];

export const upcomingAnime: AnimeData[] = [
  {
    id: 15,
    title: 'Jujutsu Kaisen S3',
    studio: 'MAPPA',
    genres: ['Supernatural', 'Action'],
    synopsis: 'The Culling Game arc begins — chaos and battle at every turn.',
    rating: 0,
    year: 2025,
    status: 'Upcoming',
    coverImage: '',
    heroImage: '',
    accentColor: '#7c3aed',
    glowColor: 'rgba(124,58,237,0.4)',
  },
  {
    id: 16,
    title: 'Demon Slayer S5',
    studio: 'Ufotable',
    genres: ['Adventure', 'Action'],
    synopsis: 'The final arc of Tanjiro\'s journey reaches its climax.',
    rating: 0,
    year: 2025,
    status: 'Upcoming',
    coverImage: '',
    heroImage: '',
    accentColor: '#e63946',
    glowColor: 'rgba(230,57,70,0.4)',
  },
  {
    id: 17,
    title: 'One Piece: Egghead Arc',
    studio: 'Toei Animation',
    genres: ['Adventure', 'Fantasy'],
    synopsis: 'The Straw Hats land on a futuristic island with shocking revelations.',
    rating: 0,
    year: 2025,
    status: 'Upcoming',
    coverImage: '',
    heroImage: '',
    accentColor: '#f59e0b',
    glowColor: 'rgba(245,158,11,0.4)',
  },
  {
    id: 18,
    title: 'Solo Leveling S2',
    studio: 'A-1 Pictures',
    genres: ['Action', 'Fantasy'],
    synopsis: 'Jinwoo faces threats beyond the borders of Korea.',
    rating: 0,
    year: 2025,
    status: 'Upcoming',
    coverImage: '',
    heroImage: '',
    accentColor: '#3b82f6',
    glowColor: 'rgba(59,130,246,0.4)',
  },
];

export const watchOrders: WatchOrderData[] = [
  {
    id: 1,
    franchise: 'Demon Slayer',
    entries: 5,
    image: '',
    description: 'Seasons, movies, and OVAs in the perfect order',
  },
  {
    id: 2,
    franchise: 'Fate Series',
    entries: 12,
    image: '',
    description: 'Navigate the complex Fate universe with our guide',
  },
  {
    id: 3,
    franchise: 'Monogatari Series',
    entries: 15,
    image: '',
    description: 'Publication or airing order — your choice explained',
  },
  {
    id: 4,
    franchise: 'Gundam',
    entries: 20,
    image: '',
    description: 'Universal Century and beyond — complete franchise guide',
  },
];

export const studios: StudioData[] = [
  {
    id: 1,
    name: 'Ufotable',
    logo: '',
    knownFor: ['Demon Slayer', 'Fate/Zero', 'Fate/Stay Night: UBW'],
    animeCount: 32,
  },
  {
    id: 2,
    name: 'MAPPA',
    logo: '',
    knownFor: ['Jujutsu Kaisen', 'Attack on Titan Final', 'Chainsaw Man'],
    animeCount: 28,
  },
  {
    id: 3,
    name: 'Madhouse',
    logo: '',
    knownFor: ['Frieren', 'Death Note', 'Hunter x Hunter'],
    animeCount: 45,
  },
  {
    id: 4,
    name: 'Toei Animation',
    logo: '',
    knownFor: ['One Piece', 'Dragon Ball Z', 'Sailor Moon'],
    animeCount: 150,
  },
  {
    id: 5,
    name: 'WIT Studio',
    logo: '',
    knownFor: ['Vinland Saga', 'Attack on Titan S1-3', 'Spy x Family'],
    animeCount: 20,
  },
  {
    id: 6,
    name: 'TRIGGER',
    logo: '',
    knownFor: ['Kill la Kill', 'Gurren Lagann', 'Delicious in Dungeon'],
    animeCount: 18,
  },
];
