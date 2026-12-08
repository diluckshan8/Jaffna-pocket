import type { LandmarkDef, NpcDef, TileKind, ZoneDef, ZoneId } from './types';

export const MAP_COLS = 44;
export const MAP_ROWS = 32;
export const TILE_SIZE = 48;

export const PLAYER_SPAWN = {
  tileX: 21,
  tileY: 13,
};

export const ZONES: Record<ZoneId, ZoneDef> = {
  nallur: {
    id: 'nallur',
    name: 'Nallur Courtyard',
    tamilName: 'Nallur Kovil',
    subtitle: 'Golden Gopuram & Temple Plaza',
    backdrop: 'wilds',
    minLevel: 3,
    maxLevel: 5,
    encounters: [
      { speciesId: 'nallurix', weight: 30 },
      { speciesId: 'palmyro', weight: 40 },
      { speciesId: 'banyant', weight: 30 },
    ],
  },
  library: {
    id: 'library',
    name: 'Jaffna Town & Library',
    tamilName: 'Yalpanam Noolagam',
    subtitle: 'White Domes & Chunnakam Market',
    backdrop: 'wilds',
    minLevel: 4,
    maxLevel: 6,
    encounters: [
      { speciesId: 'banyant', weight: 40 },
      { speciesId: 'palmyro', weight: 35 },
      { speciesId: 'chiliflare', weight: 25 },
    ],
  },
  wilds: {
    id: 'wilds',
    name: 'Palmyra Red-Earth Wilds',
    tamilName: 'Panai Semman',
    subtitle: 'Rustling Palmyra Groves & Irrigation Wells',
    backdrop: 'wilds',
    minLevel: 5,
    maxLevel: 8,
    encounters: [
      { speciesId: 'chiliflare', weight: 34 },
      { speciesId: 'palmyro', weight: 26 },
      { speciesId: 'thulafrog', weight: 24 },
      { speciesId: 'nallurix', weight: 16 },
    ],
  },
  lagoon: {
    id: 'lagoon',
    name: 'Jaffna Lagoon & Causeway',
    tamilName: 'Pannai Kadal',
    subtitle: 'Turquoise Shallows & Fishing Jetty',
    backdrop: 'lagoon',
    minLevel: 6,
    maxLevel: 9,
    encounters: [
      { speciesId: 'lagoona', weight: 36 },
      { speciesId: 'thulafrog', weight: 28 },
      { speciesId: 'sanguvolt', weight: 36 },
    ],
  },
  casuarina: {
    id: 'casuarina',
    name: 'Casuarina Beach & Lighthouse',
    tamilName: 'Karainagar Shore',
    subtitle: 'Coral Sands & Point Pedro Beacon',
    backdrop: 'lagoon',
    minLevel: 7,
    maxLevel: 10,
    encounters: [
      { speciesId: 'palkray', weight: 42 },
      { speciesId: 'sanguvolt', weight: 30 },
      { speciesId: 'lagoona', weight: 28 },
    ],
  },
  fort: {
    id: 'fort',
    name: 'Jaffna Dutch Fort',
    tamilName: 'Yalpanam Kottai',
    subtitle: 'Coral-Stone Bastion & Champion Arena',
    backdrop: 'fort',
    minLevel: 8,
    maxLevel: 11,
    encounters: [
      { speciesId: 'koralith', weight: 52 },
      { speciesId: 'sanguvolt', weight: 28 },
      { speciesId: 'gopurax', weight: 20 },
    ],
  },
};

