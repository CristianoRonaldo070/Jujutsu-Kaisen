import { motion } from "framer-motion";
import { CHARACTERS_BY_ID, RARITY_META } from "@/game/catalog";
import { effectiveStats } from "@/game/battle";
import type { OwnedCharacter } from "@/game/types";
import { Sparkles, Zap, Shield, Heart, Wind, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  ownedId: string;
  owned: OwnedCharacter;
  selected?: boolean;
  inTeam?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

export function CharacterCard({ ownedId, owned, selected, inTeam, onClick, compact }: Props) {
  const char = CHARACTERS_BY_ID[ownedId];
  if (!char) return null;
  const stats = effectiveStats(char, owned);
  const rarity = RARITY_META[char.rarity];

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group relative text-left rounded-2xl overflow-hidden border bg-card transition-all",
        "border-white/10",
        selected && "ring-2 ring-offset-2 ring-offset-background",
      )}
      style={
        selected
          ? ({ boxShadow: `0 0 32px ${rarity.color}, 0 0 0 2px ${rarity.color}` } as React.CSSProperties)
          : { boxShadow: `0 0 20px ${rarity.color}33` }
      }
    >
      {/* Rarity aura */}
      <div
        className={cn("absolute inset-0 bg-gradient-to-b opacity-60", rarity.aura)}
        aria-hidden
      />
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={char.image}
          alt={char.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        {/* fallback gradient block */}
        <div
          className="absolute inset-0 -z-10"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${rarity.color}, transparent 70%), linear-gradient(180deg, oklch(0.18 0.04 265), oklch(0.1 0.04 265))`,
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background via-background/80 to-transparent" />
        {/* Top badges */}
        <div className="absolute top-2 left-2 flex items-center gap-1">
          <span
            className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest"
            style={{ background: `${rarity.color}33`, color: rarity.color, border: `1px solid ${rarity.color}66` }}
          >
            {rarity.label}
          </span>
        </div>
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {inTeam && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              TEAM
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/50 text-white border border-white/10">
            Lv {owned.level}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="relative p-3 pt-2 space-y-2">
        <div>
          <div className="font-display text-lg leading-tight tracking-wide">{char.name}</div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{char.title}</div>
        </div>
        {!compact && (
          <>
            <div className="grid grid-cols-3 gap-1 text-[11px]">
              <Stat icon={Heart} label="HP" value={stats.hp} color="text-rose-300" />
              <Stat icon={Zap} label="STR" value={stats.strength} color="text-amber-300" />
              <Stat icon={Shield} label="DEF" value={stats.defense} color="text-sky-300" />
              <Stat icon={Wind} label="SPD" value={stats.speed} color="text-emerald-300" />
              <Stat icon={Crown} label="CRT" value={`${stats.crit}%`} color="text-fuchsia-300" />
              <Stat icon={Sparkles} label="ENR" value={stats.energy} color="text-cyan-300" />
            </div>
            <div className="text-[11px] text-muted-foreground border-t border-white/5 pt-2">
              <span className="text-neon font-semibold">{char.ability.name}</span> — {char.ability.description}
            </div>
          </>
        )}
      </div>
    </motion.button>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Heart;
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-1 px-1.5 py-1 rounded-md bg-white/5 border border-white/5">
      <Icon className={cn("w-3 h-3", color)} />
      <span className="text-[9px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <span className="ml-auto font-semibold tabular-nums">{value}</span>
    </div>
  );
}