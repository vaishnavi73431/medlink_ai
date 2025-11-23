
export enum GameView {
  TREE_HOUSE = 'TREE_HOUSE',
  QUESTS = 'QUESTS',
  CHAT = 'CHAT',
  MARKET = 'MARKET',
  BATTLE = 'BATTLE',
  SOCIAL = 'SOCIAL',
}

export interface UserProfile {
  name: string;
  contact: string;
  age: number;
  gender: string;
  location: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  reward: number;
  type: 'photo' | 'checklist' | 'sensor' | 'link';
  completed: boolean;
  verificationPrompt?: string; // For AI verification
  externalLink?: string; // For link based tasks
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isLoading?: boolean;
}

export interface UserStats {
  level: string; // S-F
  xp: number;
  coins: number;
  streak: number;
  lastTaskDate: string | null; // ISO Date string
}

export interface PlacedItem {
  id: string;
  itemId: string; // 'wellness_center', 'house_yard'
  x: number;
  y: number;
}

export interface BattleResult {
  won: boolean;
  xpGained: number;
  log: string[];
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  level: string;
  streak: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  rank: number;
  avatar: string;
}
