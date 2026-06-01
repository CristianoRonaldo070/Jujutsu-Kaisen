export type Rarity = "common" | "rare" | "epic" | "legendary" | "mythic";

export type RankId =
  | "grade-4"
  | "grade-3"
  | "grade-2"
  | "grade-1"
  | "semi-special"
  | "special";

export interface Stats {
  hp: number;
  strength: number;
  defense: number;
  speed: number;
  crit: number; // 0-100
  energy: number;
}

export interface Ability {
  name: string;
  description: string;
  damageMultiplier: number;
  cooldown: number; // turns
}

export interface Character {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  image: string;
  baseStats: Stats;
  ability: Ability;
  unlockCost: number; // for summon weighting / shop fallback
  lore: string;
}

export interface OwnedCharacter {
  id: string;
  level: number;
  xp: number;
  bonus: Partial<Stats>; // from upgrades
}

export interface EnemyTemplate {
  id: string;
  name: string;
  image: string;
  stats: Stats;
  ability: Ability;
  isBoss?: boolean;
}

export interface Stage {
  id: string;
  name: string;
  enemyId: string;
  enemyLevel: number;
  rewardXp: number;
  rewardCoins: number;
  isBoss?: boolean;
}

export interface Chapter {
  id: string;
  name: string;
  location: string;
  description: string;
  stages: Stage[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  goal: number;
  metric: "wins" | "summons" | "level" | "story" | "coins";
  reward: number; // coins
}

export interface Quest {
  id: string;
  name: string;
  description: string;
  goal: number;
  metric: "wins" | "summons";
  reward: number;
}

export interface PlayerState {
  // identity
  name: string;
  level: number;
  xp: number;
  coins: number;
  // collection
  owned: Record<string, OwnedCharacter>;
  team: string[]; // up to 3 character ids
  active: string | null; // currently leading character
  // progression
  storyProgress: Record<string, number>; // chapterId -> last cleared stage index (+1)
  stats: {
    wins: number;
    losses: number;
    summons: number;
    bossesDefeated: number;
  };
  achievements: string[]; // claimed ids
  quests: Record<string, number>; // questId -> progress
  claimedQuests: string[];
  // daily
  lastDailyClaim: string | null; // YYYY-MM-DD
  streak: number;
  // meta
  starterChosen: boolean;
}