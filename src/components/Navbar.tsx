import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Compass,
  ListOrdered,
  Users,
  BookOpen,
  CalendarDays,
  ShoppingBag,
  Bookmark,
  Search,
  LogIn,
  LogOut,
  X,
  Menu,
  Tv2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const navItems = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Discover', path: '/discover', icon: Compass },
  { label: 'Seasons', path: '/seasons', icon: Tv2 },
  { label: 'Watch Orders', path: '/watch-orders', icon: ListOrdered },
  { label: 'Characters', path: '/characters', icon: Users },
  { label: 'Blog', path: '/blog', icon: BookOpen },
  { label: 'Calendar', path: '/release-calendar', icon: CalendarDays },
  { label: 'Store', path: '/store', icon: ShoppingBag },
  { label: 'Watchlist', path: '/watchlist', icon: Bookmark },
];

interface NavbarProps {
  onSearchOpen: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSearchOpen }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const accountName = (user?.user_metadata?.username as string | undefined) || user?.email || 'your account';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <nav
        className={`relative z-50 flex items-center justify-between px-4 md:px-8 py-4 transition-all duration-300 ${
          scrolled
            ? 'bg-black/30 backdrop-blur-md border-b border-white/5'
            : 'bg-transparent'
        }`}
      >
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 group flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center glow-purple group-hover:scale-110 transition-transform duration-300">
            <span className="text-white font-black text-sm">AV</span>
          </div>
          <span className="text-white font-bold text-lg tracking-wide hidden sm:block">
            Anime<span className="text-gradient">Verse</span>
          </span>
        </NavLink>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `nav-link px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'active text-fuchsia-400'
                    : 'text-white/70 hover:text-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onSearchOpen}
            className="p-2 text-white/70 hover:text-fuchsia-400 transition-colors duration-200 hover:bg-white/5 rounded-lg"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {user ? (
            <button
              onClick={() => void signOut()}
              title={`Signed in as ${accountName}`}
              className="hidden sm:flex items-center gap-1.5 btn-primary text-white text-xs font-semibold px-4 py-2 rounded-full"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="hidden sm:flex items-center gap-1.5 btn-primary text-white text-xs font-semibold px-4 py-2 rounded-full"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 text-white/70 hover:text-white transition-colors rounded-lg hover:bg-white/5"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-72 bg-gradient-to-b from-[#1a0038] to-[#0f0025] border-l border-purple-500/20 z-[70] flex flex-col p-6"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-white font-bold text-xl">
                  Anime<span className="text-gradient">Verse</span>
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 text-white/60 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {navItems.map(({ label, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-purple-500/20 text-fuchsia-400 border border-purple-500/30'
                          : 'text-white/70 hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </NavLink>
                ))}
              </div>

              <div className="mt-auto flex flex-col gap-3">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onSearchOpen();
                  }}
                  className="flex items-center gap-2 btn-secondary text-white text-sm font-medium px-4 py-2.5 rounded-xl"
                >
                  <Search className="w-4 h-4" />
                  Search Anime
                </button>
                {user ? (
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      void signOut();
                    }}
                    title={`Signed in as ${accountName}`}
                    className="flex items-center gap-2 btn-primary text-white text-sm font-semibold px-4 py-2.5 rounded-xl justify-center"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('/login');
                    }}
                    className="flex items-center gap-2 btn-primary text-white text-sm font-semibold px-4 py-2.5 rounded-xl justify-center"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
