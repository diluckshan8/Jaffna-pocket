import React from 'react';
import type { EndRunSnapshot } from '../game/types';

interface StatusModalProps {
  mode: 'paused' | 'gameover';
  snapshot?: EndRunSnapshot | null;
  caughtCount: number;
  totalSpecies: number;
  battlesWon: number;
  rupees: number;
  onResume?: () => void;
  onHealAtShrine?: () => void;
  onContinueExploring?: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  mode,
  snapshot,
  caughtCount,
  totalSpecies,
  battlesWon,
  rupees,
  onResume,
  onHealAtShrine,
  onContinueExploring,
  onRestart,
  onReturnTitle,
}) => {
  const isVictory = mode === 'gameover' && snapshot?.outcome === 'victory';
  const isDefeat = mode === 'gameover' && snapshot?.outcome === 'defeat';

  const heading =
    mode === 'paused'
      ? 'Journey Paused'
      : isVictory
      ? 'Palmyra Crown Claimed!'
      : 'Party Exhausted';

  const subtitle =
    mode === 'paused'
      ? 'Your progress across the Jaffna Peninsula is saved automatically.'
      : isVictory
      ? 'You defeated Fort Warden Kavitha inside Jaffna Dutch Fort and mastered Yalpanam!'
      : 'Your creatures fainted in battle. Rest at Nallur Kovil Shrine to recover and try again.';

  const statCaught = snapshot ? snapshot.caughtCount : caughtCount;
  const statTotal = snapshot ? snapshot.totalSpecies : totalSpecies;
  const statWins = snapshot ? snapshot.battlesWon : battlesWon;
  const statRupees = snapshot ? snapshot.rupees : rupees;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(18, 12, 8, 0.8)' }}
    >
      <div className="w-full max-w-md rounded-2xl border-2 border-[#e0ae48] bg-[#211711] px-6 py-6 text-[#faf2e1] shadow-[0_24px_60px_rgba(0,0,0,0.7)] flex flex-col gap-5">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-[#fff5df]">
            {heading}
          </h2>
          <p className="mt-1.5 text-sm text-[#d6c2a3] leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* 3 Tabular Stat Tiles */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#2c1f16] border border-[#543d2c] p-3 text-center">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#bba483]">
              Dex
            </div>
            <div className="mt-1 font-mono-num text-lg font-bold text-[#fff5e2]">
              {statCaught}/{statTotal}
            </div>
          </div>
          <div className="rounded-xl bg-[#2c1f16] border border-[#543d2c] p-3 text-center">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#bba483]">
              Wins
            </div>
            <div className="mt-1 font-mono-num text-lg font-bold text-[#f7cc5c]">
              {statWins}
            </div>
          </div>
          <div className="rounded-xl bg-[#2c1f16] border border-[#543d2c] p-3 text-center">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#bba483]">
              {snapshot ? 'Time' : 'Rupees'}
            </div>
            <div className="mt-1 font-mono-num text-lg font-bold text-[#fff5e2]">
              {snapshot ? formatTime(snapshot.elapsedSeconds) : `Rs.${Math.round(statRupees)}`}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {mode === 'paused' && onResume && (
            <button
              type="button"
              onClick={onResume}
              className="w-full py-3 rounded-xl bg-[#d95326] hover:bg-[#eb6132] text-[#fff8eb] font-bold text-sm border-2 border-[#f5c443] cursor-pointer"
            >
              Resume Adventure
            </button>
          )}

          {isVictory && onContinueExploring && (
            <button
              type="button"
              data-start="true"
              onClick={onContinueExploring}
              className="w-full py-3 rounded-xl bg-[#d95326] hover:bg-[#eb6132] text-[#fff8eb] font-bold text-sm border-2 border-[#f5c443] cursor-pointer"
            >
              Continue Exploring Jaffna
            </button>
          )}

          {isDefeat && onHealAtShrine && (
            <button
              type="button"
              data-start="true"
              onClick={onHealAtShrine}
              className="w-full py-3 rounded-xl bg-[#d95326] hover:bg-[#eb6132] text-[#fff8eb] font-bold text-sm border-2 border-[#f5c443] cursor-pointer"
            >
              Recover at Nallur Shrine
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="py-2.5 rounded-xl bg-[#302218] hover:bg-[#402d20] text-[#f5e7cb] font-semibold text-sm border border-[#694d38] cursor-pointer"
            >
              New Adventure
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="py-2.5 rounded-xl bg-[#302218] hover:bg-[#402d20] text-[#f5e7cb] font-semibold text-sm border border-[#694d38] cursor-pointer"
            >
              Title Screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
