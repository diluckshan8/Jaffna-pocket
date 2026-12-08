import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { OverworldRenderer } from '../game/overworldRenderer';
import { soundEngine } from '../game/soundEngine';
import {
  ENCOUNTER_TILES,
  MAP_COLS,
  MAP_ROWS,
  TILE_SIZE,
  findNearbyNpc,
  getTileAt,
  getZoneAtTile,
  isWorldPosWalkable,
} from '../game/worldMap';
import type { Direction, NpcDef, ZoneId } from '../game/types';

export interface OverworldCanvasHandle {
  setPosition: (x: number, y: number, facing?: Direction) => void;
  getPosition: () => { x: number; y: number; facing: Direction };
  triggerShrineEffect: () => void;
  setTouchDirection: (dir: Direction | null) => void;
}

interface OverworldCanvasProps {
  active: boolean;
  initialX: number;
  initialY: number;
  initialFacing: Direction;
  defeatedTrainers: string[];
  onZoneChange: (zoneId: ZoneId) => void;
  onNearbyNpcChange: (npc: NpcDef | null) => void;
  onGrassStateChange: (inGrass: boolean) => void;
  onPositionSample: (x: number, y: number, facing: Direction) => void;
  onInteract: (npc: NpcDef | null, inGrass: boolean) => void;
  onWildEncounter: (zoneId: ZoneId) => void;
}

export const OverworldCanvas = React.forwardRef<
  OverworldCanvasHandle,
  OverworldCanvasProps
