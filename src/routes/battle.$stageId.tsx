import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { CHAPTERS_BY_ID } from "@/game/story";
import { ENEMIES } from "@/game/enemies";
import { CHARACTERS_BY_ID } from "@/game/catalog";
import { usePlayer } from "@/game/store";
import { makeEnemyCombatant, makePlayerCombatant, performAttack, fasterFirst, type CombatantState, type AttackResult } from "@/game/battle";
import { Button } from "@/components/ui/button";
import { Coins, Sparkles, Swords, Trophy, Heart } from "lucide-react";

export const Route = createFileRoute("/battle/$stageId")({
  head: () => ({ meta: [{ title: "Battle — Cursed Clash" }] }),
  component: BattlePage,
});

interface LogEntry {
  who: "player" | "enemy";
  text: string;
  crit?: boolean;
  ability?: boolean;
}

function BattlePage() {
  const { stageId } = Route.useParams();
  const [chapterId, idxStr] = stageId.split("__");
  const idx = Number(idxStr);
  const chapter = CHAPTERS_BY_ID[chapterId];
  const stage = chapter?.stages[idx];
  const navigate = useNavigate();

  const active = usePlayer((s) => s.active);
  const owned = usePlayer((s) => (active ? s.owned[active] : null));
  const award = usePlayer((s) => s.awardBattle);
  const recordLoss = usePlayer((s) => s.recordLoss);
  const advance = usePlayer((s) => s.advanceStory);
  const storyProgress = usePlayer((s) => s.storyProgress);
  const isFirstTime = (storyProgress[chapterId] ?? 0) <= idx;

  const char = active ? CHARACTERS_BY_ID[active] : null;

  const [player, setPlayer] = useState<CombatantState | null>(null);
  const [enemy, setEnemy] = useState<CombatantState | null>(null);
  const [turn, setTurn] = useState(0);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [auto, setAuto] = useState(false);
  const [outcome, setOutcome] = useState<"win" | "lose" | null>(null);
  const [floats, setFloats] = useState<{ id: number; side: "p" | "e"; text: string; crit?: boolean }[]>([]);
  const [shakeP, setShakeP] = useState(0);
  const [shakeE, setShakeE] = useState(0);
  const [rewards, setRewards] = useState<{ xp: number; coins: number; leveledUp: number } | null>(null);
  const floatId = useRef(0);

  useEffect(() => {
    if (!char || !owned || !stage) return;
    setPlayer(makePlayerCombatant(char, owned));
    setEnemy(makeEnemyCombatant(ENEMIES[stage.enemyId], stage.enemyLevel));
    setTurn(0);
    setLog([]);
    setOutcome(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId]);

  function pushFloat(side: "p" | "e", text: string, crit?: boolean) {
    const id = ++floatId.current;
    setFloats((f) => [...f, { id, side, text, crit }]);
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 1000);
  }

  function doTurn() {
    if (!player || !enemy || outcome) return;
    const p = { ...player };
    const e = { ...enemy };
    const [first, second] = fasterFirst(p, e);

    const apply = (atk: CombatantState, def: CombatantState, res: AttackResult) => {
      const side = def === p ? "p" : "e";
      pushFloat(side, `-${res.damage}${res.crit ? "!" : ""}`, res.crit);
      if (side === "p") setShakeP((x) => x + 1);
      else setShakeE((x) => x + 1);
      setLog((l) => [
        {
          who: atk === p ? "player" : "enemy",
          text: res.ability
            ? `${atk.name} unleashed ${res.abilityName} for ${res.damage} damage${res.crit ? " — CRITICAL!" : ""}`
            : `${atk.name} struck for ${res.damage} damage${res.crit ? " — CRITICAL!" : ""}`,
          crit: res.crit,
          ability: res.ability,
        } satisfies LogEntry,
        ...l,
      ].slice(0, 30));
    };

    const r1 = performAttack(first, second);
    apply(first, second, r1);
    if (second.hp > 0) {
      const r2 = performAttack(second, first);
      apply(second, first, r2);
    }

    setPlayer({ ...p });
    setEnemy({ ...e });
    setTurn((t) => t + 1);

    if (p.hp <= 0 || e.hp <= 0) {
      setTimeout(() => {
        if (e.hp <= 0 && p.hp > 0) {
          if (active) {
            const xp = isFirstTime ? stage!.rewardXp : 0;
            const coins = isFirstTime ? stage!.rewardCoins : 0;
            const result = award(xp, coins, active, stage!.isBoss);
            if (isFirstTime) {
                advance(chapterId, idx, stage!.isBoss);
            }
            setRewards({ xp, coins, leveledUp: result.leveledUp });
          }
          setOutcome("win");
        } else {
          recordLoss();
          setOutcome("lose");
        }
      }, 400);
    }
  }

  useEffect(() => {
    if (!auto || outcome) return;
    const t = setTimeout(doTurn, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, turn, outcome]);

  if (!chapter || !stage) {
    return <AppShell><div className="p-8 text-center">Stage not found.</div></AppShell>;
  }
  if (!player || !enemy || !char) {
    return <AppShell><div className="p-8 text-center">Preparing battle…</div></AppShell>;
  }

  return (
    <AppShell>
      <div className="mb-4 flex items-baseline justify-between flex-wrap gap-2">
        <div>
          <div className="text-xs uppercase tracking-[0.4em] text-neon">{chapter.name}</div>
          <h1 className="font-display text-3xl tracking-wider">{stage.name} {stage.isBoss && "• BOSS"}</h1>
        </div>
        <div className="text-xs text-muted-foreground">Turn {turn}</div>
      </div>

      <div className="relative rounded-3xl border border-white/10 bg-card overflow-hidden">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background: stage.isBoss
              ? "radial-gradient(circle at 70% 30%, oklch(0.62 0.26 20 / 0.6), transparent 60%), radial-gradient(circle at 20% 80%, oklch(0.7 0.22 250 / 0.4), transparent 60%)"
              : "radial-gradient(circle at 30% 30%, oklch(0.7 0.22 250 / 0.4), transparent 60%), radial-gradient(circle at 80% 80%, oklch(0.85 0.18 195 / 0.3), transparent 60%)",
          }}
        />
        <div className="relative grid grid-cols-2 gap-3 p-4 sm:p-8 items-center">
          <Side cb={player} side="p" floats={floats} shakeKey={shakeP} />
          <Side cb={enemy} side="e" floats={floats} shakeKey={shakeE} mirror />
        </div>

        <div className="relative border-t border-white/5 p-4 flex flex-wrap items-center gap-2 justify-center">
          <Button
            onClick={doTurn}
            disabled={!!outcome || auto}
            className="bg-[image:var(--gradient-neon)] text-background font-display tracking-widest"
          >
            <Swords className="w-4 h-4 mr-1" /> Attack
          </Button>
          <Button
            variant="secondary"
            onClick={() => setAuto((a) => !a)}
            disabled={!!outcome}
          >
            {auto ? "Pause" : "Auto"}
          </Button>
          <Button variant="ghost" onClick={() => navigate({ to: "/story" })}>Retreat</Button>
        </div>
      </div>

      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-white/10 bg-card p-3">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Battle Log</div>
          <div className="space-y-1 max-h-48 overflow-auto text-sm">
            <AnimatePresence initial={false}>
              {log.map((l, i) => (
                <motion.div
                  key={`${turn}-${i}`}
                  initial={{ opacity: 0, x: l.who === "player" ? -10 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`text-xs ${l.who === "player" ? "text-cyan-200" : "text-rose-200"} ${l.crit ? "font-bold" : ""}`}
                >
                  {l.ability && <Sparkles className="inline w-3 h-3 mr-1" />}
                  {l.text}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-card p-3 text-xs text-muted-foreground">
          <div className="text-[10px] uppercase tracking-widest mb-1 text-foreground">Stage Rewards</div>
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><Sparkles className="w-3 h-3 text-cyan-300" /> {stage.rewardXp} XP</span>
            <span className="flex items-center gap-1"><Coins className="w-3 h-3 text-amber-300" /> {stage.rewardCoins}</span>
          </div>
          <p className="mt-2">Speed decides initiative. Specials trigger on cooldown — line them up to swing the fight.</p>
        </div>
      </div>

      <AnimatePresence>
        {outcome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/90 backdrop-blur-xl grid place-items-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className={`max-w-md w-full rounded-3xl border bg-card p-8 text-center ${outcome === "win" ? "glow-neon border-white/20" : "glow-cursed border-rose-500/30"}`}
            >
              <div className="font-display text-5xl tracking-wider mb-2">
                {outcome === "win" ? "VICTORY" : "DEFEAT"}
              </div>
              <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-6">
                {outcome === "win" ? "Cursed spirit exorcised" : "You were overwhelmed"}
              </div>
              {outcome === "win" && rewards && (
                <div className="grid grid-cols-3 gap-2 mb-6">
                  <Reward icon={Sparkles} label="XP" value={`+${rewards.xp}`} />
                  <Reward icon={Coins} label="Coins" value={`+${rewards.coins}`} />
                  <Reward icon={Trophy} label="Level Ups" value={`${rewards.leveledUp}`} />
                </div>
              )}
              <div className="flex justify-center gap-2 flex-wrap">
                <Button onClick={() => navigate({ to: "/story" })} className="bg-[image:var(--gradient-neon)] text-background font-display tracking-widest">
                  Story Map
                </Button>
                <Button variant="secondary" onClick={() => navigate({ to: "/battle/$stageId", params: { stageId } })}>
                  {outcome === "win" ? "Replay" : "Retry"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

function Side({
  cb, side, floats, shakeKey, mirror,
}: {
  cb: CombatantState; side: "p" | "e"; floats: { id: number; side: "p" | "e"; text: string; crit?: boolean }[]; shakeKey: number; mirror?: boolean;
}) {
  const pct = (cb.hp / cb.maxHp) * 100;
  return (
    <div className={`relative ${mirror ? "text-right" : ""}`}>
      <motion.div
        key={shakeKey}
        animate={shakeKey ? { x: [0, -6, 6, -4, 4, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="relative aspect-[3/4] max-w-[260px] mx-auto rounded-2xl overflow-hidden border border-white/10 bg-background"
      >
        <img
          src={cb.image}
          alt={cb.name}
          className={`w-full h-full object-cover ${mirror ? "scale-x-[-1]" : ""}`}
          onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
        />
        <div
          className="absolute inset-0 -z-10"
          style={{
            background: cb.isPlayer
              ? "radial-gradient(circle, oklch(0.7 0.22 250 / 0.5), transparent 70%), oklch(0.15 0.04 265)"
              : "radial-gradient(circle, oklch(0.62 0.26 20 / 0.5), transparent 70%), oklch(0.15 0.04 265)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
        <AnimatePresence>
          {floats.filter((f) => f.side === side).map((f) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 1, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -80, scale: f.crit ? 1.5 : 1.1 }}
              transition={{ duration: 1 }}
              className={`absolute left-1/2 top-1/3 -translate-x-1/2 font-display text-3xl pointer-events-none ${
                f.crit ? "text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" : "text-rose-300"
              }`}
            >
              {f.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      <div className="mt-3 px-1">
        <div className={`flex items-center gap-2 ${mirror ? "justify-end" : ""}`}>
          <div className="font-display text-lg tracking-wide truncate">{cb.name}</div>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10">Lv {cb.level}</span>
        </div>
        <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full"
            style={{
              background: cb.isPlayer
                ? "linear-gradient(90deg, oklch(0.7 0.22 250), oklch(0.85 0.18 195))"
                : "linear-gradient(90deg, oklch(0.65 0.27 15), oklch(0.65 0.26 295))",
            }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <div className={`text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1 ${mirror ? "justify-end" : ""}`}>
          <Heart className="w-3 h-3" /> {cb.hp} / {cb.maxHp}
          {cb.abilityCd === 0 && <span className="ml-2 text-neon">★ Special Ready</span>}
        </div>
      </div>
    </div>
  );
}

function Reward({ icon: Icon, label, value }: { icon: typeof Coins; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-background/40 p-3">
      <Icon className="w-4 h-4 mx-auto text-neon mb-1" />
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-display text-lg">{value}</div>
    </div>
  );
}