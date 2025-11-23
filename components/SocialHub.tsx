import React, { useState } from 'react';
import { Users, Share2, UserPlus, Trophy } from 'lucide-react';
import { Friend, LeaderboardEntry, UserStats } from '../types';

interface SocialHubProps {
  stats: UserStats;
  friends: Friend[];
  leaderboard: LeaderboardEntry[];
  onAddFriend: () => void;
  onShare: () => void;
}

export const SocialHub: React.FC<SocialHubProps> = ({ stats, friends, leaderboard, onAddFriend, onShare }) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'global'>('friends');

  return (
    <div className="p-4 pb-24 space-y-6">
       {/* Header */}
       <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-stone-800">Community</h2>
        <p className="text-stone-500">Connect with friends & compete!</p>
      </div>

      {/* Your Stats Card */}
      <div className="bg-emerald-600 rounded-2xl p-4 text-white shadow-lg flex justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10">
            <Trophy size={120} />
        </div>
        <div className="z-10">
            <div className="text-emerald-100 text-xs font-bold uppercase tracking-wider">Your Status</div>
            <div className="text-3xl font-bold flex items-center gap-2">
                Rank {stats.level} <span className="text-sm font-normal opacity-80">({stats.xp} XP)</span>
            </div>
             <div className="text-emerald-100 text-sm mt-1 flex items-center gap-1">
                Current Streak: <span className="font-bold text-white">{stats.streak} Days 🔥</span>
             </div>
        </div>
        <button 
            onClick={onShare} 
            className="bg-white/20 hover:bg-white/30 p-3 rounded-full transition-colors z-10"
            aria-label="Share stats"
        >
            <Share2 size={20} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-stone-200 rounded-xl">
        <button
            onClick={() => setActiveTab('friends')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'friends' ? 'bg-white shadow text-stone-800' : 'text-stone-500'}`}
        >
            Friends
        </button>
        <button
            onClick={() => setActiveTab('global')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'global' ? 'bg-white shadow text-stone-800' : 'text-stone-500'}`}
        >
            Leaderboard
        </button>
      </div>

      {/* Content */}
      <div className="space-y-3 animate-in slide-in-from-bottom-2 fade-in duration-300">
        {activeTab === 'friends' && (
            <>
                {friends.map(friend => (
                    <div key={friend.id} className="bg-white p-4 rounded-xl border border-stone-100 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-xl shadow-inner">
                                {friend.avatar}
                            </div>
                            <div>
                                <div className="font-bold text-stone-800">{friend.name}</div>
                                <div className="text-xs text-stone-500 font-medium">
                                    Rank {friend.level} • <span className="text-orange-500">{friend.streak} day streak 🔥</span>
                                </div>
                            </div>
                        </div>
                        <button className="text-xs bg-stone-100 px-3 py-1 rounded-full text-stone-600 font-bold hover:bg-stone-200">
                            View
                        </button>
                    </div>
                ))}
                <button onClick={onAddFriend} className="w-full py-4 border-2 border-dashed border-stone-300 rounded-xl text-stone-500 font-bold flex items-center justify-center gap-2 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all">
                    <UserPlus size={20} /> Add New Friend
                </button>
            </>
        )}

        {activeTab === 'global' && (
            <>
                {leaderboard.map((entry, index) => {
                    const isTop3 = index < 3;
                    return (
                        <div key={entry.id} className={`bg-white p-4 rounded-xl border flex items-center gap-4 shadow-sm ${isTop3 ? 'border-amber-200 bg-amber-50/30' : 'border-stone-100'}`}>
                            <div className={`font-bold w-6 text-center ${isTop3 ? 'text-amber-500 text-xl' : 'text-stone-400'}`}>
                                {entry.rank}
                            </div>
                            <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-xl relative">
                                {entry.avatar}
                                {index === 0 && <div className="absolute -top-2 -right-2 text-xs">👑</div>}
                            </div>
                            <div className="flex-1">
                                <div className="font-bold text-stone-800">{entry.name}</div>
                                <div className="text-xs text-stone-500">{entry.xp} XP</div>
                            </div>
                            <div className="font-bold text-stone-600 text-xs px-2 py-1 bg-stone-100 rounded">
                                {entry.xp > 2000 ? 'Rank S' : 'Rank A'}
                            </div>
                        </div>
                    );
                })}
            </>
        )}
      </div>
    </div>
  );
};