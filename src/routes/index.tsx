import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { usePlayer, useHasHydrated } from "@/game/store";
import { StarterPicker } from "@/components/home/StarterPicker";
import { Dashboard } from "@/components/home/Dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cursed Clash — Home" },
      { name: "description", content: "Your sorcerer dashboard: level up, manage your team, claim daily rewards." },
    ],
  }),
  component: Index,
});

function Index() {
  const hydrated = useHasHydrated();
  const starterChosen = usePlayer((s) => s.starterChosen);

  return (
    <AppShell>
      {!hydrated ? (
        <div className="h-[60vh] grid place-items-center text-muted-foreground">Loading…</div>
      ) : !starterChosen ? (
        <StarterPicker />
      ) : (
        <Dashboard />
      )}
    </AppShell>
  );
}

export { Link };
