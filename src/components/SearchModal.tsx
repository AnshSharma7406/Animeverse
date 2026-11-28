import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const popularSearches = [
  'Demon Slayer', 'Jujutsu Kaisen', 'One Piece', 'Attack on Titan',
  'Frieren', 'Chainsaw Man', 'Solo Leveling', 'Dandadan',
];

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/discover?q=${encodeURIComponent(query.trim())}`);
      onClose();
      setQuery('');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[80]"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 w-full max-w-2xl z-[90] px-4"
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(26,0,56,0.98), rgba(15,0,37,0.98))',
                border: '1px solid rgba(167,139,250,0.2)',
                boxShadow: '0 25px 80px rgba(126,34,206,0.4)',
              }}
            >
              {/* Search input */}
              <form onSubmit={handleSearch} className="flex items-center gap-3 p-4 border-b border-white/5">
                <Search className="w-5 h-5 text-purple-400 flex-shrink-0" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search anime, characters, studios..."
                  className="flex-1 bg-transparent text-white placeholder-white/30 text-base outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="p-1 text-white/40 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="btn-primary text-white text-xs font-semibold px-4 py-2 rounded-full"
                >
                  Search
                </button>
              </form>

              {/* Popular searches */}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-fuchsia-400" />
                  <span className="text-white/50 text-xs font-medium uppercase tracking-wider">
                    Trending Searches
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((term) => (
                    <button
                      key={term}
                      onClick={() => {
                        setQuery(term);
                      }}
                      className="text-sm px-3 py-1.5 rounded-full transition-all duration-200 text-white/70 hover:text-white"
                      style={{
                        background: 'rgba(167,139,250,0.1)',
                        border: '1px solid rgba(167,139,250,0.2)',
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