export const LANDMARKS: LandmarkDef[] = [
  {
    id: 'nallur_gopuram',
    name: 'Nallur Kandaswamy Temple',
    subtitle: 'Golden Gopuram',
    kind: 'gopuram',
    tileX: 19,
    tileY: 5,
    widthTiles: 5,
    heightTiles: 5,
    zoneId: 'nallur',
  },
  {
    id: 'kovil_shrine',
    name: 'Nallur Healing Shrine',
    subtitle: 'Press E to Heal Party',
    kind: 'shrine',
    tileX: 25,
    tileY: 11,
    widthTiles: 2,
    heightTiles: 2,
    zoneId: 'nallur',
  },
  {
    id: 'jaffna_library',
    name: 'Jaffna Public Library',
    subtitle: 'Heritage Domes',
    kind: 'library',
    tileX: 5,
    tileY: 4,
    widthTiles: 6,
    heightTiles: 4,
    zoneId: 'library',
  },
  {
    id: 'chunnakam_market',
    name: 'Chunnakam Market Stall',
    subtitle: 'Orbs & Nelli Tonics',
    kind: 'market',
    tileX: 12,
    tileY: 9,
    widthTiles: 3,
    heightTiles: 2,
    zoneId: 'library',
  },
  {
    id: 'fort_gate',
    name: 'Jaffna Dutch Fort',
    subtitle: 'Star-Bastion Gate',
    kind: 'fort_gate',
    tileX: 5,
    tileY: 20,
    widthTiles: 5,
    heightTiles: 3,
    zoneId: 'fort',
  },
  {
    id: 'lagoon_catamaran',
    name: 'Pannai Catamaran',
    subtitle: 'Lagoon Jetty',
    kind: 'catamaran',
    tileX: 24,
    tileY: 27,
    widthTiles: 3,
    heightTiles: 2,
    zoneId: 'lagoon',
  },
  {
    id: 'pedro_lighthouse',
    name: 'Point Pedro Lighthouse',
    subtitle: 'Northern Beacon',
    kind: 'lighthouse',
    tileX: 38,
    tileY: 20,
    widthTiles: 3,
    heightTiles: 4,
    zoneId: 'casuarina',
  },
];

export const NPCS: NpcDef[] = [
  {
    id: 'elder_velan',
    name: 'Elder Velan',
    role: 'elder',
    title: 'Nallur Chronicler',
    tileX: 19,
    tileY: 12,
    facing: 'down',
    zoneId: 'nallur',
    shirtColor: '#f5efe1',
    accentColor: '#c9511f',
    dialogue:
      'Vanakkam, young traveler! Walk through rustling Palmyra grass to meet wild Yalpanam creatures, heal anytime at the Nallur Shrine to the east, and challenge Fort Warden Kavitha in the southwest Dutch Fort!',
  },
  {
    id: 'shrine_keeper',
    name: 'Kovil Bell Shrine',
    role: 'healer',
    title: 'Temple Sanctuary',
    tileX: 25,
    tileY: 13,
    facing: 'down',
    zoneId: 'nallur',
    shirtColor: '#e8a92b',
    accentColor: '#9e2618',
    dialogue:
      'The golden temple bell resonates softly across Nallur Courtyard. Your entire party is fully restored to peak health!',
  },
  {
    id: 'amma_rani',
    name: 'Amma Rani',
    role: 'merchant',
    title: 'Chunnakam Market',
    tileX: 13,
    tileY: 11,
    facing: 'down',
    zoneId: 'library',
    shirtColor: '#b83254',
    accentColor: '#f5c242',
    dialogue:
      'Fresh woven Palm Orbs and cool Nelli Tonics from Chunnakam! Stock up before heading toward the Lagoon or Jaffna Fort.',
  },
  {
    id: 'scholar_meena',
    name: 'Scholar Meena',
    role: 'trainer',
    title: 'Library Researcher',
    tileX: 8,
    tileY: 10,
    facing: 'down',
    zoneId: 'library',
    shirtColor: '#24667a',
    accentColor: '#e5b842',
    dialogue:
      'I study native flora around the Jaffna Public Library. Show me how well your partner handles a friendly Library duel!',
    afterBattleDialogue:
      'Splendid strategy! Tip: Water and Flora moves shine against Koralith inside Jaffna Fort.',
    rewardRupees: 220,
    team: [
      { speciesId: 'banyant', level: 5 },
      { speciesId: 'chiliflare', level: 6 },
    ],
  },
  {
    id: 'fisherman_siva',
    name: 'Fisherman Siva',
    role: 'trainer',
    title: 'Lagoon Captain',
    tileX: 22,
    tileY: 24,
    facing: 'up',
    zoneId: 'lagoon',
    shirtColor: '#1d758c',
    accentColor: '#f2e8cf',
    dialogue:
      'The Pannai tide is crisp today! My lagoon team loves a challenge—ready to test your sea legs?',
    afterBattleDialogue:
      'You ride the monsoon breeze like a true northern captain! Look for Palkray east at Casuarina Beach.',
    rewardRupees: 310,
    team: [
      { speciesId: 'thulafrog', level: 7 },
      { speciesId: 'sanguvolt', level: 8 },
    ],
  },
  {
    id: 'warden_kavitha',
    name: 'Warden Kavitha',
    role: 'champion',
    title: 'Jaffna Fort Champion',
    tileX: 7,
    tileY: 25,
    facing: 'up',
    zoneId: 'fort',
    shirtColor: '#9e2a1f',
    accentColor: '#f5be36',
    dialogue:
      'Welcome to the coral bastions of Jaffna Fort! Defeat my peninsula guardians and claim the Palmyra Crown Badge!',
    afterBattleDialogue:
      'Magnificent! The Palmyra Crown Badge shines brightly on your journey across Yalpanam.',
    rewardRupees: 600,
    team: [
      { speciesId: 'koralith', level: 9 },
      { speciesId: 'sanguvolt', level: 9 },
      { speciesId: 'gopurax', level: 10 },
    ],
  },
];

