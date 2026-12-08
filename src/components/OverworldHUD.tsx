import React from 'react';
import { ALL_SPECIES_LIST } from '../game/creatures';
import { MAP_COLS, MAP_ROWS, TILE_SIZE, ZONES } from '../game/worldMap';
import type {
  CreatureInstance,
  Direction,
  NpcDef,
  ZoneId,
} from '../game/types';

interface OverworldHUDProps {
  zoneId: ZoneId;
  party: CreatureInstance[];
  rupees: number;
  caughtCount: number;
  hasBadge: boolean;
  muted: boolean;
  nearbyNpc: NpcDef | null;
  inGrass: boolean;
  dialogue: { speaker: string; title: string; text: string } | null;
  playerPos: { x: number; y: number };
  onOpenParty: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onInteractClick: () => void;
  onSearchGrassClick: () => void;
  onDismissDialogue: () => void;
  onTouchDir: (dir: Direction | null) => void;
}

export const OverworldHUD: React.FC<OverworldHUDProps> = ({
  zoneId,
  party,
  rupees,
  caughtCount,
  hasBadge,
  muted,
  nearbyNpc,
  inGrass,
  dialogue,
  playerPos,
  onOpenParty,
  onToggleMute,
  onPause,
  onInteractClick,
  onSearchGrassClick,
  onDismissDialogue,
  onTouchDir,
}) => {
  const zone = ZONES[zoneId];
  const pxPct = Math.max(4, Math.min(96, (playerPos.x / (MAP_COLS * TILE_SIZE)) * 100));
  const pyPct = Math.max(4, Math.min(96, (playerPos.y / (MAP_ROWS * TILE_SIZE)) * 100));

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Row: Compact Jaffna Zone & Vitality Cluster (Left) + Utility Icons (Right) */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left World-Matched Sandstone & Palmyra-Bark Plaque */}
        <div
          className="pointer-events-auto flex flex-col gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-[#c9953c]/80 shadow-[0_6px_18px_rgba(18,12,6,0.45)]"
          style={{ backgroundColor: 'rgba(30, 21, 15, 0.92)' }}
        >
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-display text-base sm:text-lg font-bold text-[#fff4dc] leading-tight whitespace-nowrap">
              {zone.name}
            </h1>
            {hasBadge && (
              <span className="text-xs font-semibold text-[#f5c443] whitespace-nowrap">
                · Palmyra Crown
              </span>
            )}
          </div>

          {/* Party Vitality Orb Sockets + Tabular Integer Readouts */}
          <div className="flex items-center gap-3 text-xs text-[#e8d9be]">
            <div
              className="flex items-center gap-1"
              aria-label={`Party health: ${party.filter((c) => c.hp > 0).length} of ${party.length} ready`}
            >
              {Array.from({ length: 6 }).map((_, idx) => {
                const member = party[idx];
                if (!member) {
                  return (
                    <svg key={idx} viewBox="0 0 18 18" className="w-4 h-4">
                      <circle
                        cx="9"
                        cy="9"
                        r="6.5"
                        fill="none"
                        stroke="#634d3a"
                        strokeWidth="1.5"
                      />
                    </svg>
                  );
                }
                const ratio = member.hp / Math.max(1, member.maxHp);
                const fill =
                  member.hp <= 0
                    ? '#4d3a30'
                    : ratio > 0.45
                    ? '#e86a24'
                    : '#d99e26';
                return (
                  <svg key={member.uid} viewBox="0 0 18 18" className="w-4 h-4">
                    <circle
                      cx="9"
                      cy="9"
                      r="7"
                      fill="#1b120c"
                      stroke="#e5b842"
                      strokeWidth="1.2"
                    />
                    <path d="M2.5 9 A6.5 6.5 0 0 1 15.5 9 Z" fill={fill} />
                    <path
                      d="M2.5 9 A6.5 6.5 0 0 0 15.5 9 Z"
                      fill={member.hp > 0 ? '#faf0da' : '#3a2b22'}
                    />
                    <line x1="2" y1="9" x2="16" y2="9" stroke="#1b120c" strokeWidth="1.4" />
                    <circle cx="9" cy="9" r="2" fill="#fff5df" stroke="#1b120c" strokeWidth="1" />
                  </svg>
                );
              })}
            </div>

            <span aria-hidden="true" className="text-[#785e46]">
              ·
            </span>
            <span className="font-mono-num font-bold text-[#f7cc5c] whitespace-nowrap">
              Rs. {Math.round(rupees)}
            </span>
            <span aria-hidden="true" className="text-[#785e46]">
              ·
            </span>
            <span className="font-mono-num text-[#e6d7bd] whitespace-nowrap">
              Dex {caughtCount}/{ALL_SPECIES_LIST.length}
            </span>
          </div>
        </div>

        {/* Top-Right Compact Utility Square Buttons */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Open Party and Jaffna Dex"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenParty();
            }}
            className="h-10 px-3 rounded-xl border-2 border-[#c9953c]/80 flex items-center gap-1.5 text-xs font-semibold text-[#fff4dc] hover:bg-[#3a281d] transition-colors cursor-pointer whitespace-nowrap shadow-[0_4px_12px_rgba(18,12,6,0.45)]"
            style={{ backgroundColor: 'rgba(30, 21, 15, 0.92)' }}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h6m6 0h6" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
            <span className="hidden sm:inline">Party</span>
            <span className="font-mono-num text-[11px] text-[#e8b84a]">[I]</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-10 h-10 rounded-xl border-2 border-[#c9953c]/80 flex items-center justify-center text-[#fff4dc] hover:bg-[#3a281d] transition-colors cursor-pointer shadow-[0_4px_12px_rgba(18,12,6,0.45)]"
            style={{ backgroundColor: 'rgba(30, 21, 15, 0.92)' }}
          >
            {muted ? (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#d97757" strokeWidth="2" strokeLinecap="round">
                <path d="M11 5L6 9H3v6h3l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#f5c443" strokeWidth="2" strokeLinecap="round">
                <path d="M11 5L6 9H3v6h3l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Pause game"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="w-10 h-10 rounded-xl border-2 border-[#c9953c]/80 flex items-center justify-center text-[#fff4dc] hover:bg-[#3a281d] transition-colors cursor-pointer shadow-[0_4px_12px_rgba(18,12,6,0.45)]"
            style={{ backgroundColor: 'rgba(30, 21, 15, 0.92)' }}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#fff4dc">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom Row: Dialogue / Interaction Prompt + Corner Peninsula Minimap + Mobile D-Pad */}
      <div className="flex items-end justify-between gap-3">
        {/* Mobile Touch D-Pad (visible only on small screens) */}
        <div className="pointer-events-auto grid grid-cols-3 gap-1 sm:hidden w-32 h-32">
          <div />
          <button
            type="button"
            aria-label="Move North"
            onPointerDown={() => onTouchDir('up')}
            onPointerUp={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            className="rounded-lg border border-[#c9953c] bg-[#1f1610]/90 text-[#fff4dc] font-bold text-sm active:bg-[#d95326]"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="Move West"
            onPointerDown={() => onTouchDir('left')}
            onPointerUp={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            className="rounded-lg border border-[#c9953c] bg-[#1f1610]/90 text-[#fff4dc] font-bold text-sm active:bg-[#d95326]"
          >
            ◀
          </button>
          <div />
          <button
            type="button"
            aria-label="Move East"
            onPointerDown={() => onTouchDir('right')}
            onPointerUp={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            className="rounded-lg border border-[#c9953c] bg-[#1f1610]/90 text-[#fff4dc] font-bold text-sm active:bg-[#d95326]"
          >
            ▶
          </button>
          <div />
          <button
            type="button"
            aria-label="Move South"
            onPointerDown={() => onTouchDir('down')}
            onPointerUp={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            className="rounded-lg border border-[#c9953c] bg-[#1f1610]/90 text-[#fff4dc] font-bold text-sm active:bg-[#d95326]"
          >
            ▼
          </button>
          <div />
        </div>

        {/* Center-Bottom Contextual Interaction / Dialogue Banner */}
        <div className="flex-1 flex justify-center">
          {dialogue ? (
            <div
              role="dialog"
              aria-label={`Dialogue with ${dialogue.speaker}`}
              className="pointer-events-auto max-w-xl w-full rounded-2xl border-2 border-[#e0ae48] px-5 py-4 shadow-[0_12px_28px_rgba(14,8,4,0.65)]"
              style={{ backgroundColor: 'rgba(250, 243, 229, 0.97)' }}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-bold text-base text-[#2d1a0e]">
                    {dialogue.speaker}
                  </span>
                  <span className="text-xs font-medium text-[#7d5a3b]">
                    · {dialogue.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onDismissDialogue}
                  className="px-3 py-1 rounded-lg bg-[#c94a22] hover:bg-[#dc562b] text-[#fff8eb] text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Continue [E]
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#382619]">
                {dialogue.text}
              </p>
            </div>
          ) : nearbyNpc ? (
            <button
              type="button"
              onClick={onInteractClick}
              className="pointer-events-auto px-4 py-2.5 rounded-xl border-2 border-[#f0bc46] text-[#fff6e2] text-sm font-semibold flex items-center gap-2.5 shadow-[0_6px_18px_rgba(16,10,5,0.5)] hover:bg-[#3a2618] transition-colors cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'rgba(34, 22, 14, 0.94)' }}
            >
              <span className="font-mono-num text-xs font-bold text-[#f5c443]">[E]</span>
              <span>
                {nearbyNpc.role === 'healer'
                  ? 'Heal Party at Nallur Shrine'
                  : nearbyNpc.role === 'merchant'
                  ? 'Browse Chunnakam Market'
                  : nearbyNpc.role === 'champion'
                  ? `Challenge ${nearbyNpc.name}`
                  : nearbyNpc.role === 'trainer'
                  ? `Talk / Battle ${nearbyNpc.name}`
                  : `Talk to ${nearbyNpc.name}`}
              </span>
            </button>
          ) : inGrass ? (
            <button
              type="button"
              onClick={onSearchGrassClick}
              className="pointer-events-auto px-4 py-2 rounded-xl border-2 border-[#75b864] text-[#f2faee] text-sm font-semibold flex items-center gap-2 shadow-[0_6px_16px_rgba(14,26,12,0.5)] hover:bg-[#244723] transition-colors cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'rgba(26, 52, 26, 0.92)' }}
            >
              <span className="font-mono-num text-xs font-bold text-[#b8f09c]">[E]</span>
              <span>Search Palmyra Grass for Wild Creatures</span>
            </button>
          ) : null}
        </div>

        {/* Bottom-Right Compact Jaffna Peninsula Minimap (Desktop/Tablet) */}
        <div
          className="hidden sm:flex flex-col gap-1 p-2 rounded-xl border-2 border-[#c9953c]/75 shadow-[0_6px_18px_rgba(16,10,5,0.45)]"
          style={{ backgroundColor: 'rgba(26, 19, 14, 0.9)' }}
          aria-label="Jaffna Peninsula Map"
        >
          <div className="relative w-36 h-24 rounded-md overflow-hidden border border-[#594432]">
            {/* Real spatial layout of Jaffna zones */}
            <svg viewBox="0 0 144 96" className="w-full h-full block">
              {/* Base land & water */}
              <rect x="0" y="0" width="144" height="96" fill="#639145" />
              {/* Palmyra Wilds red earth (NE) */}
              <rect x="92" y="4" width="40" height="48" fill="#bf623d" />
              {/* Jaffna Library & Town (NW) */}
              <rect x="8" y="8" width="42" height="36" fill="#e2d6be" />
              {/* Nallur Courtyard (Center) */}
              <rect x="52" y="12" width="38" height="36" fill="#efe2c8" />
              <rect x="62" y="16" width="16" height="14" fill="#d98f16" />
              {/* Southern Lagoon & Eastern Sea */}
              <rect x="0" y="76" width="144" height="20" fill="#177891" />
              <rect x="130" y="34" width="14" height="62" fill="#177891" />
              {/* Casuarina Beach (SE) */}
              <rect x="98" y="52" width="32" height="26" fill="#ebd9b0" />
              <circle cx="125" cy="64" r="3" fill="#d63b29" />
              {/* Dutch Fort (SW) */}
              <rect x="6" y="56" width="34" height="30" fill="#177891" />
              <rect x="10" y="60" width="26" height="22" fill="#9c886c" />
              {/* Main red-earth arteries */}
              <rect x="20" y="36" width="100" height="5" fill="#c76640" />
              <rect x="66" y="34" width="7" height="44" fill="#c76640" />
              {/* Landmark labels */}
              <text x="13" y="21" fill="#3a291a" fontSize="6.5" fontWeight="700">Library</text>
              <text x="58" y="42" fill="#5e290c" fontSize="6.5" fontWeight="700">Nallur</text>
              <text x="97" y="22" fill="#fff4df" fontSize="6.5" fontWeight="700">Wilds</text>
              <text x="15" y="73" fill="#fff4df" fontSize="6.5" fontWeight="700">Fort</text>
              <text x="101" y="73" fill="#4a371f" fontSize="6.5" fontWeight="700">Beach</text>
            </svg>
            {/* Live Player Marker */}
            <div
              className="absolute w-2.5 h-2.5 rounded-full bg-[#ff4d2e] border-2 border-[#fff8e7] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pxPct}%`, top: `${pyPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#d6c5a7] px-0.5">
            <span>Yalpanam Map</span>
            <span>Fort SW</span>
          </div>
        </div>
      </div>
    </div>
  );
};
