import React, { useState, useEffect } from 'react';
import { UserStats } from '../types';
import { Trophy, RefreshCw, Droplets, Zap, Brain } from 'lucide-react';

interface BattleArenaProps {
  stats: UserStats;
  onBattleWin: (xp: number) => void;
}

interface Card {
  id: string;
  name: string;
  cost: number;
  damage: number;
  icon: string;
  color: string;
  description: string;
}

export const BattleArena: React.FC<BattleArenaProps> = ({ stats, onBattleWin }) => {
  const [gameState, setGameState] = useState<'start' | 'battle' | 'victory' | 'defeat'>('start');
  const [enemyHealth, setEnemyHealth] = useState(100);
  const [playerHealth, setPlayerHealth] = useState(100);
  const [elixir, setElixir] = useState(0);
  const [floatingText, setFloatingText] = useState<{id: number, text: string, x: number, y: number}[]>([]);
  
  // Elixir recharges faster if you have a high streak!
  const ELIXIR_RATE = stats.streak > 5 ? 800 : 1500; 
  const MAX_ELIXIR = 10;

  const deck: Card[] = [
    { id: '1', name: 'Hydrate', cost: 2, damage: 15, icon: '💧', color: 'bg-blue-500', description: 'Water blast!' },
    { id: '2', name: 'Focus', cost: 4, damage: 35, icon: '🧘', color: 'bg-purple-500', description: 'Mental strike' },
    { id: '3', name: 'Sprint', cost: 6, damage: 60, icon: '👟', color: 'bg-orange-500', description: 'Heavy cardio hit' },
  ];

  // Game Loop
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (gameState === 'battle') {
      interval = setInterval(() => {
        // Recharge Elixir
        setElixir(prev => Math.min(prev + 1, MAX_ELIXIR));

        // Enemy Attacks Player randomly
        if (Math.random() > 0.7) {
          const dmg = Math.floor(Math.random() * 10) + 5;
          setPlayerHealth(prev => {
            const newHealth = Math.max(0, prev - dmg);
            if (newHealth === 0) setGameState('defeat');
            return newHealth;
          });
          spawnFloatingText(`-${dmg}`, 20, 70); // Damage on player
        }
      }, ELIXIR_RATE);
    }

    return () => clearInterval(interval);
  }, [gameState, stats.streak]);

  const startGame = () => {
    setGameState('battle');
    setEnemyHealth(100);
    setPlayerHealth(100);
    setElixir(2); // Start with 2 elixir
  };

  const spawnFloatingText = (text: string, x: number, y: number) => {
    const id = Date.now();
    setFloatingText(prev => [...prev, { id, text, x, y }]);
    setTimeout(() => {
      setFloatingText(prev => prev.filter(item => item.id !== id));
    }, 1000);
  };

  const playCard = (card: Card) => {
    if (elixir < card.cost) return;

    // Deduct Cost
    setElixir(prev => prev - card.cost);

    // Calculate Damage (Base + Level Bonus)
    const levelBonus = stats.level === 'S' ? 1.5 : stats.level === 'A' ? 1.2 : 1;
    const finalDamage = Math.floor(card.damage * levelBonus);

    // Deal Damage
    setEnemyHealth(prev => {
      const newHealth = Math.max(0, prev - finalDamage);
      if (newHealth === 0) {
        setGameState('victory');
        onBattleWin(100);
      }
      return newHealth;
    });

    // Visual Feedback
    spawnFloatingText(`-${finalDamage}`, 70, 30); // Damage on enemy
    spawnFloatingText(`Boom!`, 50, 50);
  };

  return (
    <div className="h-full w-full bg-stone-900 font-pixel relative overflow-hidden flex flex-col pb-16">
      
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10" style={{ 
        backgroundImage: 'radial-gradient(#4ade80 2px, transparent 2px)', 
        backgroundSize: '32px 32px' 
      }}></div>

      {/* --- START SCREEN --- */}
      {gameState === 'start' && (
        <div className="flex-1 flex flex-col items-center justify-center z-20 p-6 text-center space-y-8">
          <h1 className="text-5xl text-yellow-400 drop-shadow-[4px_4px_0_rgba(0,0,0,1)]">ARENA BATTLE</h1>
          <div className="w-32 h-32 bg-stone-800 border-4 border-stone-600 flex items-center justify-center text-6xl animate-bounce">
            👹
          </div>
          <div className="space-y-2">
            <p className="text-white text-xl">Boss: The Lazy Ogre</p>
            <p className="text-stone-400 text-lg">Use your healthy habits to defeat him!</p>
          </div>
          <button 
            onClick={startGame}
            className="bg-emerald-500 text-white text-2xl px-8 py-4 border-b-8 border-emerald-700 active:border-b-0 active:translate-y-2 transition-all rounded"
          >
            FIGHT!
          </button>
        </div>
      )}

      {/* --- BATTLE SCREEN --- */}
      {gameState === 'battle' && (
        <div className="flex-1 flex flex-col z-10">
          
          {/* ENEMY AREA (TOP) */}
          <div className="flex-1 flex flex-col items-center pt-8 relative border-b-4 border-stone-800 bg-stone-800/50">
            {/* Health Bar */}
            <div className="w-48 h-6 bg-stone-700 border-2 border-black relative mb-2">
              <div 
                className="h-full bg-red-500 transition-all duration-200" 
                style={{ width: `${enemyHealth}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-white text-sm drop-shadow-md">
                Lazy Ogre
              </span>
            </div>
            
            {/* Enemy Sprite */}
            <div className="text-8xl animate-pulse drop-shadow-[0_10px_0_rgba(0,0,0,0.5)] transform hover:scale-110 transition-transform cursor-crosshair">
              👹
            </div>
            
            {/* Floor */}
            <div className="absolute bottom-0 w-full h-8 bg-[#5d4037] border-t-4 border-[#3e2723]"></div>
          </div>

          {/* RIVER / DIVIDER */}
          <div className="h-4 bg-blue-400 border-y-4 border-blue-600 w-full opacity-80"></div>

          {/* PLAYER AREA (BOTTOM) */}
          <div className="flex-1 flex flex-col justify-end pb-4 relative bg-[#4ade80]/10">
            
            {/* Floating Text Layer */}
            {floatingText.map(ft => (
              <div 
                key={ft.id}
                className="absolute text-4xl font-bold text-white drop-shadow-[2px_2px_0_black] animate-bounce pointer-events-none z-50"
                style={{ left: `${ft.x}%`, top: `${ft.y}%` }}
              >
                {ft.text}
              </div>
            ))}

            {/* Player Sprite & Health */}
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
               <div className="w-32 h-4 bg-stone-700 border-2 border-black relative mb-1">
                <div 
                  className="h-full bg-blue-500 transition-all duration-200" 
                  style={{ width: `${playerHealth}%` }}
                />
               </div>
               <div className="text-6xl drop-shadow-[0_5px_0_rgba(0,0,0,0.3)]">🦸</div>
            </div>

            {/* CARD DECK UI */}
            <div className="px-2 w-full">
              {/* Elixir Bar */}
              <div className="flex items-center mb-2 bg-black/40 p-1 rounded-lg backdrop-blur-sm border-2 border-stone-600">
                <div className="text-purple-400 mr-2 text-xl drop-shadow-[1px_1px_0_black]">💧</div>
                <div className="flex-1 h-4 bg-stone-900 rounded relative overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 transition-all duration-300"
                    style={{ width: `${(elixir / MAX_ELIXIR) * 100}%` }}
                  />
                </div>
                <span className="ml-2 text-white text-xl w-10 text-right">{Math.floor(elixir)}/{MAX_ELIXIR}</span>
              </div>

              {/* Cards */}
              <div className="flex gap-2 justify-center items-end h-32">
                {deck.map(card => {
                  const canAfford = elixir >= card.cost;
                  return (
                    <button
                      key={card.id}
                      disabled={!canAfford}
                      onClick={() => playCard(card)}
                      className={`
                        relative w-24 h-32 rounded-lg border-b-4 border-r-4 transition-all transform active:scale-95 active:border-b-0 active:border-r-0 active:translate-y-1
                        flex flex-col items-center justify-between p-2
                        ${canAfford 
                          ? 'bg-white border-stone-400 hover:-translate-y-2 cursor-pointer' 
                          : 'bg-stone-400 border-stone-600 opacity-60 grayscale cursor-not-allowed'
                        }
                      `}
                    >
                      {/* Cost Bubble */}
                      <div className="absolute -top-2 -left-2 w-8 h-8 bg-purple-600 rounded-full border-2 border-white flex items-center justify-center text-white text-xl shadow-md z-10">
                        {card.cost}
                      </div>

                      {/* Card Art */}
                      <div className={`w-full h-16 ${card.color} rounded border-2 border-black/10 flex items-center justify-center text-3xl shadow-inner`}>
                        {card.icon}
                      </div>

                      {/* Card Info */}
                      <div className="text-center leading-none">
                        <div className="text-lg font-bold text-stone-800 uppercase tracking-tighter">{card.name}</div>
                        <div className="text-xs text-stone-500 font-sans leading-tight mt-0.5">DMG: {card.damage}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- END SCREEN --- */}
      {(gameState === 'victory' || gameState === 'defeat') && (
        <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-8 text-center animate-in zoom-in duration-300">
          <div className="text-8xl mb-4">
            {gameState === 'victory' ? '🏆' : '💀'}
          </div>
          <h2 className={`text-6xl mb-4 ${gameState === 'victory' ? 'text-yellow-400' : 'text-red-500'} drop-shadow-[4px_4px_0_black]`}>
            {gameState === 'victory' ? 'VICTORY!' : 'DEFEAT'}
          </h2>
          <p className="text-white text-2xl mb-8 font-sans">
            {gameState === 'victory' ? `You gained 100 XP!` : 'The sloth consumed you...'}
          </p>
          
          <div className="flex gap-4">
            <button 
              onClick={startGame}
              className="bg-blue-500 hover:bg-blue-600 text-white text-xl px-6 py-3 rounded border-b-4 border-blue-800"
            >
              Play Again
            </button>
            {gameState === 'victory' && (
               <button className="bg-emerald-500 hover:bg-emerald-600 text-white text-xl px-6 py-3 rounded border-b-4 border-emerald-800">
                 Share
               </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};