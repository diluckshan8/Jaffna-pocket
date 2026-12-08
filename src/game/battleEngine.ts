import { CREATURE_SPECIES, MOVES } from './creatures';
import type { CreatureInstance, ElementType } from './types';

const EFFECTIVENESS: Record<ElementType, Partial<Record<ElementType, number>>> = {
  Fire: { Flora: 1.6, Water: 0.65, Earth: 0.65, Fire: 0.75 },
  Water: { Fire: 1.6, Earth: 1.6, Flora: 0.65, Volt: 0.65, Water: 0.75 },
  Flora: { Water: 1.6, Earth: 1.6, Fire: 0.65, Flora: 0.75 },
  Volt: { Water: 1.6, Earth: 0.65, Flora: 0.75, Volt: 0.75 },
  Earth: { Fire: 1.6, Volt: 1.6, Water: 0.65, Flora: 0.65 },
};

export function getTypeEffectiveness(
  moveType: ElementType,
  defenderType: ElementType
): number {
  return EFFECTIVENESS[moveType]?.[defenderType] ?? 1;
}

export function getEffectivenessLabel(
  multiplier: number
): 'SUPER' | 'WEAK' | null {
  if (multiplier >= 1.5) return 'SUPER';
  if (multiplier <= 0.7) return 'WEAK';
  return null;
}

export function computeStatsForLevel(speciesId: string, level: number): {
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  xpToNext: number;
} {
  const species = CREATURE_SPECIES[speciesId];
  if (!species) {
    throw new Error(`Unknown creature species: ${speciesId}`);
  }
  const lv = Math.max(1, Math.floor(level));
  return {
    maxHp: Math.round(species.baseHp * 0.55 + lv * 4.6 + 10),
    atk: Math.round(species.baseAtk * 0.35 + lv * 2.4 + 6),
    def: Math.round(species.baseDef * 0.35 + lv * 2.1 + 5),
    spd: Math.round(species.baseSpd * 0.35 + lv * 2.2 + 5),
    xpToNext: lv * 26 + 24,
  };
}

let uidCounter = 1;

export function createCreatureInstance(
  speciesId: string,
  level: number
): CreatureInstance {
  const species = CREATURE_SPECIES[speciesId];
  if (!species) {
    throw new Error(`Unknown creature species: ${speciesId}`);
  }
  const stats = computeStatsForLevel(speciesId, level);
  const unlockedMoveCount = Math.min(
    species.moves.length,
    Math.max(2, Math.floor((level + 1) / 2))
  );
  return {
    uid: `${speciesId}_${Date.now()}_${uidCounter++}`,
    speciesId,
    level,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    xp: 0,
    xpToNext: stats.xpToNext,
    moves: species.moves.slice(0, unlockedMoveCount),
  };
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
  isCrit: boolean;
  isStab: boolean;
}

export function calculateDamage(
  attacker: CreatureInstance,
  defender: CreatureInstance,
  moveId: string,
  rng: () => number = Math.random
): DamageResult {
  const move = MOVES[moveId] ?? MOVES.sand_dart;
  const attackerSpecies = CREATURE_SPECIES[attacker.speciesId];
  const defenderSpecies = CREATURE_SPECIES[defender.speciesId];

  const effectiveness = getTypeEffectiveness(move.type, defenderSpecies.type);
  const isStab = attackerSpecies.type === move.type;
  const isCrit = rng() < 0.08;
  const variance = 0.88 + rng() * 0.16;

  const levelScale = (2 * attacker.level) / 5 + 2;
  const raw =
    ((levelScale * move.power * (attacker.atk / Math.max(1, defender.def))) / 28 + 3) *
    (isStab ? 1.2 : 1) *
    effectiveness *
    (isCrit ? 1.45 : 1) *
    variance;

  return {
    damage: Math.max(2, Math.round(raw)),
    effectiveness,
    isCrit,
    isStab,
  };
}

