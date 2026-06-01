import type { EnemyTemplate } from "./types";

const eimg = (id: string) => `/enemies/${id}.jpg`;

export const ENEMIES: Record<string, EnemyTemplate> = {
  "curse-grunt": {
    id: "curse-grunt",
    name: "Lesser Curse",
    image: eimg("grunt"),
    stats: { hp: 80, strength: 16, defense: 8, speed: 14, crit: 8, energy: 20 },
    ability: { name: "Bite", description: "A rabid bite.", damageMultiplier: 1.4, cooldown: 3 },
  },
  "finger-bearer": {
    id: "finger-bearer",
    name: "Finger Bearer",
    image: eimg("finger-bearer"),
    stats: { hp: 220, strength: 32, defense: 18, speed: 18, crit: 14, energy: 40 },
    ability: { name: "Cursed Roar", description: "Devastating shockwave.", damageMultiplier: 1.9, cooldown: 3 },
    isBoss: true,
  },
  mahito: {
    id: "mahito",
    name: "Mahito",
    image: eimg("mahito"),
    stats: { hp: 260, strength: 38, defense: 22, speed: 26, crit: 22, energy: 80 },
    ability: { name: "Idle Transfiguration", description: "Reshapes the soul.", damageMultiplier: 2.2, cooldown: 3 },
    isBoss: true,
  },
  jogo: {
    id: "jogo",
    name: "Jogo",
    image: eimg("jogo"),
    stats: { hp: 300, strength: 44, defense: 24, speed: 22, crit: 24, energy: 90 },
    ability: { name: "Maximum: Meteor", description: "A burning falling star.", damageMultiplier: 2.5, cooldown: 4 },
    isBoss: true,
  },
  hanami: {
    id: "hanami",
    name: "Hanami",
    image: eimg("hanami"),
    stats: { hp: 280, strength: 40, defense: 30, speed: 20, crit: 18, energy: 75 },
    ability: { name: "Cursed Seed", description: "Vines pierce from below.", damageMultiplier: 2.3, cooldown: 4 },
    isBoss: true,
  },
  "special-grade": {
    id: "special-grade",
    name: "Special Grade Curse",
    image: eimg("special"),
    stats: { hp: 360, strength: 52, defense: 32, speed: 28, crit: 26, energy: 100 },
    ability: { name: "Calamity", description: "Reality cracks open.", damageMultiplier: 2.7, cooldown: 4 },
    isBoss: true,
  },
  shadow: {
    id: "shadow",
    name: "Veiled Shade",
    image: eimg("shadow"),
    stats: { hp: 140, strength: 22, defense: 14, speed: 22, crit: 16, energy: 35 },
    ability: { name: "Tendril Lash", description: "Whips of shadow.", damageMultiplier: 1.7, cooldown: 3 },
  },
  "rotten-priest": {
    id: "rotten-priest",
    name: "Rotten Priest",
    image: eimg("priest"),
    stats: { hp: 180, strength: 26, defense: 18, speed: 16, crit: 12, energy: 40 },
    ability: { name: "Black Hymn", description: "An unholy chant.", damageMultiplier: 1.8, cooldown: 3 },
  },
};