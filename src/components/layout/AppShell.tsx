import { Link, useRouterState } from "@tanstack/react-router";
import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Coins, Home, Sparkles, Swords, Trophy, Users } from "lucide-react";
import { usePlayer } from "@/game/store";
import { rankFor } from "@/game/progression";
import { AnimatedBackdrop } from "./AnimatedBackdrop";

const NAV = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/characters", label: "Sorcerers", icon: Users },
  { to: "/summon", label: "Summon", icon: Sparkles },
  { to: "/story", label: "Story", icon: Swords },
  { to: "/achievements", label: "Honors", icon: Trophy },
];

export function AppShell({ children }: { children: ReactNode }) {
  const coins = usePlayer((s) => s.coins);
  const level = usePlayer((s) => s.level);
  const starterChosen = usePlayer((s) => s.starterChosen);
  const rank = rankFor(level);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="relative min-h-screen">
      <AnimatedBackdrop />
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/60 border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[image:var(--gradient-neon)] grid place-items-center font-display text-lg text-background animate-pulse-glow">
              呪
            </div>
            <div className="leading-tight">
              <div className="font-display text-xl tracking-wider">CURSED CLASH</div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                Jujutsu RPG
              </div>
            </div>
          </Link>
          {starterChosen && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <span className="text-xs uppercase tracking-widest text-neon">{rank.label}</span>
              <span className="text-xs text-muted-foreground">Lv {level}</span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-400/30 bg-amber-400/5">
            <Coins className="w-4 h-4 text-amber-300" />
            <span className="font-display tracking-wider text-amber-200">{coins.toLocaleString()}</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-28 pt-6">{children}</main>

      {starterChosen && (
        <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40">
          <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-background/80 backdrop-blur-xl p-1.5 shadow-[0_0_40px_oklch(0.7_0.22_250/0.25)]">
            {NAV.map((n) => {
              const active = n.exact ? pathname === n.to : pathname.startsWith(n.to);
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className="relative px-3 sm:px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors"
                >
                  {active && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-xl bg-[image:var(--gradient-neon)] opacity-90"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className={`relative z-10 flex items-center gap-1.5 ${active ? "text-background" : "text-foreground/70"}`}>
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{n.label}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}