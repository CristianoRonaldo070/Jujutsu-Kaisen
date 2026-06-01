import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { CharacterCard } from "@/components/character/CharacterCard";
import { usePlayer, STAT_UPGRADE_COST, STAT_UPGRADE_VALUE } from "@/game/store";
import { CHARACTERS_BY_ID, RARITY_META } from "@/game/catalog";
import { Button } from "@/components/ui/button";
import { Star, Shield, Heart, Zap, Wind, Crown, Sparkles } from "lucide-react";
import type { Stats } from "@/game/types";

export const Route = createFileRoute("/characters")({
  head: () => ({
    meta: [
      { title: "Sorcerers — Cursed Clash" },
      { name: "description", content: "Manage your team, upgrade stats, and equip your sorcerers." },
    ],
  }),
  component: CharactersPage,
});

const STATS: { key: keyof Stats; label: string; icon: typeof Heart; color: string }[] = [
  { key: "hp", label: "HP", icon: Heart, color: "text-rose-300" },
  { key: "strength", label: "STR", icon: Zap, color: "text-amber-300" },
  { key: "defense", label: "DEF", icon: Shield, color: "text-sky-300" },
  { key: "speed", label: "SPD", icon: Wind, color: "text-emerald-300" },
  { key: "crit", label: "CRT", icon: Crown, color: "text-fuchsia-300" },
  { key: "energy", label: "ENR", icon: Sparkles, color: "text-cyan-300" },
];

function CharactersPage() {
  const owned = usePlayer((s) => s.owned);
  const team = usePlayer((s) => s.team);
  const active = usePlayer((s) => s.active);
  const setActive = usePlayer((s) => s.setActive);
  const toggleTeam = usePlayer((s) => s.toggleTeam);
  const upgrade = usePlayer((s) => s.upgradeStat);
  const coins = usePlayer((s) => s.coins);
  const [sel, setSel] = useState<string | null>(active);

  const ids = Object.keys(owned).sort((a, b) => {
    const ra = RARITY_META[CHARACTERS_BY_ID[a].rarity].weight;
    const rb = RARITY_META[CHARACTERS_BY_ID[b].rarity].weight;
    return ra - rb; // rarer first
  });

  const selChar = sel ? CHARACTERS_BY_ID[sel] : null;
  const selOwned = sel ? owned[sel] : null;
  const upgradeCost = selOwned ? STAT_UPGRADE_COST(selOwned.level) : 0;

  return (
    <AppShell>
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.4em] text-neon">Inventory</div>
          <h1 className="font-display text-4xl tracking-wider">YOUR SORCERERS</h1>
        </div>
        <div className="text-xs text-muted-foreground">
          {Object.keys(owned).length} owned • Team {team.length}/3
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {ids.map((id) => (
            <CharacterCard
              key={id}
              ownedId={id}
              owned={owned[id]}
              selected={sel === id}
              inTeam={team.includes(id)}
              onClick={() => setSel(id)}
              compact
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {selChar && selOwned && (
            <motion.aside
              key={sel}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="lg:sticky lg:top-20 rounded-2xl border border-white/10 bg-card overflow-hidden h-fit"
            >
              <div className="relative aspect-[4/3]">
                <img
                  src={selChar.image}
                  alt={selChar.name}
                  className="w-full h-full object-cover"
                  onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="font-display text-2xl tracking-wider">{selChar.name}</div>
                  <div className="text-[11px] uppercase tracking-[0.3em] text-neon">{selChar.title}</div>
                </div>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={active === sel ? "default" : "secondary"}
                    onClick={() => setActive(sel!)}
                    className={active === sel ? "bg-[image:var(--gradient-neon)] text-background" : ""}
                  >
                    <Star className="w-3.5 h-3.5 mr-1" /> {active === sel ? "Leader" : "Set Leader"}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => toggleTeam(sel!)}>
                    {team.includes(sel!) ? "Remove from Team" : "Add to Team"}
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground border border-white/5 rounded-lg p-3 bg-white/5">
                  <span className="text-neon font-semibold">{selChar.ability.name}:</span> {selChar.ability.description}
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                    Upgrade ({upgradeCost} coins each)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {STATS.map((st) => {
                      const Icon = st.icon;
                      const bonus = selOwned.bonus[st.key] ?? 0;
                      return (
                        <button
                          key={st.key}
                          onClick={() => upgrade(sel!, st.key)}
                          disabled={coins < upgradeCost}
                          className="flex items-center gap-2 p-2 rounded-lg border border-white/10 bg-background/40 hover:border-white/30 disabled:opacity-40 text-left"
                        >
                          <Icon className={`w-4 h-4 ${st.color}`} />
                          <div className="flex-1">
                            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                              {st.label}
                            </div>
                            <div className="text-xs">+{bonus} <span className="text-muted-foreground">(+{STAT_UPGRADE_VALUE[st.key]})</span></div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}