export function calculateCatchChance(
  wildCreature: CreatureInstance,
  orbMultiplier: number
): number {
  const species = CREATURE_SPECIES[wildCreature.speciesId];
  const baseRate = species ? species.catchRate : 0.4;
  const hpRatio = Math.max(0.05, wildCreature.hp / Math.max(1, wildCreature.maxHp));
  const missingHpBonus = 1 - hpRatio * 0.72; // Full HP -> 0.28x, 10% HP -> 0.93x
  const chance = baseRate * (0.55 + missingHpBonus * 1.45) * orbMultiplier;
  return Math.min(0.95, Math.max(0.12, chance));
}

export function attemptCatch(
  wildCreature: CreatureInstance,
  orbMultiplier: number,
  rng: () => number = Math.random
): { caught: boolean; wobbles: number; chance: number } {
  const chance = calculateCatchChance(wildCreature, orbMultiplier);
  const roll = rng();
  if (roll <= chance) {
    return { caught: true, wobbles: 3, chance };
  }
  const closeness = (roll - chance) / Math.max(0.05, 1 - chance);
  const wobbles = closeness < 0.35 ? 2 : 1;
  return { caught: false, wobbles, chance };
}

export function awardExperience(
  creature: CreatureInstance,
  xpGain: number
): { updated: CreatureInstance; leveledUp: boolean; newLevel: number; newMoveName: string | null } {
  let current: CreatureInstance = { ...creature, xp: creature.xp + Math.max(1, Math.round(xpGain)) };
  let leveledUp = false;
  let newMoveName: string | null = null;
  const species = CREATURE_SPECIES[current.speciesId];

  while (current.xp >= current.xpToNext && current.level < 30) {
    current.xp -= current.xpToNext;
    current.level += 1;
    leveledUp = true;
    const oldMax = current.maxHp;
    const stats = computeStatsForLevel(current.speciesId, current.level);
    const hpGain = Math.max(1, stats.maxHp - oldMax);
    current = {
      ...current,
      maxHp: stats.maxHp,
      hp: Math.min(stats.maxHp, current.hp + hpGain),
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
      xpToNext: stats.xpToNext,
    };
    const desiredMoves = Math.min(
      species.moves.length,
      Math.max(2, Math.floor((current.level + 1) / 2))
    );
    if (desiredMoves > current.moves.length) {
      const addedId = species.moves[current.moves.length];
      if (addedId && !current.moves.includes(addedId)) {
        current = { ...current, moves: [...current.moves, addedId] };
        newMoveName = MOVES[addedId]?.name ?? null;
      }
    }
  }

  return {
    updated: current,
    leveledUp,
    newLevel: current.level,
    newMoveName,
  };
}

export function chooseEnemyMove(
  enemy: CreatureInstance,
  player: CreatureInstance,
  rng: () => number = Math.random
): string {
  const playerSpecies = CREATURE_SPECIES[player.speciesId];
  const scored = enemy.moves.map((moveId) => {
    const move = MOVES[moveId] ?? MOVES.sand_dart;
    const eff = getTypeEffectiveness(move.type, playerSpecies.type);
    return { moveId, score: move.power * eff * (0.85 + rng() * 0.3) };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.moveId ?? enemy.moves[0] ?? 'sand_dart';
}

export function hasUsablePartyMember(party: CreatureInstance[]): boolean {
  return party.some((c) => c.hp > 0);
}

export function getFirstAliveIndex(party: CreatureInstance[]): number {
  return party.findIndex((c) => c.hp > 0);
}

export function healParty(party: CreatureInstance[]): CreatureInstance[] {
  return party.map((c) => ({ ...c, hp: c.maxHp }));
}

export function calculateBattleReward(
  enemyLevel: number,
  isTrainer: boolean
): { xp: number; rupees: number } {
  const xp = Math.round(enemyLevel * (isTrainer ? 16 : 11) + 12);
  const rupees = Math.round(enemyLevel * (isTrainer ? 38 : 16) + (isTrainer ? 60 : 22));
  return { xp, rupees };
}
