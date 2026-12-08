export type ElementType = 'Fire' | 'Water' | 'Flora' | 'Volt' | 'Earth';

export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type ZoneId =
  | 'nallur'
  | 'library'
  | 'wilds'
  | 'lagoon'
  | 'casuarina'
  | 'fort';

export type BattleBackdropId = 'wilds' | 'lagoon' | 'fort';

export interface MoveDef {
  id: string;
  name: string;
  type: ElementType;
  power: number;
  accuracy: number;
  description: string;
}

export interface CreatureSpecies {
  id: string;
  dexNumber: number;
  name: string;
  tamilTitle: string;
  type: ElementType;
  habitat: string;
  lore: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  catchRate: number; // 0.25 to 0.72 base factor
  moves: string[];
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    outline: string;
  };
  isStarter?: boolean;
}

export interface CreatureInstance {
  uid: string;
  speciesId: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  xp: number;
  xpToNext: number;
  moves: string[];
}

export interface Inventory {
  palmOrb: number;
  goldOrb: number;
  nelliTonic: number;
  jaggeryElixir: number;
}

export interface PlayerProgress {
  party: CreatureInstance[];
  storage: CreatureInstance[];
  caughtSpecies: string[];
  seenSpecies: string[];
  rupees: number;
  inventory: Inventory;
  defeatedTrainers: string[];
  hasPalmyraBadge: boolean;
  battlesWon: number;
  startTimeMs: number;
  playerX: number;
  playerY: number;
  playerFacing: Direction;
}

export type TileKind =
  | 'red_earth'
  | 'limestone'
  | 'grass_short'
  | 'tall_grass'
  | 'coastal_reeds'
  | 'sand'
  | 'water_shallow'
  | 'water_deep'
  | 'causeway'
  | 'fort_stone'
  | 'fort_wall'
  | 'temple_wall'
  | 'palm_tree'
  | 'casuarina_tree'
  | 'banyan_tree'
  | 'temple_floor'
  | 'shrine'
  | 'bridge';

export interface LandmarkDef {
  id: string;
  name: string;
  subtitle: string;
  kind: 'gopuram' | 'library' | 'market' | 'lighthouse' | 'fort_gate' | 'catamaran' | 'shrine';
  tileX: number;
  tileY: number;
  widthTiles: number;
  heightTiles: number;
  zoneId: ZoneId;
}

export interface TrainerTeamMember {
  speciesId: string;
  level: number;
}

export interface NpcDef {
  id: string;
  name: string;
  role: 'healer' | 'merchant' | 'elder' | 'trainer' | 'champion';
  title: string;
  tileX: number;
  tileY: number;
  facing: Direction;
  zoneId: ZoneId;
  shirtColor: string;
  accentColor: string;
  dialogue: string;
  afterBattleDialogue?: string;
  rewardRupees?: number;
  team?: TrainerTeamMember[];
}

export interface ZoneDef {
  id: ZoneId;
  name: string;
  tamilName: string;
  subtitle: string;
  backdrop: BattleBackdropId;
  minLevel: number;
  maxLevel: number;
  encounters: Array<{ speciesId: string; weight: number }>;
}

export interface ActiveBattle {
  kind: 'wild' | 'trainer';
  zoneId: ZoneId;
  backdrop: BattleBackdropId;
  trainerId?: string;
  trainerName?: string;
  trainerTitle?: string;
  trainerRewardRupees?: number;
  isChampion?: boolean;
  enemyTeam: CreatureInstance[];
  enemyIndex: number;
}

export interface EndRunSnapshot {
  outcome: 'victory' | 'defeat';
  caughtCount: number;
  totalSpecies: number;
  battlesWon: number;
  rupees: number;
  elapsedSeconds: number;
  hasBadge: boolean;
}
