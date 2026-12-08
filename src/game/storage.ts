import { createCreatureInstance } from './battleEngine';
import { PLAYER_SPAWN, TILE_SIZE } from './worldMap';
import type { PlayerProgress } from './types';

const STORAGE_KEY = 'jaffna_pocket_save_v1';

export function createInitialProgress(starterSpeciesId = 'nallurix'): PlayerProgress {
  const starter = createCreatureInstance(starterSpeciesId, 5);
  return {
    party: [starter],
    storage: [],
    caughtSpecies: [starterSpeciesId],
    seenSpecies: [starterSpeciesId],
    rupees: 350,
    inventory: {
      palmOrb: 8,
      goldOrb: 2,
      nelliTonic: 4,
      jaggeryElixir: 1,
    },
    defeatedTrainers: [],
    hasPalmyraBadge: false,
    battlesWon: 0,
    startTimeMs: Date.now(),
    playerX: (PLAYER_SPAWN.tileX + 0.5) * TILE_SIZE,
    playerY: (PLAYER_SPAWN.tileY + 0.5) * TILE_SIZE,
    playerFacing: 'down',
  };
}

export function loadSavedProgress(): PlayerProgress | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerProgress;
    if (!parsed || !Array.isArray(parsed.party) || parsed.party.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearSavedProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
