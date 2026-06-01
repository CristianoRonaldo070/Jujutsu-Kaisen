import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Coins, Sparkles, Swords, Trophy, Users, Calendar, Flame } from "lucide-react";
import { usePlayer } from "@/game/store";
import { rankFor, nextRank, xpForLevel } from "@/game/progression";
import { CHARACTERS_BY_ID } from "@/game/catalog";
import { CHAPTERS } from "@/game/story";
import { Button } from "@/components/ui/button";
import { useMemo } from "react";

export function Dashboard() {
  const s = usePlayer();
  const rank = rankFor(s.level);
  const upcoming = nextRank(s.level);
  const xpNeeded = xpForLevel(s.level);
  const pct = Math.min(100, (s.xp / xpNeeded) * 100);

  const activeChar = s.active ? CHARACTERS_BY_ID[s.active] : null;

  const totalStages = useMemo(() => CHAPTERS.reduce((n, c) => n + c.stages.length, 0), []);
  const clearedStages = useMemo(
    () => CHAPTERS.reduce((n, c) => n + (s.storyProgress[c.id] ?? 0), 0),
    [s.storyProgress],
  );

  const dailyClaimed = s.lastDailyClaim === new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-8">
      {/* Hero card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden border border-white/10 bg-card"
      >
        <div className="absolute inset-0 opacity-70" style={{ background: "var(--gradient-neon)" }} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,oklch(0.62_0.26_20/0.4),transparent_60%)]" />
        <div className="relative p-6 sm:p-8 grid sm:grid-cols-[1fr_auto] gap-6 items-end">
          <div>
            <div className="text-xs uppercase tracking-[0.4em] text-background/80">Active Sorcerer</div>
            <h1 className="font-display text-4xl sm:text-6xl tracking-wider text-background drop-shadow">
              {activeChar?.name ?? "—"}
            </h1>
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge>{rank.label}</Badge>
              <Badge>Level {s.level}</Badge>
              <Badge>{s.stats.wins} Wins</Badge>
              <Badge>{s.stats.bossesDefeated} Bosses</Badge>
            </div>
            <div className="mt-4 max-w-md">
              <div className="flex justify-between text-[11px] uppercase tracking-widest text-background/80 mb-1">
                <span>XP</span>
                <span>{s.xp} / {xpNeeded}</span>
              </div>
              <div className="h-2 rounded-full bg-background/30 overflow-hidden">
                <motion.div
                  className="h-full bg-background"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              </div>
              {upcoming && (
                <div className="text-[11px] text-background/70 mt-1">
                  Next rank at Lv {upcoming.level} — <span className="font-semibold">{upcoming.label}</span>
                </div>
              )}
            </div>
          </div>
          {activeChar && (
            <div className="hidden sm:block w-40 h-52 rounded-2xl overflow-hidden border-2 border-background/30 shadow-2xl">
              <img
                src={activeChar.image}
                alt={activeChar.name}
                className="w-full h-full object-cover"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
            </div>
          )}
        </div>
      </motion.section>

      {/* Quick stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile label="Sorcerers" value={Object.keys(s.owned).length} icon={Users} />
        <StatTile label="Coins" value={s.coins.toLocaleString()} icon={Coins} accent="amber" />
        <StatTile label="Story" value={`${clearedStages}/${totalStages}`} icon={Swords} />
        <StatTile label="Honors" value={`${s.achievements.length}`} icon={Trophy} />
      </section>

      {/* Action grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ActionCard
          to="/story"
          title="Continue Story"
          subtitle="Face the cursed spirits"
          icon={Swords}
          gradient="from-rose-500/30 to-fuchsia-500/10"
        />
        <ActionCard
          to="/summon"
          title="Summon Sorcerer"
          subtitle={`${500} coins • Single pull`}
          icon={Sparkles}
          gradient="from-cyan-500/30 to-blue-500/10"
        />
        <ActionCard
          to="/characters"
          title="Manage Team"
          subtitle="Upgrade & equip"
          icon={Users}
          gradient="from-emerald-500/30 to-teal-500/10"
        />
      </section>

      {/* Daily */}
      <DailyRewardCard claimed={dailyClaimed} streak={s.streak} />

      {/* Team preview */}
      <section>
        <h2 className="font-display text-2xl tracking-wider mb-3 flex items-center gap-2">
          <Users className="w-5 h-5 text-neon" /> CURRENT TEAM
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {s.team.map((id) => {
            const c = CHARACTERS_BY_ID[id];
            return (
              <div key={id} className="rounded-2xl border border-white/10 overflow-hidden bg-card">
                <div className="aspect-[3/4] relative">
                  <img
                    src={c.image}
                    alt={c.name}
                    className="w-full h-full object-cover"
                    onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                  />
                  <div
                    className="absolute inset-0 -z-10"
                    style={{
                      background: "linear-gradient(180deg, oklch(0.18 0.04 265), oklch(0.1 0.04 265))",
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-background to-transparent">
                    <div className="text-xs font-semibold truncate">{c.name}</div>
                    <div className="text-[10px] text-muted-foreground">Lv {s.owned[id]?.level ?? 1}</div>
                  </div>
                </div>
              </div>
            );
          })}
          {Array.from({ length: 3 - s.team.length }).map((_, i) => (
            <Link
              key={`empty-${i}`}
              to="/characters"
              className="aspect-[3/4] rounded-2xl border border-dashed border-white/15 grid place-items-center text-muted-foreground text-xs hover:bg-white/5"
            >
              + Add
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-background/20 text-background border border-background/30 backdrop-blur">
      {children}
    </span>
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  icon: typeof Coins;
  accent?: "amber";
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card p-4 flex items-center gap-3">
      <div
        className={`w-10 h-10 rounded-xl grid place-items-center ${
          accent === "amber" ? "bg-amber-400/10 text-amber-300" : "bg-cyan-500/10 text-cyan-300"
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
        <div className="font-display text-2xl tracking-wide">{value}</div>
      </div>
    </div>
  );
}

function ActionCard({
  to,
  title,
  subtitle,
  icon: Icon,
  gradient,
}: {
  to: string;
  title: string;
  subtitle: string;
  icon: typeof Coins;
  gradient: string;
}) {
  return (
    <Link
      to={to}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-card p-5 transition-all hover:border-white/20`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-60`} />
      <div className="relative flex items-center justify-between">
        <div>
          <div className="font-display text-2xl tracking-wider">{title}</div>
          <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>
        </div>
        <Icon className="w-10 h-10 text-foreground/80 group-hover:scale-110 transition-transform" />
      </div>
    </Link>
  );
}

function DailyRewardCard({ claimed, streak }: { claimed: boolean; streak: number }) {
  const claim = usePlayer((s) => s.claimDaily);
  return (
    <section className="rounded-2xl border border-white/10 bg-card p-5 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl grid place-items-center bg-amber-400/10 text-amber-300">
          <Calendar className="w-6 h-6" />
        </div>
        <div>
          <div className="font-display text-xl tracking-wider">DAILY OFFERING</div>
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <Flame className="w-3 h-3 text-orange-400" /> Streak: <span className="text-foreground">{streak} days</span>
          </div>
        </div>
      </div>
      <Button
        disabled={claimed}
        onClick={() => claim()}
        className="bg-[image:var(--gradient-neon)] text-background font-display tracking-widest disabled:opacity-50"
      >
        {claimed ? "Claimed Today" : "Claim Reward"}
      </Button>
    </section>
  );
}