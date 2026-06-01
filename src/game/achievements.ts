import type { Achievement, Quest } from "./types";

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-blood", name: "First Blood", description: "Win your first battle.", goal: 1, metric: "wins", reward: 150 },
  { id: "ten-wins", name: "Sorcerer in Training", description: "Win 10 battles.", goal: 10, metric: "wins", reward: 400 },
  { id: "fifty-wins", name: "Veteran Exorcist", description: "Win 50 battles.", goal: 50, metric: "wins", reward: 1500 },
  { id: "first-summon", name: "Hand of Fate", description: "Perform your first summon.", goal: 1, metric: "summons", reward: 300 },
  { id: "ten-summons", name: "Gacha Addict", description: "Summon 10 times.", goal: 10, metric: "summons", reward: 800 },
  { id: "level-10", name: "Rising Talent", description: "Reach player level 10.", goal: 10, metric: "level", reward: 600 },
  { id: "level-25", name: "Elite Sorcerer", description: "Reach player level 25.", goal: 25, metric: "level", reward: 2000 },
  { id: "story-3", name: "Beyond Kyoto", description: "Clear Chapter 3.", goal: 3, metric: "story", reward: 1200 },
  { id: "story-6", name: "Culling Survivor", description: "Clear Chapter 6.", goal: 6, metric: "story", reward: 5000 },
];

export const QUESTS: Quest[] = [
  { id: "daily-wins", name: "Exorcism Patrol", description: "Win 3 battles today.", goal: 3, metric: "wins", reward: 250 },
  { id: "daily-summons", name: "Read the Threads of Fate", description: "Summon 2 times.", goal: 2, metric: "summons", reward: 200 },
  { id: "daily-wins-big", name: "Sweep the District", description: "Win 8 battles today.", goal: 8, metric: "wins", reward: 600 },
];