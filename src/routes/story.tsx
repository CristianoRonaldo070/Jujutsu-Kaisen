import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { CHAPTERS } from "@/game/story";
import { ENEMIES } from "@/game/enemies";
import { usePlayer } from "@/game/store";
import { Lock, Skull, Coins, Star, MapPin } from "lucide-react";

export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Story — Cursed Clash" },
      { name: "description", content: "Battle through chapters of the Jujutsu Kaisen world." },
    ],
  }),
  component: StoryPage,
});

function StoryPage() {
  const progress = usePlayer((s) => s.storyProgress);

  // chapter unlocks when previous chapter has at least 1 cleared stage of last (boss cleared)
  function isChapterUnlocked(idx: number) {
    if (idx === 0) return true;
    const prev = CHAPTERS[idx - 1];
    return (progress[prev.id] ?? 0) >= prev.stages.length;
  }

  return (
    <AppShell>
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.4em] text-neon">Campaign</div>
        <h1 className="font-display text-4xl tracking-wider">STORY MODE</h1>
      </div>

      <div className="space-y-6">
        {CHAPTERS.map((ch, i) => {
          const unlocked = isChapterUnlocked(i);
          const cleared = progress[ch.id] ?? 0;
          return (
            <motion.section
              key={ch.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`rounded-2xl border border-white/10 bg-card overflow-hidden ${!unlocked ? "opacity-60" : ""}`}
            >
              <div className="p-5 border-b border-white/5 flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="font-display text-2xl tracking-wider">{ch.name}</div>
                  <div className="text-[11px] uppercase tracking-[0.3em] text-neon flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3 h-3" /> {ch.location}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 max-w-xl">{ch.description}</p>
                </div>
                <div className="text-xs text-muted-foreground">
                  {cleared}/{ch.stages.length} cleared
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-4">
                {ch.stages.map((st, j) => {
                  const stageUnlocked = unlocked && j <= cleared;
                  const isCleared = j < cleared;
                  const enemy = ENEMIES[st.enemyId];
                  return (
                    <div key={st.id} className="relative">
                      {stageUnlocked ? (
                        <Link
                          to="/battle/$stageId"
                          params={{ stageId: `${ch.id}__${j}` }}
                          className={`block relative rounded-xl border overflow-hidden bg-background/50 hover:border-white/30 transition-all ${
                            st.isBoss ? "border-rose-500/50 glow-cursed" : "border-white/10"
                          }`}
                        >
                          <div className="aspect-square relative">
                            <img
                              src={enemy.image}
                              alt={enemy.name}
                              className="w-full h-full object-cover"
                              onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                            />
                            <div
                              className="absolute inset-0 -z-10"
                              style={{
                                background: st.isBoss
                                  ? "radial-gradient(circle at 50% 30%, oklch(0.62 0.26 20 / 0.5), transparent 70%), linear-gradient(180deg, oklch(0.18 0.04 265), oklch(0.1 0.04 265))"
                                  : "linear-gradient(180deg, oklch(0.22 0.04 265), oklch(0.1 0.04 265))",
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
                            {isCleared && (
                              <div className="absolute top-1.5 right-1.5">
                                <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
                              </div>
                            )}
                            {st.isBoss && (
                              <Skull className="absolute top-1.5 left-1.5 w-4 h-4 text-rose-400" />
                            )}
                            <div className="absolute inset-x-0 bottom-0 p-2">
                              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                                {st.name}
                              </div>
                              <div className="text-xs font-semibold truncate">{enemy.name}</div>
                              <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5">
                                <span>Lv {st.enemyLevel}</span>
                                <span className="flex items-center gap-0.5">
                                  <Coins className="w-2.5 h-2.5 text-amber-300" /> {st.rewardCoins}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      ) : (
                        <div className="aspect-square rounded-xl border border-white/5 bg-background/40 grid place-items-center">
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </div>
    </AppShell>
  );
}