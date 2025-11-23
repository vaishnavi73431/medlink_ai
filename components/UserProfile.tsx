
import React from 'react';
import { X, Flame, Coins, Star, Activity, MapPin, Phone, User as UserIcon } from 'lucide-react';
import { UserStats, UserProfile as UserProfileType } from '../types';

interface UserProfileProps {
  stats: UserStats;
  user: UserProfileType;
  onClose: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ stats, user, onClose }) => {
  // Calculate progress to next level (assuming simplified 100 XP per level step for display)
  const progress = stats.xp % 100;
  const nextLevelXp = 100 - progress;

  const getRankTitle = (level: string) => {
    switch(level) {
      case 'S': return 'Wellness Warrior';
      case 'A': return 'Health Guardian';
      case 'B': return 'Fitness Enthusiast';
      case 'C': return 'Active Seeker';
      case 'D': return 'Beginner Striver';
      case 'E': return 'Novice';
      case 'F': return 'Critical Couch Potato';
      default: return 'Newcomer';
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200">
        
        {/* Header Background */}
        <div className="h-32 bg-gradient-to-br from-emerald-500 to-teal-600 relative">
           <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/20 hover:bg-black/30 text-white p-2 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Avatar & Rank */}
        <div className="px-6 pb-8 -mt-16 relative text-center">
            <div className="w-28 h-28 mx-auto bg-white p-1.5 rounded-full shadow-lg mb-3">
                <div className="w-full h-full bg-stone-100 rounded-full flex items-center justify-center text-6xl border-4 border-emerald-100">
                    {user.gender === 'Female' ? '👩‍⚕️' : '👨‍⚕️'}
                </div>
                <div className="absolute bottom-4 right-[calc(50%-3.5rem)] bg-emerald-600 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white">
                    Lvl {stats.level}
                </div>
            </div>
            
            <h2 className="text-2xl font-bold text-stone-800 mb-0">{user.name}</h2>
            <p className="text-emerald-600 font-bold text-sm uppercase tracking-wider mb-4">
                {getRankTitle(stats.level)}
            </p>

            {/* Personal Details Mini-Card */}
            <div className="bg-stone-50 rounded-xl p-3 mb-6 text-sm text-stone-600 flex flex-col gap-2 border border-stone-100">
              <div className="flex items-center justify-center gap-2">
                <MapPin size={14} className="text-emerald-500"/>
                <span>{user.location || 'Unknown Location'}</span>
              </div>
              <div className="flex items-center justify-center gap-4">
                <div className="flex items-center gap-1">
                  <UserIcon size={14} className="text-emerald-500"/>
                  <span>{user.age > 0 ? `${user.age} yrs` : 'Age N/A'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Phone size={14} className="text-emerald-500"/>
                  <span>{user.contact}</span>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-amber-50 p-3 rounded-2xl border border-amber-100 flex flex-col items-center">
                    <Flame className="text-amber-500 mb-1" size={24} />
                    <span className="text-2xl font-bold text-stone-800">{stats.streak}</span>
                    <span className="text-xs text-stone-500 font-bold uppercase">Day Streak</span>
                </div>
                <div className="bg-blue-50 p-3 rounded-2xl border border-blue-100 flex flex-col items-center">
                    <Star className="text-blue-500 mb-1" size={24} />
                    <span className="text-2xl font-bold text-stone-800">{stats.xp}</span>
                    <span className="text-xs text-stone-500 font-bold uppercase">Total XP</span>
                </div>
                <div className="bg-yellow-50 p-3 rounded-2xl border border-yellow-100 flex flex-col items-center">
                    <Coins className="text-yellow-600 mb-1" size={24} />
                    <span className="text-2xl font-bold text-stone-800">{stats.coins}</span>
                    <span className="text-xs text-stone-500 font-bold uppercase">Coins</span>
                </div>
                 <div className="bg-purple-50 p-3 rounded-2xl border border-purple-100 flex flex-col items-center">
                    <Activity className="text-purple-500 mb-1" size={24} />
                    <span className="text-2xl font-bold text-stone-800">Active</span>
                    <span className="text-xs text-stone-500 font-bold uppercase">Status</span>
                </div>
            </div>

            {/* XP Progress */}
            <div className="bg-stone-50 rounded-xl p-4 border border-stone-100 text-left">
                <div className="flex justify-between text-xs font-bold text-stone-500 mb-2">
                    <span>Level Progress</span>
                    <span>{nextLevelXp} XP to next rank</span>
                </div>
                <div className="h-3 w-full bg-stone-200 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500" 
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
