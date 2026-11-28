import React from 'react';
import { NavLink } from 'react-router-dom';
import { Heart, ExternalLink, Rss } from 'lucide-react';

const Footer: React.FC = () => {
  const links = {
    Discover: [
      { label: 'Trending Anime', path: '/discover' },
      { label: 'Seasonal Anime', path: '/seasons' },
      { label: 'Watch Orders', path: '/watch-orders' },
      { label: 'Characters', path: '/characters' },
    ],
    Community: [
      { label: 'Blog', path: '/blog' },
      { label: 'Release Calendar', path: '/release-calendar' },
      { label: 'Store', path: '/store' },
      { label: 'My Watchlist', path: '/watchlist' },
    ],
    Info: [
      { label: 'About AnimeVerse', path: '/about' },
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Contact', path: '/contact' },
    ],
  };

  return (
    <footer className="relative mt-16 overflow-hidden">
      {/* Gradient separator */}
      <div
        className="h-px w-full"
        style={{ background: 'linear-gradient(to right, transparent, rgba(167,139,250,0.4), transparent)' }}
      />

      <div
        className="pt-12 pb-6"
        style={{ background: 'rgba(0,0,0,0.4)' }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center">
                  <span className="text-white font-black text-sm">AV</span>
                </div>
                <span className="text-white font-bold text-lg">
                  Anime<span className="text-gradient">Verse</span>
                </span>
              </div>
              <p className="text-white/40 text-sm leading-relaxed mb-5">
                Your cinematic gateway to the world of anime. Discover, track, and explore your favorite series.
              </p>
              <div className="flex gap-3">
                {[ExternalLink, Rss, Heart].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="p-2 rounded-lg text-white/40 hover:text-fuchsia-400 transition-colors hover:bg-purple-500/10"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(links).map(([title, items]) => (
              <div key={title}>
                <h4 className="text-white font-semibold text-sm mb-4">{title}</h4>
                <ul className="flex flex-col gap-2">
                  {items.map(({ label, path }) => (
                    <li key={path}>
                      <NavLink
                        to={path}
                        className="text-white/40 text-sm hover:text-fuchsia-300 transition-colors duration-200"
                      >
                        {label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div
            className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
          >
            <p className="text-white/25 text-xs">
              © 2024 AnimeVerse. All rights reserved.
            </p>
            <p className="text-white/25 text-xs flex items-center gap-1">
              Made with <Heart className="w-3 h-3 text-fuchsia-500 fill-fuchsia-500" /> for anime fans worldwide
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
