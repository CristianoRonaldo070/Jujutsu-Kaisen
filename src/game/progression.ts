import type { RankId } from "./types";

export const RANKS: { id: RankId; label: string; level: number }[] = [
  { id: "grade-4", label: "Grade 4 Sorcerer", level: 1 },
  { id: "grade-3", label: "Grade 3 Sorcerer", level: 6 },
  { id: "grade-2", label: "Grade 2 Sorcerer", level: 14 },
  { id: "grade-1", label: "Grade 1 Sorcerer", level: 24 },
  { id: "semi-special", label: "Semi-Special Grade", level: 36 },
  { id: "special", label: "Special Grade", level: 50 },
];

export function rankFor(level: number) {
  let r = RANKS[0];
  for (const rank of RANKS) if (level >= rank.level) r = rank;
  return r;
}

export function nextRank(level: number) {
  return RANKS.find((r) => r.level > level) ?? null;
}

// XP required to go from level L to L+1
export function xpForLevel(level: number) {
  return Math.floor(80 * Math.pow(level, 1.45));
}

// XP required to level up a character (faster than player to feel rewarding)
export function charXpForLevel(level: number) {
  return Math.floor(50 * Math.pow(level, 1.35));
}

export function applyPlayerXp(level: number, xp: number, gained: number) {
  let lvl = level;
  let cur = xp + gained;
  let leveledUp = 0;
  while (cur >= xpForLevel(lvl)) {
    cur -= xpForLevel(lvl);
    lvl += 1;
    leveledUp += 1;
  }
  return { level: lvl, xp: cur, leveledUp };
}

export function applyCharXp(level: number, xp: number, gained: number) {
  let lvl = level;
  let cur = xp + gained;
  let leveledUp = 0;
  while (cur >= charXpForLevel(lvl) && lvl < 80) {
    cur -= charXpForLevel(lvl);
    lvl += 1;
    leveledUp += 1;
  }
  return { level: lvl, xp: cur, leveledUp };
}