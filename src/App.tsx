import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';

// Layout components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SearchModal from './components/SearchModal';

// Pages
import Home from './pages/Home';
import Discover from './pages/Discover';
import Seasons from './pages/Seasons';
import WatchOrders from './pages/WatchOrders';
import Characters from './pages/Characters';
import Blog from './pages/Blog';
import ReleaseCalendar from './pages/ReleaseCalendar';
import Store from './pages/Store';
import Watchlist from './pages/Watchlist';
import Login from './pages/Login';

/* Page transition wrapper */
const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #2d0057 0%, #1a0038 20%, #3d0075 50%, #1a0038 80%, #4a0066 100%)' }}>
      {/* Animated outer background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.3), transparent 70%)', filter: 'blur(60px)' }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, rgba(192,38,211,0.3), transparent 70%)', filter: 'blur(60px)' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.4), transparent 70%)', filter: 'blur(80px)' }}
        />
      </div>

      {/* Main container — dark rounded box matching reference image */}
      <div
        className="relative mx-auto my-4 md:my-6 lg:my-8 overflow-hidden"
        style={{
          maxWidth: '1400px',
          borderRadius: '20px',
          background: 'linear-gradient(145deg, rgba(15,0,37,0.97), rgba(10,0,25,0.98))',
          border: '1px solid rgba(167,139,250,0.12)',
          boxShadow: '0 40px 120px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
          minHeight: 'calc(100vh - 32px)',
        }}
      >
        {/* Navbar */}
        <Navbar onSearchOpen={() => setSearchOpen(true)} />

        {/* Page content with animated transitions */}
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
            <Route path="/discover" element={<PageWrapper><Discover /></PageWrapper>} />
            <Route path="/seasons" element={<PageWrapper><Seasons /></PageWrapper>} />
            <Route path="/watch-orders" element={<PageWrapper><WatchOrders /></PageWrapper>} />
            <Route path="/characters" element={<PageWrapper><Characters /></PageWrapper>} />
            <Route path="/blog" element={<PageWrapper><Blog /></PageWrapper>} />
            <Route path="/release-calendar" element={<PageWrapper><ReleaseCalendar /></PageWrapper>} />
            <Route path="/store" element={<PageWrapper><Store /></PageWrapper>} />
            <Route path="/watchlist" element={<PageWrapper><Watchlist /></PageWrapper>} />
            <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
          </Routes>
        </AnimatePresence>

        {/* Footer */}
        <Footer />
      </div>

      {/* Search modal — outside main container for full overlay */}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      
      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}

export default App;
