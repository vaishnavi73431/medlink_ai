
import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import { Quest, PlacedItem } from '../types';

// Add type definition for the custom element
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'spline-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { url?: string }, HTMLElement>;
    }
  }
}

interface TreeHouseProps {
  activeQuests?: Quest[];
  onComplete?: (id: string, reward: number) => void;
  placedItems?: PlacedItem[];
  onMoveItem?: (id: string, x: number, y: number) => void;
}

export const TreeHouse: React.FC<TreeHouseProps> = ({ activeQuests = [], onComplete, placedItems = [], onMoveItem }) => {
  
  const handleLinkClick = (quest: Quest) => {
    if (quest.externalLink) {
      window.open(quest.externalLink, '_blank');
      // Auto-complete quest after visiting link for better UX in this prototype
      if (onComplete) {
        onComplete(quest.id, quest.reward);
      }
    }
  };

  return (
    <div className="h-full w-full relative bg-sky-100 overflow-hidden">
      {/* The Spline Viewer Custom Element */}
      <spline-viewer 
        url="https://prod.spline.design/NC-ZSAbsT9SX6G9l/scene.splinecode"
        style={{ width: '100%', height: '100%' }}
      ></spline-viewer>

      {/* Placed Items Overlay */}
      {placedItems.map((item) => (
        <div
          key={item.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${item.x}%`, top: `${item.y}%` }}
        >
           <div className="text-4xl drop-shadow-md filter hover:brightness-110 cursor-pointer transition-transform hover:scale-110">
             🎁
           </div>
        </div>
      ))}

      {/* Pop-up Tasks below Coin Section (Top Right) */}
      <div className="absolute top-4 right-4 w-64 flex flex-col space-y-2 z-20 pointer-events-none">
        {activeQuests.map((quest) => (
          <div 
            key={quest.id}
            className="pointer-events-auto bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-xl border-2 border-amber-100 animate-in slide-in-from-right-10 duration-500"
          >
            <div className="flex justify-between items-start mb-1">
              <h4 className="font-bold text-stone-800 text-sm">{quest.title}</h4>
              <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                +{quest.reward}
              </span>
            </div>
            <p className="text-[10px] text-stone-500 leading-tight mb-2">{quest.description}</p>
            <button 
              onClick={() => handleLinkClick(quest)}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-1.5 rounded-lg flex items-center justify-center transition-colors"
            >
              <ExternalLink size={12} className="mr-1" />
              {quest.id.includes('Marathon') ? 'Register Now' : 'View Details'}
            </button>
          </div>
        ))}
      </div>

      {/* Floating UI hints at bottom */}
      <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 bg-white/80 backdrop-blur-sm px-6 py-2 rounded-full shadow-sm text-xs text-stone-500 text-center border border-white/50 pointer-events-none z-10">
        <p>Explore your 3D Sanctuary</p>
      </div>
    </div>
  );
};
