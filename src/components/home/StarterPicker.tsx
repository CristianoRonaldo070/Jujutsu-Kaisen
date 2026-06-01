import { motion } from "framer-motion";
import { CHARACTERS_BY_ID, STARTERS } from "@/game/catalog";
import { usePlayer } from "@/game/store";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function StarterPicker() {
  const [pick, setPick] = useState<string | null>(null);
  const choose = usePlayer((s) => s.chooseStarter);

  return (
    <div className="py-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="text-xs uppercase tracking-[0.4em] text-neon mb-3">Tokyo Jujutsu High • Year One</div>
        <h1 className="font-display text-5xl sm:text-6xl tracking-wider mb-3">
          CHOOSE YOUR <span className="text-neon">SORCERER</span>
        </h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Three first-years stand at the gate. Pick the one who will lead your team against the cursed.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {STARTERS.map((id, i) => {
          const c = CHARACTERS_BY_ID[id];
          const selected = pick === id;
          return (
            <motion.button
              key={id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
              onClick={() => setPick(id)}
              whileHover={{ y: -6 }}
              className={`relative rounded-3xl overflow-hidden border bg-card text-left transition-all ${
                selected ? "ring-2 ring-[var(--neon-cyan)] glow-neon" : "border-white/10"
              }`}
            >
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
                    background:
                      "radial-gradient(circle at 50% 30%, oklch(0.7 0.22 250 / 0.5), transparent 70%), linear-gradient(180deg, oklch(0.2 0.04 265), oklch(0.1 0.04 265))",
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background via-background/80 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="font-display text-3xl tracking-wide">{c.name}</div>
                  <div className="text-[11px] uppercase tracking-[0.3em] text-neon">{c.title}</div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{c.lore}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <Button
          disabled={!pick}
          onClick={() => pick && choose(pick)}
          size="lg"
          className="font-display tracking-widest text-base px-10 bg-[image:var(--gradient-neon)] text-background hover:opacity-90 disabled:opacity-40"
        >
          BEGIN MY PATH
        </Button>
      </div>
    </div>
  );
}