>(
  (
    {
      active,
      initialX,
      initialY,
      initialFacing,
      defeatedTrainers,
      onZoneChange,
      onNearbyNpcChange,
      onGrassStateChange,
      onPositionSample,
      onInteract,
      onWildEncounter,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const activeRef = useRef(active);
    activeRef.current = active;

    const defeatedSetRef = useRef<Set<string>>(new Set(defeatedTrainers));
    defeatedSetRef.current = new Set(defeatedTrainers);

    const callbacksRef = useRef({
      onZoneChange,
      onNearbyNpcChange,
      onGrassStateChange,
      onPositionSample,
      onInteract,
      onWildEncounter,
    });
    callbacksRef.current = {
      onZoneChange,
      onNearbyNpcChange,
      onGrassStateChange,
      onPositionSample,
      onInteract,
      onWildEncounter,
    };

    const playerRef = useRef({
      x: initialX,
      y: initialY,
      facing: initialFacing as Direction,
      walkDist: 0,
      stepAccum: 0,
      grassDist: 0,
      nextEncounterDist: 165 + Math.random() * 110,
      isMoving: false,
    });

    const rendererRef = useRef<OverworldRenderer | null>(null);
    const touchDirRef = useRef<Direction | null>(null);

    useImperativeHandle(ref, () => ({
      setPosition(x: number, y: number, facing?: Direction) {
        playerRef.current.x = x;
        playerRef.current.y = y;
        if (facing) playerRef.current.facing = facing;
        playerRef.current.grassDist = 0;
      },
      getPosition() {
        return {
          x: playerRef.current.x,
          y: playerRef.current.y,
          facing: playerRef.current.facing,
        };
      },
      triggerShrineEffect() {
        rendererRef.current?.spawnShrineBurst(
          playerRef.current.x,
          playerRef.current.y - 12
        );
      },
      setTouchDirection(dir: Direction | null) {
        touchDirRef.current = dir;
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
      if (!ctx) return;

      const renderer = new OverworldRenderer();
      rendererRef.current = renderer;

      const keysHeld = new Set<string>();
      const keysJustPressed = new Set<string>();

      let viewW = Math.max(320, container.clientWidth);
      let viewH = Math.max(240, container.clientHeight);
      const syncSize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        viewW = Math.max(320, container.clientWidth);
        viewH = Math.max(240, container.clientHeight);
        canvas.width = Math.round(viewW * dpr);
        canvas.height = Math.round(viewH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      syncSize();

      const ro = new ResizeObserver(() => syncSize());
      ro.observe(container);

      const handleKeyDown = (e: KeyboardEvent) => {
        const code = e.code;
        if (
          [
            'ArrowUp',
            'ArrowDown',
            'ArrowLeft',
            'ArrowRight',
            'KeyW',
            'KeyA',
            'KeyS',
            'KeyD',
            'KeyE',
            'Space',
          ].includes(code)
        ) {
          if (activeRef.current) {
            e.preventDefault();
          }
          if (!keysHeld.has(code)) {
            keysJustPressed.add(code);
          }
          keysHeld.add(code);
        }
      };

      const handleKeyUp = (e: KeyboardEvent) => {
        keysHeld.delete(e.code);
      };

      const clearInputs = () => {
        keysHeld.clear();
        keysJustPressed.clear();
        touchDirRef.current = null;
      };

      const handleVisibilityChange = () => {
        if (document.hidden) clearInputs();
      };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      window.addEventListener('blur', clearInputs);
      document.addEventListener('visibilitychange', handleVisibilityChange);

      const worldW = MAP_COLS * TILE_SIZE;
      const worldH = MAP_ROWS * TILE_SIZE;
      let camX = Math.max(0, Math.min(worldW - viewW, playerRef.current.x - viewW / 2));
      let camY = Math.max(0, Math.min(worldH - viewH, playerRef.current.y - viewH / 2));

      let lastZone: ZoneId | null = null;
      let lastNpcId: string | null = null;
      let lastInGrass = false;
      let lastSampleTime = 0;
      let lastSampleX = playerRef.current.x;
      let lastSampleY = playerRef.current.y;
      let timeSec = 0;
      let lastFrame = performance.now();
      let rafId = 0;
      let timeoutId = 0;
      let disposed = false;

      const loop = (now: number) => {
        if (disposed) return;
        const frameStart = performance.now();
        const rawDt = (now - lastFrame) / 1000;
        lastFrame = now;
        const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
        timeSec += dt;

        const p = playerRef.current;

        if (activeRef.current) {
          let dx = 0;
          let dy = 0;
          if (keysHeld.has('ArrowUp') || keysHeld.has('KeyW') || touchDirRef.current === 'up') dy -= 1;
          if (keysHeld.has('ArrowDown') || keysHeld.has('KeyS') || touchDirRef.current === 'down') dy += 1;
          if (keysHeld.has('ArrowLeft') || keysHeld.has('KeyA') || touchDirRef.current === 'left') dx -= 1;
          if (keysHeld.has('ArrowRight') || keysHeld.has('KeyD') || touchDirRef.current === 'right') dx += 1;

          const mag = Math.hypot(dx, dy);
          if (mag > 0) {
            dx /= mag;
            dy /= mag;
            const speed = 178; // crisp RPG walk speed in px/s
            const moveX = dx * speed * dt;
            const moveY = dy * speed * dt;

            if (Math.abs(dx) >= Math.abs(dy)) {
              p.facing = dx < 0 ? 'left' : 'right';
            } else {
              p.facing = dy < 0 ? 'up' : 'down';
            }

            let moved = 0;
            if (isWorldPosWalkable(p.x + moveX, p.y)) {
              p.x += moveX;
              moved += Math.abs(moveX);
            }
            if (isWorldPosWalkable(p.x, p.y + moveY)) {
              p.y += moveY;
              moved += Math.abs(moveY);
            }

            p.isMoving = moved > 0.05;
            if (p.isMoving) {
              p.walkDist += moved;
              p.stepAccum += moved;

              const tileX = Math.floor(p.x / TILE_SIZE);
              const tileY = Math.floor(p.y / TILE_SIZE);
              const currentTile = getTileAt(tileX, tileY);
              const inGrass = ENCOUNTER_TILES.has(currentTile);

              if (p.stepAccum >= 38) {
                p.stepAccum = 0;
                soundEngine.playStep(inGrass);
                renderer.spawnFootstep(p.x, p.y, inGrass);
              }

              if (inGrass) {
                p.grassDist += moved;
                if (p.grassDist >= p.nextEncounterDist) {
                  p.grassDist = 0;
                  p.nextEncounterDist = 175 + Math.random() * 125;
                  keysHeld.clear();
                  touchDirRef.current = null;
                  const zone = getZoneAtTile(tileX, tileY);
                  callbacksRef.current.onWildEncounter(zone);
                }
              }
            }
          } else {
            p.isMoving = false;
          }

          const tileX = Math.floor(p.x / TILE_SIZE);
          const tileY = Math.floor(p.y / TILE_SIZE);
          const currentZone = getZoneAtTile(tileX, tileY);
          const nearbyNpc = findNearbyNpc(p.x, p.y);
          const inGrassNow = ENCOUNTER_TILES.has(getTileAt(tileX, tileY));

          if (currentZone !== lastZone) {
            lastZone = currentZone;
            callbacksRef.current.onZoneChange(currentZone);
          }

          const nearbyId = nearbyNpc?.id ?? null;
          if (nearbyId !== lastNpcId) {
            lastNpcId = nearbyId;
            callbacksRef.current.onNearbyNpcChange(nearbyNpc);
          }

          if (inGrassNow !== lastInGrass) {
            lastInGrass = inGrassNow;
            callbacksRef.current.onGrassStateChange(inGrassNow);
          }

          if (keysJustPressed.has('KeyE') || keysJustPressed.has('Space')) {
            callbacksRef.current.onInteract(nearbyNpc, inGrassNow);
          }

          if (
            now - lastSampleTime > 260 &&
            Math.hypot(p.x - lastSampleX, p.y - lastSampleY) > 4
          ) {
            lastSampleTime = now;
            lastSampleX = p.x;
            lastSampleY = p.y;
            callbacksRef.current.onPositionSample(p.x, p.y, p.facing);
          }
        } else {
          p.isMoving = false;
          keysHeld.clear();
          touchDirRef.current = null;
        }

        keysJustPressed.clear();

        // Smooth camera follow clamped to Jaffna Peninsula bounds
        const targetCamX = Math.max(0, Math.min(Math.max(0, worldW - viewW), p.x - viewW / 2));
        const targetCamY = Math.max(0, Math.min(Math.max(0, worldH - viewH), p.y - viewH / 2));
        const damp = 1 - Math.exp(-8 * dt);
        camX += (targetCamX - camX) * damp;
        camY += (targetCamY - camY) * damp;

        const shouldRender = activeRef.current || timeSec < 0.1;
        if (shouldRender) {
          renderer.updateParticles(dt, camX, camY, viewW, viewH);
          renderer.render(
            ctx,
            viewW,
            viewH,
            timeSec,
            p,
            lastNpcId,
            defeatedSetRef.current,
            camX,
            camY
          );
        }

        const frameElapsed = performance.now() - frameStart;
        if (!activeRef.current) {
          timeoutId = window.setTimeout(() => {
            if (!disposed) rafId = window.requestAnimationFrame(loop);
          }, 120);
        } else if (frameElapsed > 8) {
          timeoutId = window.setTimeout(() => {
            if (!disposed) rafId = window.requestAnimationFrame(loop);
          }, 24);
        } else {
          rafId = window.requestAnimationFrame(loop);
        }
      };

      rafId = window.requestAnimationFrame(loop);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timeoutId);
        ro.disconnect();
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('blur', clearInputs);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }, []);

    return (
      <div
        ref={containerRef}
        data-testid="overworld-viewport"
        className="fixed inset-0 w-full h-full overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          data-testid="overworld-canvas"
          className="block w-full h-full"
        />
      </div>
    );
  }
);
