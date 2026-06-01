import { CHARACTERS, RARITY_META } from "./catalog";
import type { Character, Rarity } from "./types";

export const SUMMON_COST_SINGLE = 500;
export const SUMMON_COST_TEN = 4500;

function pickRarity(): Rarity {
  const entries = Object.entries(RARITY_META) as [Rarity, { weight: number }][];
  const total = entries.reduce((s, [, m]) => s + m.weight, 0);
  let r = Math.random() * total;
  for (const [rarity, meta] of entries) {
    r -= meta.weight;
    if (r <= 0) return rarity;
  }
  return "common";
}

export function rollSummon(): Character {
  let rarity = pickRarity();
  let pool = CHARACTERS.filter((c) => c.rarity === rarity);
  if (pool.length === 0) {
    // fallback down the chain
    pool = CHARACTERS.filter((c) => c.rarity === "common");
    rarity = "common";
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export function rollMany(n: number): Character[] {
  return Array.from({ length: n }, () => rollSummon());
}