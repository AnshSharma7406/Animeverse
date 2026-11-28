import React from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
  color?: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  description,
  icon: Icon,
  color = '#a855f7',
}) => {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div
          className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
          style={{ background: color + '20', border: `1px solid ${color}40` }}
        >
          <Icon className="w-9 h-9" style={{ color }} />
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">{title}</h1>
        <p className="text-white/50 text-sm leading-relaxed mb-6">{description}</p>
        <div
          className="inline-block px-4 py-2 rounded-full text-xs font-semibold"
          style={{ background: color + '20', color, border: `1px solid ${color}40` }}
        >
          Coming Soon
        </div>
      </motion.div>
    </main>
  );
};

export default PlaceholderPage;
