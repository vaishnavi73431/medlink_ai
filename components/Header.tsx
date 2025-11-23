
import React from 'react';
import { Coins } from 'lucide-react';
import { UserStats } from '../types';

interface HeaderProps {
  stats: UserStats;
  onProfileClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ stats, onProfileClick }) => {
  return (
    <div className="fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-md border-b border-stone-200 z-50 px-4 py-2 h-14 flex items-center justify-between max-w-md mx-auto w-full shadow-sm">
      <button 
        onClick={onProfileClick}
        className="flex items-center space-x-2 hover:bg-stone-100 p-1.5 -ml-2 rounded-lg transition-colors group"
      >
        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold border border-emerald-200 group-hover:bg-emerald-200 transition-colors">
          {stats.level}
        </div>
        <div className="flex flex-col items-start">
          <span className="text-xs text-stone-500 font-semibold group-hover:text-stone-700">Rank</span>
          <div className="h-1.5 w-16 bg-stone-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 rounded-full" 
              style={{ width: `${(stats.xp % 100)}%` }}
            />
          </div>
        </div>
      </button>

      <div className="font-bold text-lg text-stone-800 tracking-tight">
        MedLinkAI
      </div>

      <div className="flex items-center space-x-1.5 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
        <Coins size={16} className="text-amber-500 fill-amber-500" />
        <span className="text-amber-700 font-bold text-sm">{stats.coins}</span>
      </div>
    </div>
  );
};
