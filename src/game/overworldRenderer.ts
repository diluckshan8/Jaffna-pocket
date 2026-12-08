import {
  LANDMARKS,
  MAP_COLS,
  MAP_ROWS,
  NPCS,
  TILE_SIZE,
  WORLD_GRID,
} from './worldMap';
import type { Direction, LandmarkDef, NpcDef, TileKind } from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'dust' | 'grass' | 'sparkle' | 'pollen';
}

const PARTICLE_POOL_SIZE = 120;

export class OverworldRenderer {
  private particles: Particle[];
  private particleCursor = 0;
  private groundCache: HTMLCanvasElement | null = null;

  constructor() {
    this.particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 3,
      color: '#f5d27a',
      kind: 'pollen',
    }));

    // Seed ambient golden coastal pollen / firefly motes
    for (let i = 0; i < 24; i++) {
      this.spawnParticle(
        Math.random() * MAP_COLS * TILE_SIZE,
        Math.random() * MAP_ROWS * TILE_SIZE,
        (Math.random() - 0.5) * 14,
        -6 - Math.random() * 10,
        2.5 + Math.random() * 3,
        2.5 + Math.random() * 2,
        'rgba(255, 241, 184, 0.72)',
        'pollen'
      );
    }

    this.buildStaticGroundCache();
  }

  private buildStaticGroundCache(): void {
    if (typeof document === 'undefined') return;
    const off = document.createElement('canvas');
    off.width = MAP_COLS * TILE_SIZE;
    off.height = MAP_ROWS * TILE_SIZE;
    const octx = off.getContext('2d');
    if (!octx) return;

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        this.drawTile(octx, WORLD_GRID[row][col], col, row, 0);
      }
    }
    this.groundCache = off;
  }

  public spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    size: number,
    color: string,
    kind: Particle['kind']
  ): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.size = size;
    p.color = color;
    p.kind = kind;
  }

  public spawnFootstep(x: number, y: number, inGrass: boolean): void {
    const count = inGrass ? 5 : 3;
    for (let i = 0; i < count; i++) {
      this.spawnParticle(
        x + (Math.random() - 0.5) * 14,
        y + 10 + (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 32,
        -12 - Math.random() * 22,
        0.35 + Math.random() * 0.2,
        inGrass ? 3.5 : 3,
        inGrass ? '#4d9e48' : '#d68c5e',
        inGrass ? 'grass' : 'dust'
      );
    }
  }

  public spawnShrineBurst(x: number, y: number): void {
    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20;
      const spd = 25 + Math.random() * 45;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 16,
        0.7 + Math.random() * 0.35,
        4.5,
        i % 2 === 0 ? '#ffd65c' : '#fff7d6',
        'sparkle'
      );
    }
  }

  public updateParticles(dt: number, camX: number, camY: number, viewW: number, viewH: number): void {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        if (p.kind === 'pollen') {
          p.x = camX + Math.random() * viewW;
          p.y = camY + Math.random() * viewH;
          p.life = 3 + Math.random() * 3;
          p.maxLife = p.life;
        } else {
          p.active = false;
        }
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'grass' || p.kind === 'dust') {
        p.vx *= 0.92;
        p.vy += 40 * dt;
      }
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    timeSec: number,
    player: {
      x: number;
      y: number;
      facing: Direction;
      walkDist: number;
      isMoving: boolean;
    },
    nearbyNpcId: string | null,
    defeatedTrainers: Set<string>,
    camX: number,
    camY: number
  ): void {
    ctx.save();
    ctx.fillStyle = '#156a82';
    ctx.fillRect(0, 0, viewW, viewH);

    const rcX = Math.round(camX);
    const rcY = Math.round(camY);

    // 1. Blit pre-rendered static Jaffna ground canvas in a single drawImage call
    if (this.groundCache) {
      const sx = Math.max(0, rcX);
      const sy = Math.max(0, rcY);
      const sw = Math.min(this.groundCache.width - sx, viewW);
      const sh = Math.min(this.groundCache.height - sy, viewH);
      if (sw > 0 && sh > 0) {
        ctx.drawImage(this.groundCache, sx, sy, sw, sh, sx - rcX, sy - rcY, sw, sh);
      }
    }

    ctx.translate(-rcX, -rcY);

    const startCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
    const endCol = Math.min(MAP_COLS - 1, Math.ceil((camX + viewW) / TILE_SIZE) + 1);
    const startRow = Math.max(0, Math.floor(camY / TILE_SIZE) - 1);
    const endRow = Math.min(MAP_ROWS - 1, Math.ceil((camY + viewH) / TILE_SIZE) + 2);

    // Redraw only animated tiles (tall grass, reeds, water ripples)
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const t = WORLD_GRID[row][col];
        if (
          !this.groundCache ||
          t === 'tall_grass' ||
          t === 'coastal_reeds' ||
          t === 'water_shallow' ||
          t === 'water_deep'
        ) {
          this.drawTile(ctx, t, col, row, timeSec);
        }
      }
    }

    // 2. Iconic Landmarks (frustum-culled to camera viewport with generous margin)
    for (const lm of LANDMARKS) {
      const lx = lm.tileX * TILE_SIZE;
      const ly = lm.tileY * TILE_SIZE;
      const lw = lm.widthTiles * TILE_SIZE;
      const lh = lm.heightTiles * TILE_SIZE;
      if (
        lx + lw + 140 < camX ||
        lx - 140 > camX + viewW ||
        ly + lh + 220 < camY ||
        ly - 220 > camY + viewH
      ) {
        continue;
      }
      this.drawLandmark(ctx, lm, timeSec);
    }

    // 3. Y-sorted entities: Trees, NPCs, and Player
    const drawList: Array<{ y: number; draw: () => void }> = [];

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const tile = WORLD_GRID[row][col];
        if (tile === 'palm_tree' || tile === 'casuarina_tree' || tile === 'banyan_tree') {
          const ty = (row + 0.85) * TILE_SIZE;
          drawList.push({
            y: ty,
            draw: () => this.drawTree(ctx, tile, col, row, timeSec),
          });
        }
      }
    }

    for (const npc of NPCS) {
      const ny = (npc.tileY + 0.5) * TILE_SIZE;
      drawList.push({
        y: ny,
        draw: () =>
          this.drawNpc(
            ctx,
            npc,
            timeSec,
            npc.id === nearbyNpcId,
            defeatedTrainers.has(npc.id)
          ),
      });
    }

    drawList.push({
      y: player.y,
      draw: () =>
        this.drawPlayer(
          ctx,
          player.x,
          player.y,
          player.facing,
          player.walkDist,
          player.isMoving
        ),
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) {
      item.draw();
    }

    // 4. Particles (dust, grass blades, shrine sparkles, golden Jaffna pollen)
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = p.kind === 'pollen' ? alpha * 0.65 : alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (p.kind === 'pollen' ? 1 : 0.6 + alpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  private drawTile(
    ctx: CanvasRenderingContext2D,
    tile: TileKind,
    col: number,
    row: number,
    timeSec: number
  ): void {
    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;
    const hash = ((col * 37 + row * 17) & 7) / 7;

    switch (tile) {
      case 'red_earth': {
        ctx.fillStyle = hash > 0.5 ? '#c66742' : '#bc5f3b';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        // Subtle warm soil grain pebbles
        ctx.fillStyle = 'rgba(130, 52, 24, 0.22)';
        ctx.fillRect(x + 8 + hash * 12, y + 10, 5, 3);
        ctx.fillRect(x + 28, y + 30 - hash * 8, 6, 3);
        ctx.fillStyle = 'rgba(246, 189, 134, 0.16)';
        ctx.fillRect(x + 18, y + 22, 4, 2);
        break;
      }
      case 'limestone': {
        ctx.fillStyle = (col + row) % 2 === 0 ? '#ede3cf' : '#e5d9c2';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(150, 126, 94, 0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        break;
      }
      case 'temple_floor': {
        ctx.fillStyle = (col + row) % 2 === 0 ? '#f4e8cd' : '#ebd9b5';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(196, 92, 38, 0.14)';
        ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        break;
      }
      case 'grass_short':
      case 'palm_tree':
      case 'banyan_tree': {
        ctx.fillStyle = hash > 0.45 ? '#6da049' : '#659643';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        // Little warm earth flecks & grass tufts
        ctx.fillStyle = '#538236';
        ctx.fillRect(x + 10 + hash * 8, y + 14, 3, 6);
        ctx.fillRect(x + 30, y + 28, 3, 5);
        break;
      }
      case 'tall_grass': {
        ctx.fillStyle = '#55873a';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        const sway = Math.sin(timeSec * 3 + col * 0.7 + row * 0.5) * 3;
        for (let b = 0; b < 5; b++) {
          const bx = x + 6 + b * 9;
          const by = y + 36 + (b % 2) * 5;
          ctx.strokeStyle = b % 2 === 0 ? '#2f6b29' : '#85bd52';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx + sway, by - 14, bx + sway * 1.4, by - 22);
          ctx.stroke();
        }
        // Subtle wild flower dot
        if ((col + row) % 3 === 0) {
          ctx.fillStyle = '#f5c749';
          ctx.beginPath();
          ctx.arc(x + 24 + sway * 0.6, y + 18, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'coastal_reeds': {
        ctx.fillStyle = '#dfd0a5';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        const sway = Math.sin(timeSec * 3.4 + col * 0.8) * 3.5;
        for (let b = 0; b < 5; b++) {
          const bx = x + 7 + b * 8.5;
          const by = y + 38;
          ctx.strokeStyle = b % 2 === 0 ? '#287d6d' : '#4aa687';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx + sway, by - 14, bx + sway * 1.5, by - 23);
          ctx.stroke();
        }
        break;
      }
      case 'sand':
      case 'casuarina_tree': {
        ctx.fillStyle = hash > 0.5 ? '#f1e2bd' : '#ead9b0';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(189, 156, 102, 0.25)';
        ctx.fillRect(x + 12, y + 18, 6, 2);
        ctx.fillRect(x + 30, y + 34, 5, 2);
        break;
      }
      case 'water_shallow': {
        ctx.fillStyle = '#3ab0be';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        const wave = Math.sin(timeSec * 2.6 + col * 0.9 + row * 0.6) * 4;
        ctx.strokeStyle = 'rgba(225, 252, 255, 0.52)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 8 + wave, y + 16);
        ctx.lineTo(x + 26 + wave, y + 16);
        ctx.moveTo(x + 18 - wave, y + 34);
        ctx.lineTo(x + 38 - wave, y + 34);
        ctx.stroke();
        break;
      }
      case 'water_deep': {
        ctx.fillStyle = '#146f87';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        const wave = Math.sin(timeSec * 2.1 + col * 0.7 + row * 0.9) * 5;
        ctx.strokeStyle = 'rgba(128, 224, 236, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 6 + wave, y + 18);
        ctx.lineTo(x + 24 + wave, y + 18);
        ctx.moveTo(x + 20 - wave, y + 36);
        ctx.lineTo(x + 40 - wave, y + 36);
        ctx.stroke();
        break;
      }
      case 'causeway': {
        ctx.fillStyle = '#b9a892';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#998772';
        ctx.fillRect(x, y, 4, TILE_SIZE);
        ctx.fillRect(x + TILE_SIZE - 4, y, 4, TILE_SIZE);
        ctx.strokeStyle = 'rgba(70, 56, 44, 0.2)';
        ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        break;
      }
      case 'bridge': {
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = '#5c3b22';
        ctx.lineWidth = 2;
        for (let plank = 0; plank < 4; plank++) {
          ctx.beginPath();
          ctx.moveTo(x, y + plank * 12);
          ctx.lineTo(x + TILE_SIZE, y + plank * 12);
          ctx.stroke();
        }
        break;
      }
      case 'fort_stone': {
        ctx.fillStyle = (col + row) % 2 === 0 ? '#cfc0a5' : '#c5b497';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(92, 74, 52, 0.25)';
        ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        break;
      }
      case 'fort_wall': {
        ctx.fillStyle = '#968267';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#b5a184';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 12);
        ctx.fillStyle = '#6e5c45';
        ctx.fillRect(x, y + TILE_SIZE - 10, TILE_SIZE, 10);
        // Coral moss fleck
        if ((col + row) % 3 === 0) {
          ctx.fillStyle = '#588248';
          ctx.fillRect(x + 8, y + 8, 9, 5);
        }
        break;
      }
      case 'temple_wall': {
        // Iconic Jaffna Nallur red-and-white vertical ceremonial stripes
        ctx.fillStyle = '#f6f0e4';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#b93822';
        ctx.fillRect(x + 8, y, 10, TILE_SIZE);
        ctx.fillRect(x + 30, y, 10, TILE_SIZE);
        ctx.fillStyle = '#d9b56a';
        ctx.fillRect(x, y, TILE_SIZE, 5);
        ctx.fillStyle = 'rgba(42, 22, 12, 0.22)';
        ctx.fillRect(x, y + TILE_SIZE - 6, TILE_SIZE, 6);
        break;
      }
      case 'shrine': {
        ctx.fillStyle = '#ede3cf';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        break;
      }
    }
  }

  private drawTree(
    ctx: CanvasRenderingContext2D,
    kind: TileKind,
    col: number,
    row: number,
    timeSec: number
  ): void {
    const cx = (col + 0.5) * TILE_SIZE;
    const baseY = (row + 0.85) * TILE_SIZE;
    const sway = Math.sin(timeSec * 2 + col * 0.8 + row * 0.5) * 4;

    // Ground shadow
    ctx.fillStyle = 'rgba(30, 22, 12, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx + 5, baseY + 2, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (kind === 'palm_tree') {
      // Iconic tall dark-trunked Jaffna Palmyra palm
      ctx.strokeStyle = '#473325';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.quadraticCurveTo(cx + sway * 0.35, baseY - 22, cx + sway * 0.7, baseY - 46);
      ctx.stroke();

      // Trunk ring bands
      ctx.strokeStyle = '#634836';
      ctx.lineWidth = 1.5;
      for (let r = 1; r <= 5; r++) {
        const ry = baseY - r * 7.5;
        ctx.beginPath();
        ctx.moveTo(cx - 3.5 + sway * 0.1 * r, ry);
        ctx.lineTo(cx + 3.5 + sway * 0.1 * r, ry);
        ctx.stroke();
      }

      // Radiating Palmyra fan fronds
      const crownX = cx + sway * 0.7;
      const crownY = baseY - 48;
      const fronds = 8;
      for (let i = 0; i < fronds; i++) {
        const a = (Math.PI * 2 * i) / fronds + Math.sin(timeSec * 1.5 + col) * 0.06;
        const fx = crownX + Math.cos(a) * 21;
        const fy = crownY + Math.sin(a) * 16;
        ctx.strokeStyle = i % 2 === 0 ? '#2b6b34' : '#3d8541';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(crownX, crownY);
        ctx.lineTo(fx, fy);
        ctx.stroke();
      }
      // Palmyra dark-purple fruit cluster (Nungu)
      ctx.fillStyle = '#3c2536';
      ctx.beginPath();
      ctx.arc(crownX - 4, crownY + 5, 4, 0, Math.PI * 2);
      ctx.arc(crownX + 4, crownY + 5, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'casuarina_tree') {
      // Slender wispy coastal Casuarina pine
      ctx.strokeStyle = '#5e4938';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx + sway * 0.5, baseY - 40);
      ctx.stroke();

      for (let tier = 0; tier < 3; tier++) {
        const ty = baseY - 18 - tier * 12;
        const radius = 16 - tier * 3.5;
        ctx.fillStyle = tier % 2 === 0 ? '#2f6e52' : '#408a67';
        ctx.beginPath();
        ctx.arc(cx + sway * (0.2 + tier * 0.15), ty, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Lush Banyan tree with aerial roots
      ctx.fillStyle = '#5c3f29';
      ctx.fillRect(cx - 7, baseY - 22, 14, 22);
      ctx.strokeStyle = '#735137';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 12, baseY - 18);
      ctx.lineTo(cx - 10, baseY);
      ctx.moveTo(cx + 12, baseY - 18);
      ctx.lineTo(cx + 10, baseY);
      ctx.stroke();

      ctx.fillStyle = '#256134';
      ctx.beginPath();
      ctx.arc(cx, baseY - 30, 22, 0, Math.PI * 2);
      ctx.arc(cx - 13, baseY - 24, 14, 0, Math.PI * 2);
      ctx.arc(cx + 13, baseY - 24, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3c8549';
      ctx.beginPath();
      ctx.arc(cx - 4, baseY - 34, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawLandmark(
    ctx: CanvasRenderingContext2D,
    lm: LandmarkDef,
    timeSec: number
  ): void {
    const x = lm.tileX * TILE_SIZE;
    const y = lm.tileY * TILE_SIZE;
    const w = lm.widthTiles * TILE_SIZE;
    const h = lm.heightTiles * TILE_SIZE;

    if (lm.kind === 'gopuram') {
      // Iconic Golden Nallur Kandaswamy Temple Gopuram
      ctx.fillStyle = 'rgba(35, 18, 8, 0.25)';
      ctx.fillRect(x + 8, y + 12, w, h);

      // Base red-white sanctuary walls
      ctx.fillStyle = '#f5ecda';
      ctx.fillRect(x, y + h - 78, w, 78);
      ctx.fillStyle = '#bd3722';
      for (let sx = 12; sx < w - 12; sx += 26) {
        ctx.fillRect(x + sx, y + h - 78, 12, 78);
      }

      // Stepped Golden Gopuram Tower (5 ornate saffron/gold tiers)
      for (let tier = 0; tier < 5; tier++) {
        const inset = tier * 18;
        const tw = w - inset * 2;
        const ty = y + h - 98 - tier * 24;
        ctx.fillStyle = tier % 2 === 0 ? '#d98f16' : '#e9ad29';
        ctx.fillRect(x + inset, ty, tw, 24);
        ctx.strokeStyle = '#754107';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + inset, ty, tw, 24);
        // Sculpted golden niches
        ctx.fillStyle = '#fce086';
        for (let nx = inset + 12; nx < w - inset - 12; nx += 20) {
          ctx.fillRect(x + nx, ty + 6, 8, 12);
        }
      }
      // Golden Kalasam finials at top
      const topY = y + h - 208;
      ctx.fillStyle = '#ffe27a';
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.arc(x + w / 2 + k * 14, topY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Grand temple doorway
      ctx.fillStyle = '#3d1b0c';
      ctx.fillRect(x + w / 2 - 22, y + h - 46, 44, 46);
      ctx.strokeStyle = '#f2b830';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + w / 2 - 22, y + h - 46, 44, 46);

      // Flickering brass oil lamps (Kuthuvilakku)
      const glow = 0.65 + Math.sin(timeSec * 7) * 0.25;
      for (const side of [-34, 34]) {
        ctx.fillStyle = `rgba(255, 200, 70, ${glow})`;
        ctx.beginPath();
        ctx.arc(x + w / 2 + side, y + h - 18, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff4c2';
        ctx.beginPath();
        ctx.arc(x + w / 2 + side, y + h - 18, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      this.drawPlaque(ctx, x + w / 2, y + h + 14, 'Nallur Kandaswamy Kovil');
    } else if (lm.kind === 'shrine') {
      // Kovil Healing Bell Mandapam
      ctx.fillStyle = '#e8d7b7';
      ctx.fillRect(x + 4, y + 10, w - 8, h - 14);
      ctx.strokeStyle = '#c4831a';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 4, y + 10, w - 8, h - 14);

      // Saffron canopy roof
      ctx.fillStyle = '#c94322';
      ctx.beginPath();
      ctx.moveTo(x, y + 26);
      ctx.lineTo(x + w / 2, y - 4);
      ctx.lineTo(x + w, y + 26);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f4c243';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Golden healing bell + shimmering halo
      const pulse = 0.5 + Math.sin(timeSec * 4) * 0.3;
      ctx.fillStyle = `rgba(255, 217, 102, ${pulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2 + 4, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f5be36';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2 + 4, 11, Math.PI, 0);
      ctx.lineTo(x + w / 2 + 13, y + h / 2 + 15);
      ctx.lineTo(x + w / 2 - 13, y + h / 2 + 15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6b4008';
      ctx.lineWidth = 2;
      ctx.stroke();

      this.drawPlaque(ctx, x + w / 2, y - 14, 'Heal Shrine');
    } else if (lm.kind === 'library') {
      // Iconic white Mughal-Dravidian Jaffna Public Library
      ctx.fillStyle = 'rgba(25, 20, 15, 0.2)';
      ctx.fillRect(x + 6, y + 12, w, h);

      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(x, y + 36, w, h - 36);
      ctx.strokeStyle = '#c4baa8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y + 36, w, h - 36);

      // Veranda arches
      ctx.fillStyle = '#334b5c';
      for (let i = 0; i < 6; i++) {
        const ax = x + 16 + i * 44;
        ctx.beginPath();
        ctx.arc(ax + 14, y + h - 36, 14, Math.PI, 0);
        ctx.lineTo(ax + 28, y + h - 10);
        ctx.lineTo(ax, y + h - 10);
        ctx.closePath();
        ctx.fill();
      }

      // Central grand white dome + two flanking chhatri domes
      const drawDome = (dx: number, dy: number, rx: number, ry: number) => {
        ctx.fillStyle = '#fffdf9';
        ctx.beginPath();
        ctx.ellipse(dx, dy, rx, ry, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#c9bda8';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Finial spire
        ctx.strokeStyle = '#d4a12a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(dx, dy - ry);
        ctx.lineTo(dx, dy - ry - 12);
        ctx.stroke();
      };

      drawDome(x + w * 0.5, y + 38, 44, 34);
      drawDome(x + w * 0.2, y + 40, 22, 18);
      drawDome(x + w * 0.8, y + 40, 22, 18);

      this.drawPlaque(ctx, x + w / 2, y + h + 14, 'Jaffna Public Library');
    } else if (lm.kind === 'market') {
      // Chunnakam Market Canopy Stall
      ctx.fillStyle = '#825230';
      ctx.fillRect(x + 8, y + 36, w - 16, h - 38);
      // Striped crimson & cream awning
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#c43a27' : '#f7ecd4';
        ctx.fillRect(x + 4 + i * ((w - 8) / 6), y + 12, (w - 8) / 6, 30);
      }
      ctx.strokeStyle = '#5c2614';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 4, y + 12, w - 8, 30);

      // Display baskets (orbs & nelli bottles)
      ctx.fillStyle = '#e5a93c';
      ctx.beginPath();
      ctx.arc(x + 34, y + 58, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3da35d';
      ctx.beginPath();
      ctx.arc(x + 72, y + 58, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9532f';
      ctx.beginPath();
      ctx.arc(x + 110, y + 58, 9, 0, Math.PI * 2);
      ctx.fill();

      this.drawPlaque(ctx, x + w / 2, y + 2, 'Chunnakam Market');
    } else if (lm.kind === 'fort_gate') {
      // Historic Dutch Fort Archway Plaque
      this.drawPlaque(ctx, x + w / 2 + 12, y - 6, 'Jaffna Dutch Fort');
    } else if (lm.kind === 'catamaran') {
      // Traditional Wooden Kattumaram Fishing Boat gently bobbing on Lagoon
      const bob = Math.sin(timeSec * 2.2) * 3;
      const bx = x + 12;
      const by = y + 12 + bob;
      ctx.fillStyle = '#6e4526';
      ctx.beginPath();
      ctx.moveTo(bx, by + 20);
      ctx.quadraticCurveTo(bx + 54, by + 36, bx + 108, by + 18);
      ctx.quadraticCurveTo(bx + 54, by + 6, bx, by + 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3b2110';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Outrigger beam & float
      ctx.strokeStyle = '#8c5c34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx + 30, by + 22);
      ctx.lineTo(bx + 30, by + 44);
      ctx.moveTo(bx + 76, by + 22);
      ctx.lineTo(bx + 76, by + 44);
      ctx.moveTo(bx + 18, by + 44);
      ctx.lineTo(bx + 88, by + 44);
      ctx.stroke();
    } else if (lm.kind === 'lighthouse') {
      // Point Pedro Red-and-White Striped Lighthouse
      const cx = x + w / 2;
      const baseY = y + h - 18;
      ctx.fillStyle = 'rgba(20, 20, 20, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx + 8, baseY + 6, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      const bands = 6;
      for (let i = 0; i < bands; i++) {
        const bw = 38 - i * 3.5;
        const bh = 22;
        const by = baseY - (i + 1) * bh;
        ctx.fillStyle = i % 2 === 0 ? '#f7f3eb' : '#c93828';
        ctx.fillRect(cx - bw / 2, by, bw, bh);
        ctx.strokeStyle = '#4a231c';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - bw / 2, by, bw, bh);
      }

      // Beacon lantern & rotating light beam
      const lampY = baseY - bands * 22 - 10;
      const beamAngle = timeSec * 1.1;
      ctx.save();
      ctx.translate(cx, lampY);
      ctx.rotate(beamAngle);
      const beamGrad = ctx.createLinearGradient(0, 0, 130, 0);
      beamGrad.addColorStop(0, 'rgba(255, 240, 150, 0.48)');
      beamGrad.addColorStop(1, 'rgba(255, 240, 150, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(130, -26);
      ctx.lineTo(130, 26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffe985';
      ctx.beginPath();
      ctx.arc(cx, lampY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#33251e';
      ctx.beginPath();
      ctx.arc(cx, lampY - 9, 10, Math.PI, 0);
      ctx.fill();

      this.drawPlaque(ctx, cx, baseY + 22, 'Point Pedro Beacon');
    }
  }

  private drawPlaque(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    text: string
  ): void {
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    const width = ctx.measureText(text).width + 18;
    const rx = cx - width / 2;
    const ry = cy - 10;
    ctx.fillStyle = 'rgba(34, 24, 17, 0.84)';
    ctx.beginPath();
    ctx.roundRect(rx, ry, width, 20, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 185, 86, 0.72)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#faf2df';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy);
  }

  private drawNpc(
    ctx: CanvasRenderingContext2D,
    npc: NpcDef,
    timeSec: number,
    isNearby: boolean,
    isDefeated: boolean
  ): void {
    const cx = (npc.tileX + 0.5) * TILE_SIZE;
    const cy = (npc.tileY + 0.5) * TILE_SIZE;
    const bob = Math.sin(timeSec * 2.8 + npc.tileX) * 1.4;

    // Shadow
    ctx.fillStyle = 'rgba(20, 15, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body / traditional Jaffna attire
    ctx.fillStyle = npc.shirtColor;
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy - 4 + bob, 20, 19, 6);
    ctx.fill();
    ctx.strokeStyle = '#2b1b12';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Sash / shawl accent
    ctx.fillStyle = npc.accentColor;
    ctx.fillRect(cx - 8, cy + 1 + bob, 16, 5);

    // Head
    ctx.fillStyle = '#b8764c';
    ctx.beginPath();
    ctx.arc(cx, cy - 11 + bob, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b1b12';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hair / crown
    ctx.fillStyle = npc.role === 'elder' ? '#e6e0d5' : '#241a15';
    ctx.beginPath();
    ctx.arc(cx, cy - 14 + bob, 9.5, Math.PI, 0);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#1b130e';
    ctx.fillRect(cx - 4, cy - 11 + bob, 2, 2.5);
    ctx.fillRect(cx + 2, cy - 11 + bob, 2, 2.5);

    // Floating status marker above NPC
    if (isNearby) {
      const floatY = cy - 34 + Math.sin(timeSec * 6) * 3;
      ctx.fillStyle = '#f5be36';
      ctx.beginPath();
      ctx.roundRect(cx - 14, floatY - 10, 28, 20, 6);
      ctx.fill();
      ctx.strokeStyle = '#3b2108';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#2b1606';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('E', cx, floatY);
    } else if ((npc.role === 'trainer' || npc.role === 'champion') && !isDefeated) {
      const floatY = cy - 30 + Math.sin(timeSec * 4) * 2;
      ctx.fillStyle = npc.role === 'champion' ? '#d93825' : '#e08b22';
      ctx.beginPath();
      ctx.arc(cx, floatY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9eb';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', cx, floatY + 0.5);
    }
  }

  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    facing: Direction,
    walkDist: number,
    isMoving: boolean
  ): void {
    const stride = isMoving ? Math.sin(walkDist * 0.22) : 0;
    const bounce = isMoving ? Math.abs(Math.sin(walkDist * 0.22)) * -3.5 : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(20, 14, 8, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y + 16, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots / stride legs
    ctx.fillStyle = '#3d281c';
    ctx.fillRect(x - 7, y + 10 + stride * 3.5, 5, 7);
    ctx.fillRect(x + 2, y + 10 - stride * 3.5, 5, 7);

    // Explorer Tunic (ivory linen + terracotta Jaffna adventurer scarf)
    ctx.fillStyle = '#faf2e1';
    ctx.beginPath();
    ctx.roundRect(x - 10, y - 5 + bounce, 20, 17, 6);
    ctx.fill();
    ctx.strokeStyle = '#291a10';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Terracotta-gold scarf & backpack strap
    ctx.fillStyle = '#cf4323';
    ctx.fillRect(x - 9, y - 3 + bounce, 18, 5);
    ctx.fillStyle = '#f2b830';
    ctx.fillRect(x - 3, y + 2 + bounce, 6, 4);

    // Head
    ctx.fillStyle = '#bd7b50';
    ctx.beginPath();
    ctx.arc(x, y - 12 + bounce, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#291a10';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Explorer Sun Cap (saffron crown + brim oriented by facing)
    ctx.fillStyle = '#d95326';
    ctx.beginPath();
    ctx.arc(x, y - 15 + bounce, 10, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#291a10';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Cap brim
    ctx.fillStyle = '#f5c242';
    if (facing === 'left') {
      ctx.fillRect(x - 14, y - 16 + bounce, 11, 3.5);
    } else if (facing === 'right') {
      ctx.fillRect(x + 3, y - 16 + bounce, 11, 3.5);
    } else {
      ctx.fillRect(x - 11, y - 16 + bounce, 22, 3.5);
    }

    // Face eyes when not facing away
    if (facing !== 'up') {
      const eyeOffsetX = facing === 'left' ? -3 : facing === 'right' ? 3 : 0;
      ctx.fillStyle = '#1d130d';
      ctx.fillRect(x - 4 + eyeOffsetX, y - 11 + bounce, 2.2, 2.8);
      ctx.fillRect(x + 2 + eyeOffsetX, y - 11 + bounce, 2.2, 2.8);
    }
  }
}
