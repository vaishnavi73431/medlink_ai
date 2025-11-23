
import React, { useState, useEffect } from 'react';
import { GameView, Quest, UserStats, Friend, LeaderboardEntry, PlacedItem, UserProfile as UserProfileType } from './types';
import { Navigation } from './components/Navigation';
import { Header } from './components/Header';
import { TreeHouse } from './components/TreeHouse';
import { QuestBoard } from './components/QuestBoard';
import { ChatGuide } from './components/ChatGuide';
import { BattleArena } from './components/BattleArena';
import { MarketPlace } from './components/MarketPlace';
import { SocialHub } from './components/SocialHub';
import { UserProfile } from './components/UserProfile';
import { AuthScreen } from './components/AuthScreen';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<UserProfileType | null>(null);

  // Navigation State
  const [currentView, setCurrentView] = useState<GameView>(GameView.TREE_HOUSE);
  const [showStreakWarning, setShowStreakWarning] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // User Data State
  const [stats, setStats] = useState<UserStats>({
    level: 'F',
    xp: 0,
    coins: 500, // Starting coins
    streak: 0,
    lastTaskDate: null,
  });

  // Placed Items in TreeHouse
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>([]);
  // Items owned but maybe not placed (simple inventory tracking via just checking if in placedItems for now, or separate list)
  const [ownedItemIds, setOwnedItemIds] = useState<string[]>([]);

  // Social Data State (Mock)
  const [friends] = useState<Friend[]>([
    { id: 'f1', name: 'Sarah K.', avatar: '🦊', level: 'A', streak: 12 },
    { id: 'f2', name: 'Mike Chen', avatar: '🐼', level: 'B', streak: 5 },
    { id: 'f3', name: 'Emma W.', avatar: '🐰', level: 'S', streak: 45 },
  ]);

  const [leaderboard] = useState<LeaderboardEntry[]>([
    { id: 'l1', name: 'DragonSlayer', rank: 1, xp: 2500, avatar: '🐲' },
    { id: 'l2', name: 'HealthGuru', rank: 2, xp: 2350, avatar: '🧘' },
    { id: 'l3', name: 'RunnerBoy', rank: 3, xp: 2100, avatar: '🏃' },
    { id: 'l4', name: 'Sarah K.', rank: 4, xp: 1900, avatar: '🦊' },
    { id: 'l5', name: 'IronWill', rank: 5, xp: 1500, avatar: '🏋️' },
  ]);

  // Quests Data State
  const [quests, setQuests] = useState<Quest[]>([
    { 
      id: 'q1', 
      title: 'Drink Water', 
      description: 'Take a photo of your water glass/bottle.', 
      reward: 50, 
      type: 'photo', 
      completed: false,
      verificationPrompt: 'A glass of water, water bottle, or someone drinking water'
    },
    { 
      id: 'q2', 
      title: 'Clean Desk', 
      description: 'Upload a photo of your tidy workspace.', 
      reward: 100, 
      type: 'photo', 
      completed: false,
      verificationPrompt: 'A clean desk, organized workspace, computer setup' 
    },
    { 
      id: 'q3', 
      title: '10 Deep Breaths', 
      description: 'Take a moment to breathe deeply.', 
      reward: 30, 
      type: 'checklist', 
      completed: false 
    },
    { 
      id: 'q4', 
      title: 'Eat a Fruit', 
      description: 'Healthy snack time!', 
      reward: 60, 
      type: 'photo', 
      completed: false,
      verificationPrompt: 'Any fruit like apple, banana, orange, berries'
    },
    {
      id: 'q5',
      title: 'Register for Marathon',
      description: 'Register on IndiaRunning to boost stamina!',
      reward: 200,
      type: 'link',
      completed: false,
      externalLink: 'https://www.indiarunning.com/'
    },
    {
      id: 'q6',
      title: 'Blood Donation',
      description: 'Register on eRaktKosh to save lives.',
      reward: 300,
      type: 'link',
      completed: false,
      externalLink: 'https://eraktkosh.mohfw.gov.in/eraktkoshPortal/#/'
    }
  ]);

  // Authentication Handler
  const handleAuthenticate = (profile: UserProfileType) => {
    setUser(profile);
  };

  // Helper functions for dates
  const isToday = (dateString: string | null) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const now = new Date();
    return d.getDate() === now.getDate() &&
           d.getMonth() === now.getMonth() &&
           d.getFullYear() === now.getFullYear();
  };

  const isYesterday = (dateString: string | null) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return d.getDate() === y.getDate() &&
           d.getMonth() === y.getMonth() &&
           d.getFullYear() === y.getFullYear();
  };

  // Check for streak reset on load
  useEffect(() => {
    if (stats.lastTaskDate) {
      const lastDate = new Date(stats.lastTaskDate);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      // Reset hours to compare dates only
      lastDate.setHours(0,0,0,0);
      yesterday.setHours(0,0,0,0);

      // If last task was BEFORE yesterday (e.g. 2 days ago), reset streak
      if (lastDate.getTime() < yesterday.getTime()) {
        setStats(prev => ({ ...prev, streak: 0 }));
      }

      // Show warning if streak exists but no task done TODAY
      if (stats.streak > 0 && !isToday(stats.lastTaskDate)) {
        setShowStreakWarning(true);
      }
    }
  }, []); // Run once on mount

  // Handle Quest Completion
  const handleQuestComplete = (questId: string, reward: number) => {
    setQuests(prev => prev.map(q => q.id === questId ? { ...q, completed: true } : q));
    
    let xpBonus = 0;
    let streakBonus = 0;

    const todayIso = new Date().toISOString();

    // Streak Logic
    setStats(prev => {
        let newStreak = prev.streak;
        let taskDoneTodayAlready = isToday(prev.lastTaskDate);

        if (!taskDoneTodayAlready) {
            // First task of the day
            if (isYesterday(prev.lastTaskDate)) {
                newStreak += 1;
                streakBonus = newStreak * 5; // Bonus coins for streak
            } else {
                // Streak broken or new user or first task ever
                // Check if it was broken before setting to 1
                const isBroken = prev.lastTaskDate && !isYesterday(prev.lastTaskDate);
                if (isBroken) {
                   newStreak = 1;
                } else if (newStreak === 0) {
                   newStreak = 1;
                } else {
                  newStreak = 1;
                }
            }
            // Hide warning as we just did a task
            setShowStreakWarning(false);
        }
        
        // Calculate new level/xp
        const newXp = prev.xp + 10 + xpBonus;
        const newCoins = prev.coins + reward + streakBonus;

        // Level logic
        let newLevel = prev.level;
        if (newXp > 500) newLevel = 'S';
        else if (newXp > 400) newLevel = 'A';
        else if (newXp > 300) newLevel = 'B';
        else if (newXp > 200) newLevel = 'C';
        else if (newXp > 100) newLevel = 'D';
        else if (newXp > 50) newLevel = 'E';

        return {
            ...prev,
            xp: newXp,
            coins: newCoins,
            streak: newStreak,
            lastTaskDate: todayIso,
            level: newLevel
        };
    });

    if (streakBonus > 0) {
        console.log(`Streak Bonus! +${streakBonus} coins`);
    }
  };

  // Handle Battle Win
  const handleBattleWin = (xp: number) => {
    addRewards(20, xp); // 20 coins for win
  };

  // Helper to add rewards (generic)
  const addRewards = (coins: number, xp: number) => {
    setStats(prev => {
      const newXp = prev.xp + xp;
      const newCoins = prev.coins + coins;
      
      // Simple rank logic S-F
      let newLevel = prev.level;
      if (newXp > 500) newLevel = 'S';
      else if (newXp > 400) newLevel = 'A';
      else if (newXp > 300) newLevel = 'B';
      else if (newXp > 200) newLevel = 'C';
      else if (newXp > 100) newLevel = 'D';
      else if (newXp > 50) newLevel = 'E';

      return {
        ...prev,
        xp: newXp,
        coins: newCoins,
        level: newLevel
      };
    });
  };

  // Marketplace Handling
  const handleBuyItem = (itemId: string, price: number) => {
    if (stats.coins >= price && !ownedItemIds.includes(itemId)) {
        setStats(prev => ({ ...prev, coins: prev.coins - price }));
        setOwnedItemIds(prev => [...prev, itemId]);
        
        // Immediately place it in center for now
        setPlacedItems(prev => [
            ...prev,
            { id: Date.now().toString(), itemId, x: 50, y: 50 }
        ]);
        
        // Switch view to home to see it
        setCurrentView(GameView.TREE_HOUSE);
    }
  };

  const handleMoveItem = (id: string, x: number, y: number) => {
    setPlacedItems(prev => prev.map(item => 
        item.id === id ? { ...item, x, y } : item
    ));
  };

  const handleAddFriend = () => {
      alert("Friend request sent! (Simulation)");
  };

  const handleShare = () => {
      const text = `I'm Rank ${stats.level} with a ${stats.streak}-day streak on MedLinkAI! Join me!`;
      if (navigator.share) {
          navigator.share({
              title: 'MedLinkAI Progress',
              text: text,
          }).catch(console.error);
      } else {
          alert(`Copied to clipboard: "${text}"`);
          navigator.clipboard.writeText(text).catch(() => {});
      }
  };

  // If user is not authenticated, show Auth Screen
  if (!user) {
    return <AuthScreen onAuthenticate={handleAuthenticate} />;
  }

  // Render current view content
  const renderContent = () => {
    switch (currentView) {
      case GameView.TREE_HOUSE:
        return <TreeHouse 
                  activeQuests={quests.filter(q => !q.completed && q.type === 'link')} 
                  onComplete={handleQuestComplete} 
                  placedItems={placedItems}
                  onMoveItem={handleMoveItem}
               />;
      case GameView.QUESTS:
        return <QuestBoard quests={quests} onComplete={handleQuestComplete} />;
      case GameView.CHAT:
        return <ChatGuide />;
      case GameView.BATTLE:
        return <BattleArena stats={stats} onBattleWin={handleBattleWin} />;
      case GameView.SOCIAL:
        return <SocialHub 
                  stats={stats} 
                  friends={friends} 
                  leaderboard={leaderboard} 
                  onAddFriend={handleAddFriend}
                  onShare={handleShare}
               />;
      case GameView.MARKET:
        return <MarketPlace 
                  coins={stats.coins} 
                  onBuy={handleBuyItem} 
                  ownedItems={ownedItemIds}
               />;
      default:
        return <TreeHouse 
                  activeQuests={quests.filter(q => !q.completed && q.type === 'link')} 
                  onComplete={handleQuestComplete} 
                  placedItems={placedItems}
                  onMoveItem={handleMoveItem}
               />;
    }
  };

  return (
    <div className="h-screen w-full max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden flex flex-col font-nunito">
      <Header stats={stats} onProfileClick={() => setIsProfileOpen(true)} />
      
      {/* Profile Modal */}
      {isProfileOpen && (
        <UserProfile 
            stats={stats} 
            user={user} 
            onClose={() => setIsProfileOpen(false)} 
        />
      )}

      {showStreakWarning && (
        <div className="absolute top-14 left-0 right-0 bg-orange-100 text-orange-800 px-4 py-2 z-40 text-xs font-bold flex items-center justify-center animate-pulse border-b border-orange-200 shadow-sm">
            <AlertCircle size={14} className="mr-2"/>
            Complete a task today to keep your {stats.streak} day streak!
        </div>
      )}

      <main className="flex-1 overflow-y-auto pt-14 no-scrollbar bg-stone-50">
        {renderContent()}
      </main>

      <Navigation currentView={currentView} onNavigate={setCurrentView} />
    </div>
  );
};

export default App;
