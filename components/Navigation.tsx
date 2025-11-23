
import React from 'react';
import { Home, CheckSquare, MessageCircle, Store, Swords, Users } from 'lucide-react';
import { GameView } from '../types';

interface NavigationProps {
  currentView: GameView;
  onNavigate: (view: GameView) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { id: GameView.TREE_HOUSE, label: 'Home', icon: Home },
    { id: GameView.QUESTS, label: 'Quests', icon: CheckSquare },
    { id: GameView.CHAT, label: 'Guide', icon: MessageCircle },
    { id: GameView.BATTLE, label: 'Battle', icon: Swords },
    { id: GameView.SOCIAL, label: 'Social', icon: Users },
    { id: GameView.MARKET, label: 'Shop', icon: Store },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 shadow-lg pb-safe z-50 h-16">
      <div className="flex justify-around items-center h-full max-w-md mx-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ${
              currentView === item.id ? 'text-emerald-600' : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <item.icon size={24} strokeWidth={currentView === item.id ? 2.5 : 2} />
            <span className="text-[10px] font-bold mt-1">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