const SOLID_TILES = new Set<TileKind>([
  'water_deep',
  'fort_wall',
  'temple_wall',
  'palm_tree',
  'casuarina_tree',
  'banyan_tree',
  'shrine',
]);

export const ENCOUNTER_TILES = new Set<TileKind>(['tall_grass', 'coastal_reeds']);

function createJaffnaGrid(): TileKind[][] {
  const grid: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => 'grass_short' as TileKind)
  );

  const fillRect = (
    x0: number,
    y0: number,
    w: number,
    h: number,
    tile: TileKind
  ) => {
    for (let y = Math.max(0, y0); y < Math.min(MAP_ROWS, y0 + h); y++) {
      for (let x = Math.max(0, x0); x < Math.min(MAP_COLS, x0 + w); x++) {
        grid[y][x] = tile;
      }
    }
  };

  // Outer perimeter sea / Palmyra border
  fillRect(0, 0, MAP_COLS, 2, 'palm_tree');
  fillRect(0, 0, 2, MAP_ROWS, 'palm_tree');
  fillRect(MAP_COLS - 2, 0, 2, MAP_ROWS, 'water_deep');

  // Southern Jaffna Lagoon & Eastern Palk Strait
  fillRect(0, 26, MAP_COLS, 6, 'water_deep');
  fillRect(14, 24, 16, 3, 'water_shallow');
  fillRect(28, 23, 14, 4, 'sand');
  fillRect(39, 15, 3, 12, 'water_shallow');
  fillRect(40, 12, 4, 20, 'water_deep');

  // Casuarina Beach golden coral sands (Southeast)
  fillRect(30, 17, 10, 9, 'sand');
  fillRect(31, 22, 6, 3, 'coastal_reeds');
  fillRect(34, 18, 4, 3, 'coastal_reeds');

  // Casuarina pine clusters along eastern beach
  const casuarinaSpots = [
    [30, 17], [31, 17], [35, 17], [36, 17], [37, 17],
    [30, 25], [32, 25], [36, 25], [38, 25],
  ];
  for (const [cx, cy] of casuarinaSpots) {
    grid[cy][cx] = 'casuarina_tree';
  }

  // Palmyra Red-Earth Wilds (Northeast)
  fillRect(28, 2, 13, 15, 'red_earth');
  fillRect(29, 3, 5, 4, 'tall_grass');
  fillRect(35, 4, 4, 5, 'tall_grass');
  fillRect(30, 10, 6, 4, 'tall_grass');
  fillRect(37, 11, 3, 4, 'tall_grass');
  // Natural clear red-earth trails cutting through Wilds
  fillRect(28, 8, 11, 2, 'red_earth');
  fillRect(33, 2, 2, 16, 'red_earth');

  // Nallur Courtyard (Central Hub)
  fillRect(16, 4, 12, 12, 'limestone');
  fillRect(18, 5, 7, 6, 'temple_floor');
  // Red-white Nallur ceremonial perimeter walls with wide south/east/west gates
  for (let x = 16; x <= 27; x++) {
    grid[4][x] = 'temple_wall';
  }
  for (let y = 4; y <= 14; y++) {
    if (y < 10 || y > 13) {
      grid[y][16] = 'temple_wall';
      grid[y][27] = 'temple_wall';
    }
  }
  // Nallur Temple gopuram footprint solid block
  fillRect(19, 5, 5, 5, 'temple_wall');
  // Nallur Healing Shrine base
  fillRect(25, 11, 2, 2, 'shrine');
  // Nallur starter meadow patches just south-east and south-west of courtyard
  fillRect(23, 16, 5, 3, 'tall_grass');
  fillRect(15, 16, 4, 3, 'tall_grass');

  // Jaffna Town & Public Library (Northwest)
  fillRect(3, 3, 13, 11, 'limestone');
  fillRect(5, 4, 6, 4, 'temple_wall'); // Library building footprint
  fillRect(12, 9, 3, 2, 'temple_wall'); // Chunnakam market stall footprint
  // Library gardens
  fillRect(3, 9, 4, 4, 'tall_grass');
  fillRect(3, 14, 9, 3, 'tall_grass');
  grid[8][4] = 'banyan_tree';
  grid[8][11] = 'banyan_tree';
  grid[3][4] = 'banyan_tree';
  grid[3][12] = 'banyan_tree';

  // Main Jaffna Red-Earth Road Network connecting every landmark (>= 2 tiles wide!)
  // Central N-S avenue from Nallur down to Lagoon Causeway
  fillRect(20, 11, 3, 13, 'red_earth');
  // Pannai Lagoon Causeway & Jetty
  fillRect(20, 23, 4, 4, 'causeway');
  fillRect(16, 22, 14, 2, 'red_earth');
  // East-West Jaffna Main Road connecting Library -> Nallur -> Palmyra Wilds -> Casuarina
  fillRect(6, 12, 32, 2, 'red_earth');
  // West avenue south to Jaffna Fort
  fillRect(11, 13, 3, 9, 'red_earth');
  fillRect(11, 19, 10, 2, 'red_earth');
  // East avenue south from Palmyra Wilds to Casuarina Beach & Lighthouse
  fillRect(32, 13, 3, 10, 'red_earth');

  // Lagoon coastal reeds around Pannai shore
  fillRect(15, 23, 4, 2, 'coastal_reeds');
  fillRect(25, 22, 4, 2, 'coastal_reeds');

  // Jaffna Dutch Fort (Southwest Star Bastion)
  fillRect(2, 19, 11, 10, 'water_deep'); // Fort moat
  fillRect(3, 20, 9, 8, 'fort_wall'); // Coral-stone ramparts
  fillRect(4, 21, 7, 6, 'fort_stone'); // Inner fort courtyard
  // Fort northern arched gate + moat bridge (2 tiles wide)
  fillRect(7, 19, 2, 3, 'bridge');
  fillRect(7, 18, 6, 2, 'red_earth'); // Approach road to bridge
  // Inner fort tall grass pockets (Koralith & rare Gopurax)
  fillRect(4, 21, 2, 3, 'tall_grass');
  fillRect(9, 21, 2, 3, 'tall_grass');

  // Point Pedro Lighthouse footprint solid
  fillRect(38, 20, 3, 3, 'fort_wall');

  // Scattered iconic Palmyra palms framing roads without blocking paths
  const palmSpots = [
    [15, 5], [15, 8], [28, 3], [28, 6], [29, 14], [38, 3], [39, 7], [38, 10],
    [14, 15], [27, 15], [19, 19], [25, 19], [29, 20], [14, 21], [3, 17], [15, 20],
  ];
  for (const [px, py] of palmSpots) {
    if (grid[py]?.[px] === 'grass_short' || grid[py]?.[px] === 'red_earth') {
      // Keep roads clear
      if (px === 20 || px === 21 || px === 22 || py === 12 || py === 13) continue;
      grid[py][px] = 'palm_tree';
    }
  }

  return grid;
}

