
import React from 'react';
import { ShoppingBag, Lock } from 'lucide-react';

interface MarketPlaceProps {
  coins: number;
  onBuy: (itemId: string, price: number) => void;
  ownedItems: string[];
}

export const MarketPlace: React.FC<MarketPlaceProps> = ({ coins, onBuy, ownedItems }) => {
  const items = [
    { id: 'yoga_mat', name: "Yoga Mat", price: 500, locked: false },
    { id: 'fancy_water_bottle', name: "Fancy Water Bottle", price: 1200, locked: true },
    { id: 'meditation_cushion', name: "Meditation Cushion", price: 800, locked: false },
    { id: 'plant_pot', name: "Plant Pot", price: 300, locked: false },
  ];

  return (
    <div className="p-4 pb-24">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-stone-800">Market Place</h2>
        <p className="text-stone-500">Spend your hard-earned coins</p>
        <div className="mt-2 inline-block bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-bold text-sm">
          Balance: {coins} 🪙
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {items.map((item) => {
          const isOwned = ownedItems.includes(item.id);
          const canAfford = coins >= item.price;

          return (
            <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm border border-stone-100 flex flex-col items-center relative">
              <div className="w-16 h-16 bg-stone-100 rounded-lg mb-3 flex items-center justify-center text-4xl">
                🎁
              </div>
              <h3 className="font-bold text-stone-800 text-sm mb-1">{item.name}</h3>
              <div className="text-amber-600 font-bold text-sm mb-3">{item.price} 🪙</div>
              
              <button 
                disabled={item.locked || isOwned || !canAfford}
                onClick={() => onBuy(item.id, item.price)}
                className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                  item.locked 
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed' 
                    : isOwned
                      ? 'bg-emerald-100 text-emerald-600 cursor-default'
                      : !canAfford
                        ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                        : 'bg-emerald-500 text-white hover:bg-emerald-600'
                }`}
              >
                {item.locked ? (
                  <span className="flex items-center justify-center"><Lock size={12} className="mr-1"/> Locked</span>
                ) : isOwned ? (
                  'Owned'
                ) : !canAfford ? (
                   'Need Coins'
                ) : (
                   'Buy'
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
