import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { usePlayer } from "@/game/store";
import { ACHIEVEMENTS, QUESTS } from "@/game/achievements";
import { CHAPTERS } from "@/game/story";
import { Button } from "@/components/ui/button";
import { Trophy, Coins, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/achievements")({
  head: () => ({ meta: [{ title: "Honors — Cursed Clash" }] }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const s = usePlayer();
  const claimA = usePlayer((st) => st.claimAchievement);
  const claimQ = usePlayer((st) => st.claimQuest);

  function progressFor(a: typeof ACHIEVEMENTS[number]) {
    switch (a.metric) {
      case "wins": return s.stats.wins;
      case "summons": return s.stats.summons;
      case "level": return s.level;
      case "coins": return s.coins;
      case "story": {
        let cleared = 0;
        for (const ch of CHAPTERS) {
          if ((s.storyProgress[ch.id] ?? 0) >= ch.stages.length) cleared += 1;
        }
        return cleared;
      }
    }
  }

  return (
    <AppShell>
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.4em] text-neon">Progress</div>
        <h1 className="font-display text-4xl tracking-wider">HONORS & QUESTS</h1>
      </div>

      <section className="mb-8">
        <h2 className="font-display text-2xl tracking-wider mb-3">DAILY QUESTS</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {QUESTS.map((q) => {
            const prog = Math.min(q.goal, s.quests[q.id] ?? 0);
            const done = prog >= q.goal;
            const claimed = s.claimedQuests.includes(q.id);
            return (
              <div key={q.id} className="rounded-2xl border border-white/10 bg-card p-4">
                <div className="font-display text-lg tracking-wide">{q.name}</div>
                <div className="text-xs text-muted-foreground">{q.description}</div>
                <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[image:var(--gradient-neon)]" style={{ width: `${(prog / q.goal) * 100}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{prog}/{q.goal}</span>
                  <Button
                    size="sm"
                    disabled={!done || claimed}
                    onClick={() => claimQ(q.id, q.reward)}
                    className="bg-[image:var(--gradient-neon)] text-background"
                  >
                    {claimed ? <CheckCircle2 className="w-4 h-4" /> : <><Coins className="w-3 h-3 mr-1" /> {q.reward}</>}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl tracking-wider mb-3">ACHIEVEMENTS</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {ACHIEVEMENTS.map((a) => {
            const prog = Math.min(a.goal, progressFor(a));
            const done = prog >= a.goal;
            const claimed = s.achievements.includes(a.id);
            return (
              <div key={a.id} className={`rounded-2xl border bg-card p-4 ${claimed ? "border-amber-400/40" : "border-white/10"}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl grid place-items-center ${claimed ? "bg-amber-400/20 text-amber-300" : "bg-white/5 text-muted-foreground"}`}>
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-display text-lg tracking-wide">{a.name}</div>
                    <div className="text-xs text-muted-foreground">{a.description}</div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-amber-400" style={{ width: `${(prog / a.goal) * 100}%` }} />
                    </div>
                  </div>
                  <Button
                    size="sm"
                    disabled={!done || claimed}
                    onClick={() => claimA(a.id, a.reward)}
                    className="bg-amber-400/20 text-amber-200 border border-amber-400/40 hover:bg-amber-400/30"
                  >
                    {claimed ? <CheckCircle2 className="w-4 h-4" /> : `+${a.reward}`}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}