export const WORLD_GRID: TileKind[][] = createJaffnaGrid();

export function getTileAt(tileX: number, tileY: number): TileKind {
  if (tileX < 0 || tileY < 0 || tileX >= MAP_COLS || tileY >= MAP_ROWS) {
    return 'water_deep';
  }
  return WORLD_GRID[tileY][tileX];
}

export function isTileWalkable(tileX: number, tileY: number): boolean {
  if (tileX < 0 || tileY < 0 || tileX >= MAP_COLS || tileY >= MAP_ROWS) {
    return false;
  }
  const tile = WORLD_GRID[tileY][tileX];
  if (SOLID_TILES.has(tile)) return false;
  // Block NPC tiles so player cannot overlap NPC sprite
  for (const npc of NPCS) {
    if (npc.tileX === tileX && npc.tileY === tileY) {
      return false;
    }
  }
  return true;
}

export function isWorldPosWalkable(worldX: number, worldY: number, radius = 14): boolean {
  const samplePoints = [
    [worldX - radius, worldY - radius * 0.5],
    [worldX + radius, worldY - radius * 0.5],
    [worldX - radius, worldY + radius * 0.75],
    [worldX + radius, worldY + radius * 0.75],
  ];
  for (const [sx, sy] of samplePoints) {
    const tx = Math.floor(sx / TILE_SIZE);
    const ty = Math.floor(sy / TILE_SIZE);
    if (!isTileWalkable(tx, ty)) return false;
  }
  return true;
}

