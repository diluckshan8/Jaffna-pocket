import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENCOUNTER_TILES,
  MAP_COLS,
  MAP_ROWS,
  NPCS,
  PLAYER_SPAWN,
  TILE_SIZE,
  WORLD_GRID,
  findNearbyNpc,
  getTileAt,
  getZoneAtTile,
  isTileWalkable,
  isWorldPosWalkable,
  rollWildEncounter,
} from './worldMap';

test('Jaffna map dimensions match constants and player spawn is open (>= 2 tiles wide)', () => {
  assert.equal(WORLD_GRID.length, MAP_ROWS);
  assert.equal(WORLD_GRID[0].length, MAP_COLS);

  assert.equal(isTileWalkable(PLAYER_SPAWN.tileX, PLAYER_SPAWN.tileY), true);
  assert.equal(isTileWalkable(PLAYER_SPAWN.tileX + 1, PLAYER_SPAWN.tileY), true);
  assert.equal(isTileWalkable(PLAYER_SPAWN.tileX - 1, PLAYER_SPAWN.tileY), true);
  assert.equal(isTileWalkable(PLAYER_SPAWN.tileX, PLAYER_SPAWN.tileY + 1), true);

  const spawnPxX = (PLAYER_SPAWN.tileX + 0.5) * TILE_SIZE;
  const spawnPxY = (PLAYER_SPAWN.tileY + 0.5) * TILE_SIZE;
  assert.equal(isWorldPosWalkable(spawnPxX, spawnPxY), true);
});

test('solid tiles block movement and zones classify all six Jaffna regions', () => {
  assert.equal(isTileWalkable(0, 0), false); // perimeter palm tree
  assert.equal(isTileWalkable(21, 30), false); // deep lagoon water
  assert.equal(isTileWalkable(20, 6), false); // Nallur Gopuram footprint

  assert.equal(getZoneAtTile(21, 13), 'nallur');
  assert.equal(getZoneAtTile(8, 10), 'library');
  assert.equal(getZoneAtTile(34, 8), 'wilds');
  assert.equal(getZoneAtTile(22, 24), 'lagoon');
  assert.equal(getZoneAtTile(34, 21), 'casuarina');
  assert.equal(getZoneAtTile(7, 24), 'fort');
});

test('NPCs are approachable on adjacent walkable tiles and encounter tables produce valid levels', () => {
  for (const npc of NPCS) {
    const adjacentWalkable =
      isTileWalkable(npc.tileX, npc.tileY + 1) ||
      isTileWalkable(npc.tileX, npc.tileY - 1) ||
      isTileWalkable(npc.tileX + 1, npc.tileY) ||
      isTileWalkable(npc.tileX - 1, npc.tileY);
    assert.equal(adjacentWalkable, true, `NPC ${npc.id} should be reachable`);
  }

  const nearVelan = findNearbyNpc(19.5 * TILE_SIZE, 13.2 * TILE_SIZE);
  assert.equal(nearVelan?.id, 'elder_velan');

  assert.equal(ENCOUNTER_TILES.has(getTileAt(25, 17)), true);

  const encounter = rollWildEncounter('fort', () => 0.1);
  assert.ok(encounter.level >= 8 && encounter.level <= 11);
  assert.equal(typeof encounter.speciesId, 'string');
});
