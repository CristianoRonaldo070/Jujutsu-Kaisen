import { CHARACTERS_BY_ID } from "./catalog";
import type { OwnedCharacter, EnemyTemplate, Stats, Character } from "./types";

export interface CombatantState {
  name: string;
  image: string;
  level: number;
  maxHp: number;
  hp: number;
  stats: Stats;
  ability: { name: string; damageMultiplier: number; cooldown: number };
  abilityCd: number;
  isPlayer: boolean;
  rarity?: Character["rarity"];
}

export function effectiveStats(char: Character, owned: OwnedCharacter): Stats {
  const lvlMul = 1 + (owned.level - 1) * 0.09;
  const b = char.baseStats;
  const bo = owned.bonus;
  return {
    hp: Math.floor(b.hp * lvlMul) + (bo.hp ?? 0),
    strength: Math.floor(b.strength * lvlMul) + (bo.strength ?? 0),
    defense: Math.floor(b.defense * lvlMul) + (bo.defense ?? 0),
    speed: Math.floor(b.speed * lvlMul) + (bo.speed ?? 0),
    crit: Math.min(85, b.crit + (bo.crit ?? 0)),
    energy: b.energy + (bo.energy ?? 0),
  };
}

export function makePlayerCombatant(char: Character, owned: OwnedCharacter): CombatantState {
  const s = effectiveStats(char, owned);
  return {
    name: char.name,
    image: char.image,
    level: owned.level,
    maxHp: s.hp,
    hp: s.hp,
    stats: s,
    ability: char.ability,
    abilityCd: 0,
    isPlayer: true,
    rarity: char.rarity,
  };
}

export function makeEnemyCombatant(template: EnemyTemplate, level: number): CombatantState {
  const lvlMul = 1 + (level - 1) * 0.1;
  const s = {
    hp: Math.floor(template.stats.hp * lvlMul),
    strength: Math.floor(template.stats.strength * lvlMul),
    defense: Math.floor(template.stats.defense * lvlMul),
    speed: Math.floor(template.stats.speed * lvlMul),
    crit: template.stats.crit,
    energy: template.stats.energy,
  };
  return {
    name: template.name,
    image: template.image,
    level,
    maxHp: s.hp,
    hp: s.hp,
    stats: s,
    ability: template.ability,
    abilityCd: 2,
    isPlayer: false,
  };
}

export interface AttackResult {
  damage: number;
  crit: boolean;
  ability: boolean;
  abilityName?: string;
}

export function performAttack(attacker: CombatantState, defender: CombatantState): AttackResult {
  const useAbility = attacker.abilityCd <= 0;
  const mult = useAbility ? attacker.ability.damageMultiplier : 1;
  const crit = Math.random() * 100 < attacker.stats.crit;
  const critMul = crit ? 1.7 : 1;
  const variance = 0.9 + Math.random() * 0.2;
  const raw = (attacker.stats.strength * mult - defender.stats.defense * 0.45) * critMul * variance;
  const damage = Math.max(4, Math.round(raw));
  defender.hp = Math.max(0, defender.hp - damage);
  if (useAbility) attacker.abilityCd = attacker.ability.cooldown;
  else attacker.abilityCd = Math.max(0, attacker.abilityCd - 1);
  return { damage, crit, ability: useAbility, abilityName: useAbility ? attacker.ability.name : undefined };
}

export function fasterFirst(a: CombatantState, b: CombatantState) {
  return a.stats.speed >= b.stats.speed ? [a, b] : [b, a];
}

export { CHARACTERS_BY_ID };