export function getZoneAtTile(tileX: number, tileY: number): ZoneId {
  if (tileX <= 13 && tileY >= 18) return 'fort';
  if (tileX <= 15 && tileY < 18) return 'library';
  if (tileX >= 29 && tileY >= 17) return 'casuarina';
  if (tileY >= 20 && tileX > 13 && tileX < 29) return 'lagoon';
  if (tileX >= 28 && tileY < 17) return 'wilds';
  return 'nallur';
}

export function findNearbyNpc(worldX: number, worldY: number, maxDistTiles = 1.65): NpcDef | null {
  let closest: NpcDef | null = null;
  let bestDist = maxDistTiles * TILE_SIZE;
  for (const npc of NPCS) {
    const nx = (npc.tileX + 0.5) * TILE_SIZE;
    const ny = (npc.tileY + 0.5) * TILE_SIZE;
    const d = Math.hypot(worldX - nx, worldY - ny);
    if (d <= bestDist) {
      bestDist = d;
      closest = npc;
    }
  }
  return closest;
}

export function rollWildEncounter(
  zoneId: ZoneId,
  rng: () => number = Math.random
): { speciesId: string; level: number } {
  const zone = ZONES[zoneId];
  const totalWeight = zone.encounters.reduce((sum, e) => sum + e.weight, 0);
  let pick = rng() * totalWeight;
  let chosen = zone.encounters[0].speciesId;
  for (const entry of zone.encounters) {
    pick -= entry.weight;
    if (pick <= 0) {
      chosen = entry.speciesId;
      break;
    }
  }
  const levelSpan = zone.maxLevel - zone.minLevel + 1;
  const level = zone.minLevel + Math.floor(rng() * levelSpan);
  return { speciesId: chosen, level };
}
