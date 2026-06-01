import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CHARACTERS_BY_ID } from "./catalog";
import { applyCharXp, applyPlayerXp } from "./progression";
import type { OwnedCharacter, PlayerState, Stats } from "./types";

interface SummonRecord {
  id: string;
  isNew: boolean;
}

interface Actions {
  chooseStarter: (id: string) => void;
  reset: () => void;
  setActive: (id: string) => void;
  toggleTeam: (id: string) => void;
  addCharacter: (id: string) => boolean; // true if new
  awardBattle: (xp: number, coins: number, charId: string, isBoss?: boolean) => {
    leveledUp: number;
    charLeveledUp: number;
  };
  recordLoss: () => void;
  spendCoins: (n: number) => boolean;
  upgradeStat: (charId: string, stat: keyof Stats) => boolean;
  recordSummons: (results: SummonRecord[]) => void;
  advanceStory: (chapterId: string, stageIndex: number, isBoss?: boolean) => void;
  claimAchievement: (id: string, reward: number) => void;
  claimQuest: (id: string, reward: number) => void;
  claimDaily: () => { coins: number; streak: number } | null;
}

const initial: PlayerState = {
  name: "Sorcerer",
  level: 1,
  xp: 0,
  coins: 300,
  owned: {},
  team: [],
  active: null,
  storyProgress: {},
  stats: { wins: 0, losses: 0, summons: 0, bossesDefeated: 0 },
  achievements: [],
  quests: {},
  claimedQuests: [],
  lastDailyClaim: null,
  streak: 0,
  starterChosen: false,
};

function newOwned(id: string): OwnedCharacter {
  return { id, level: 1, xp: 0, bonus: {} };
}

export const STAT_UPGRADE_COST = (level: number) => 80 + level * 40;
export const STAT_UPGRADE_VALUE: Record<keyof Stats, number> = {
  hp: 12,
  strength: 3,
  defense: 2,
  speed: 2,
  crit: 2,
  energy: 5,
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export const usePlayer = create<PlayerState & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      chooseStarter: (id) => {
        if (!CHARACTERS_BY_ID[id]) return;
        set({
          owned: { [id]: newOwned(id) },
          team: [id],
          active: id,
          starterChosen: true,
        });
      },
      reset: () => set({ ...initial }),
      setActive: (id) => {
        const s = get();
        if (!s.owned[id]) return;
        set({ active: id });
      },
      toggleTeam: (id) => {
        const s = get();
        if (!s.owned[id]) return;
        const inTeam = s.team.includes(id);
        if (inTeam) {
          if (s.team.length === 1) return; // keep at least one
          const team = s.team.filter((t) => t !== id);
          set({ team, active: s.active === id ? team[0] : s.active });
        } else if (s.team.length < 3) {
          set({ team: [...s.team, id] });
        }
      },
      addCharacter: (id) => {
        const s = get();
        if (s.owned[id]) {
          // duplicate → coin reward
          set({ coins: s.coins + 120 });
          return false;
        }
        set({
          owned: { ...s.owned, [id]: newOwned(id) },
          active: s.active ?? id,
          team: s.team.length < 3 ? [...s.team, id] : s.team,
        });
        return true;
      },
      awardBattle: (xp, coins, charId, isBoss) => {
        const s = get();
        const playerProg = applyPlayerXp(s.level, s.xp, xp);
        const owned = s.owned[charId];
        let charProg = { level: owned.level, xp: owned.xp, leveledUp: 0 };
        if (owned) charProg = applyCharXp(owned.level, owned.xp, Math.floor(xp * 0.7));
        set({
          level: playerProg.level,
          xp: playerProg.xp,
          coins: s.coins + coins,
          stats: {
            ...s.stats,
            wins: s.stats.wins + 1,
            bossesDefeated: s.stats.bossesDefeated + (isBoss ? 1 : 0),
          },
          owned: owned
            ? {
                ...s.owned,
                [charId]: { ...owned, level: charProg.level, xp: charProg.xp },
              }
            : s.owned,
          quests: {
            ...s.quests,
            "daily-wins": (s.quests["daily-wins"] ?? 0) + 1,
            "daily-wins-big": (s.quests["daily-wins-big"] ?? 0) + 1,
          },
        });
        return { leveledUp: playerProg.leveledUp, charLeveledUp: charProg.leveledUp };
      },
      recordLoss: () => {
        const s = get();
        set({ stats: { ...s.stats, losses: s.stats.losses + 1 } });
      },
      spendCoins: (n) => {
        const s = get();
        if (s.coins < n) return false;
        set({ coins: s.coins - n });
        return true;
      },
      upgradeStat: (charId, stat) => {
        const s = get();
        const owned = s.owned[charId];
        if (!owned) return false;
        const cost = STAT_UPGRADE_COST(owned.level);
        if (s.coins < cost) return false;
        const next: OwnedCharacter = {
          ...owned,
          bonus: { ...owned.bonus, [stat]: (owned.bonus[stat] ?? 0) + STAT_UPGRADE_VALUE[stat] },
        };
        set({
          coins: s.coins - cost,
          owned: { ...s.owned, [charId]: next },
        });
        return true;
      },
      recordSummons: (results) => {
        const s = get();
        const count = results.length;
        set({
          stats: { ...s.stats, summons: s.stats.summons + count },
          quests: {
            ...s.quests,
            "daily-summons": (s.quests["daily-summons"] ?? 0) + count,
          },
        });
      },
      advanceStory: (chapterId, stageIndex, isBoss) => {
        const s = get();
        const current = s.storyProgress[chapterId] ?? 0;
        if (stageIndex + 1 > current) {
          set({
            storyProgress: { ...s.storyProgress, [chapterId]: stageIndex + 1 },
          });
        }
        if (isBoss) {
          // small bonus already counted in awardBattle
        }
      },
      claimAchievement: (id, reward) => {
        const s = get();
        if (s.achievements.includes(id)) return;
        set({
          achievements: [...s.achievements, id],
          coins: s.coins + reward,
        });
      },
      claimQuest: (id, reward) => {
        const s = get();
        if (s.claimedQuests.includes(id)) return;
        set({
          claimedQuests: [...s.claimedQuests, id],
          coins: s.coins + reward,
        });
      },
      claimDaily: () => {
        const s = get();
        const t = today();
        if (s.lastDailyClaim === t) return null;
        // streak: yesterday → +1, else reset to 1
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const streak = s.lastDailyClaim === yesterday ? s.streak + 1 : 1;
        const coins = 200 + Math.min(streak, 7) * 50;
        set({
          lastDailyClaim: t,
          streak,
          coins: s.coins + coins,
          claimedQuests: [], // reset daily quests
          quests: {},
        });
        return { coins, streak };
      },
    }),
    {
      name: "jjk-rpg-v1",
      version: 1,
    },
  ),
);

// SSR-safe selector: store may be empty during SSR; hydration handles it.
export function useHasHydrated() {
  return usePlayer.persist.hasHydrated();
}