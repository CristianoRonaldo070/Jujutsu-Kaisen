import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { AppShell } from "@/components/layout/AppShell";
import { usePlayer } from "@/game/store";
import { rollMany, SUMMON_COST_SINGLE, SUMMON_COST_TEN } from "@/game/summon";
import { RARITY_META } from "@/game/catalog";
import type { Character } from "@/game/types";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/summon")({
  head: () => ({
    meta: [
      { title: "Summon — Cursed Clash" },
      { name: "description", content: "Open the cursed portal to recruit new sorcerers." },
    ],
  }),
  component: SummonPage,
});

interface RevealItem {
  char: Character;
  isNew: boolean;
}

function SummonPage() {
  const coins = usePlayer((s) => s.coins);
  const spend = usePlayer((s) => s.spendCoins);
  const add = usePlayer((s) => s.addCharacter);
  const record = usePlayer((s) => s.recordSummons);
  const [reveal, setReveal] = useState<RevealItem[] | null>(null);
  const [busy, setBusy] = useState(false);

  async function doSummon(count: number, cost: number) {
    if (busy) return;
    if (!spend(cost)) return;
    setBusy(true);
    const rolls = rollMany(count);
    const items: RevealItem[] = rolls.map((c) => {
      const isNew = add(c.id);
      return { char: c, isNew };
    });
    record(items.map(({ char, isNew }) => ({ id: char.id, isNew })));

    const hasLegendary = items.some((i) => i.char.rarity === "legendary" || i.char.rarity === "mythic");
    if (hasLegendary) {
      setTimeout(() => {
        confetti({
          particleCount: 160,
          spread: 90,
          origin: { y: 0.5 },
          colors: ["#f59e0b", "#22d3ee", "#a78bfa", "#f43f5e"],
        });
      }, 800);
    }
    setReveal(items);
    setBusy(false);
  }

  return (
    <AppShell>
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.4em] text-neon">Cursed Portal</div>
        <h1 className="font-display text-4xl tracking-wider">SUMMON SORCERERS</h1>
      </div>

      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-card p-8 sm:p-12 grid place-items-center min-h-[420px]">
        {/* Portal */}
        <motion.div
          aria-hidden
          className="absolute inset-0 grid place-items-center"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        >
          <div
            className="w-[500px] h-[500px] max-w-full rounded-full opacity-50"
            style={{
              background:
                "conic-gradient(from 0deg, oklch(0.7 0.22 250 / 0.5), oklch(0.85 0.18 195 / 0.5), oklch(0.62 0.26 20 / 0.4), oklch(0.7 0.22 250 / 0.5))",
              filter: "blur(40px)",
            }}
          />
        </motion.div>
        <motion.div
          aria-hidden
          className="absolute inset-0 grid place-items-center pointer-events-none"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-56 h-56 rounded-full border-2 border-white/20" />
        </motion.div>

        <div className="relative text-center max-w-md">
          <div className="font-display text-6xl tracking-wider text-neon drop-shadow">呪</div>
          <p className="mt-3 text-sm text-muted-foreground">
            Channel cursed energy into the portal. Fate decides who answers.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              disabled={busy || coins < SUMMON_COST_SINGLE}
              onClick={() => doSummon(1, SUMMON_COST_SINGLE)}
              className="bg-[image:var(--gradient-neon)] text-background font-display tracking-widest px-6"
            >
              <Sparkles className="w-4 h-4 mr-2" /> Single • {SUMMON_COST_SINGLE}
            </Button>
            <Button
              disabled={busy || coins < SUMMON_COST_TEN}
              onClick={() => doSummon(10, SUMMON_COST_TEN)}
              variant="secondary"
              className="font-display tracking-widest px-6 border border-white/10"
            >
              10x Multi • {SUMMON_COST_TEN}
            </Button>
          </div>
          <div className="mt-3 text-[10px] uppercase tracking-widest text-muted-foreground">
            Rates — Common 55% · Rare 28% · Epic 12% · Legendary 4% · Mythic 1%
          </div>
        </div>
      </div>

      {/* Reveal modal */}
      <AnimatePresence>
        {reveal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/90 backdrop-blur-xl grid place-items-center p-4 overflow-auto"
            onClick={() => setReveal(null)}
          >
            <div className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
              <div className="text-center mb-6">
                <div className="text-xs uppercase tracking-[0.4em] text-neon">Summon Results</div>
                <h2 className="font-display text-4xl tracking-wider">FATE REVEALED</h2>
              </div>
              <div className={`grid gap-3 ${reveal.length > 1 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-1 max-w-xs mx-auto"}`}>
                {reveal.map((r, i) => (
                  <RevealCard key={i} item={r} delay={i * 0.12} big={reveal.length === 1} />
                ))}
              </div>
              <div className="text-center mt-6">
                <Button onClick={() => setReveal(null)} className="bg-[image:var(--gradient-neon)] text-background font-display tracking-widest">
                  Continue
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

function RevealCard({ item, delay, big }: { item: RevealItem; delay: number; big?: boolean }) {
  const meta = RARITY_META[item.char.rarity];
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateY: 90 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ delay, type: "spring", stiffness: 120, damping: 14 }}
      className={`relative rounded-2xl overflow-hidden border bg-card ${big ? "aspect-[3/4]" : "aspect-[3/4]"}`}
      style={{ boxShadow: `0 0 32px ${meta.color}88, 0 0 0 2px ${meta.color}` }}
    >
      <img
        src={item.char.image}
        alt={item.char.name}
        className="w-full h-full object-cover"
        onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
      />
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${meta.color}, transparent 70%), linear-gradient(180deg, oklch(0.2 0.04 265), oklch(0.1 0.04 265))`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      <div className="absolute top-2 left-2 flex items-center gap-1">
        <span
          className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest"
          style={{ background: `${meta.color}33`, color: meta.color, border: `1px solid ${meta.color}66` }}
        >
          {meta.label}
        </span>
        {item.isNew ? (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            NEW
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/30">
            +120
          </span>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-2">
        <div className="font-display text-lg tracking-wide">{item.char.name}</div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{item.char.title}</div>
      </div>
    </motion.div>
  );
}