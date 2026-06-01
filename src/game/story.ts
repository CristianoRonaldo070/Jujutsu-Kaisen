import type { Chapter } from "./types";

function makeStages(prefix: string, baseLevel: number, enemies: string[]): Chapter["stages"] {
  return enemies.map((enemyId, i) => {
    const isBoss = i === enemies.length - 1;
    return {
      id: `${prefix}-${i + 1}`,
      name: isBoss ? `${prefix.toUpperCase()} • Boss` : `Stage ${i + 1}`,
      enemyId,
      enemyLevel: baseLevel + i * 2,
      rewardXp: 40 + (baseLevel + i) * 8,
      rewardCoins: 80 + (baseLevel + i) * 14,
      isBoss,
    };
  });
}

export const CHAPTERS: Chapter[] = [
  {
    id: "ch1",
    name: "Chapter 1 — The Cursed Womb",
    location: "Eishu Detention Center",
    description: "Three first-years investigate a Special Grade incident.",
    stages: makeStages("ch1", 1, ["curse-grunt", "curse-grunt", "shadow", "rotten-priest", "finger-bearer"]),
  },
  {
    id: "ch2",
    name: "Chapter 2 — Vs. Mahito",
    location: "Yasohachi Bridge",
    description: "Confront the transfigured human soul-shaper.",
    stages: makeStages("ch2", 5, ["shadow", "rotten-priest", "shadow", "finger-bearer", "mahito"]),
  },
  {
    id: "ch3",
    name: "Chapter 3 — Goodwill Event",
    location: "Kyoto Sister School",
    description: "Friendly rivalries turn deadly when curses crash the event.",
    stages: makeStages("ch3", 10, ["rotten-priest", "shadow", "finger-bearer", "shadow", "hanami"]),
  },
  {
    id: "ch4",
    name: "Chapter 4 — Origin of Obedience",
    location: "Cursed Training Grounds",
    description: "Hone technique against escalating threats.",
    stages: makeStages("ch4", 16, ["finger-bearer", "shadow", "rotten-priest", "finger-bearer", "jogo"]),
  },
  {
    id: "ch5",
    name: "Chapter 5 — Shibuya Incident",
    location: "Shibuya Station",
    description: "Halloween night collapses into cursed chaos.",
    stages: makeStages("ch5", 24, ["rotten-priest", "finger-bearer", "mahito", "jogo", "special-grade"]),
  },
  {
    id: "ch6",
    name: "Chapter 6 — Culling Game",
    location: "Tokyo No. 1 Colony",
    description: "Survive the sorcerer's bloodsport.",
    stages: makeStages("ch6", 34, ["finger-bearer", "special-grade", "hanami", "mahito", "special-grade"]),
  },
];

export const CHAPTERS_BY_ID: Record<string, Chapter> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c]),
);