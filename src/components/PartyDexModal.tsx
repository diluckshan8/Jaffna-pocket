import React, { useState } from 'react';
import {
  ALL_SPECIES_LIST,
  CREATURE_SPECIES,
  MOVES,
  TYPE_COLORS,
} from '../game/creatures';
import type { CreatureInstance, Inventory } from '../game/types';
import { CreatureSprite } from './CreatureSprite';

interface PartyDexModalProps {
  party: CreatureInstance[];
  caughtSpecies: string[];
  seenSpecies: string[];
  inventory: Inventory;
  rupees: number;
  hasBadge: boolean;
  onSetLead: (index: number) => void;
  onHealMember: (index: number) => void;
  onClose: () => void;
}

export const PartyDexModal: React.FC<PartyDexModalProps> = ({
  party,
  caughtSpecies,
  seenSpecies,
  inventory,
  rupees,
  hasBadge,
  onSetLead,
  onHealMember,
  onClose,
}) => {
  const [tab, setTab] = useState<'party' | 'dex'>('party');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Party and Jaffna Dex"
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(18, 12, 8, 0.78)' }}
    >
      <div className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-2xl border-2 border-[#d4a348] bg-[#211711] text-[#faf2e1] shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#4a3628]">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-bold text-[#fff4dc]">
              Yalpanam Field Ledger
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#160f0b]">
              <button
                type="button"
                onClick={() => setTab('party')}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  tab === 'party'
                    ? 'bg-[#d95326] text-[#fff8eb]'
                    : 'text-[#cbb89a] hover:text-[#fff4dc]'
                }`}
              >
                Party ({party.length}/6)
              </button>
              <button
                type="button"
                onClick={() => setTab('dex')}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  tab === 'dex'
                    ? 'bg-[#d95326] text-[#fff8eb]'
                    : 'text-[#cbb89a] hover:text-[#fff4dc]'
                }`}
              >
                Jaffna Dex ({caughtSpecies.length}/{ALL_SPECIES_LIST.length})
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-[#33241a] hover:bg-[#473224] text-xs font-bold text-[#f7e7cb] border border-[#6b4f39] cursor-pointer"
          >
            Close [Esc]
          </button>
        </div>

        {/* Summary Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2.5 bg-[#1a120d] border-b border-[#3a2a1f] text-xs text-[#d6c3a4]">
          <span className="font-mono-num font-bold text-[#f7cc5c]">
            Rs. {Math.round(rupees)}
          </span>
          <span aria-hidden="true">·</span>
          <span>Palm Orbs: {inventory.palmOrb}</span>
          <span aria-hidden="true">·</span>
          <span>Gold Orbs: {inventory.goldOrb}</span>
          <span aria-hidden="true">·</span>
          <span>Nelli Tonics: {inventory.nelliTonic}</span>
          <span aria-hidden="true">·</span>
          <span>
            Badge: {hasBadge ? 'Palmyra Crown Earned' : 'Challenge Jaffna Fort (SW)'}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'party' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {party.map((member, idx) => {
                const sp = CREATURE_SPECIES[member.speciesId];
                const colors = TYPE_COLORS[sp.type];
                const hpPct = Math.round((member.hp / Math.max(1, member.maxHp)) * 100);
                return (
                  <div
                    key={member.uid}
                    className={`rounded-xl border p-3.5 flex flex-col gap-2.5 ${
                      idx === 0
                        ? 'bg-[#2c1f16] border-[#e8b84a]'
                        : 'bg-[#251a13] border-[#4f3a2b]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreatureSprite speciesId={member.speciesId} size={64} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-base text-[#fff5e2] truncate">
                            {sp.name}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-[#f2c45a]">
                            Lv.{member.level}
                          </span>
                        </div>
                        <div className="text-xs text-[#c7b395] mt-0.5">
                          <span style={{ color: colors.border }} className="font-semibold">
                            {sp.type}
                          </span>{' '}
                          · {sp.tamilTitle}
                        </div>
                        <div className="mt-2 h-2 w-full rounded-full bg-[#140d09] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${hpPct}%`,
                              backgroundColor:
                                hpPct > 45 ? '#3da35d' : hpPct > 20 ? '#d99a1e' : '#cc3726',
                            }}
                          />
                        </div>
                        <div className="mt-1 flex justify-between font-mono-num text-[11px] text-[#cbb696]">
                          <span>
                            HP {Math.round(member.hp)}/{member.maxHp}
                          </span>
                          <span>
                            ATK {member.atk} · DEF {member.def}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-[#bfa988]">
                      Moves:{' '}
                      {member.moves.map((m) => MOVES[m]?.name ?? m).join(' · ')}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      {idx > 0 ? (
                        <button
                          type="button"
                          onClick={() => onSetLead(idx)}
                          className="px-3 py-1.5 rounded-lg bg-[#38281d] hover:bg-[#4a3526] text-xs font-semibold text-[#fff3dc] border border-[#6e523c] cursor-pointer"
                        >
                          Make Lead
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-[#f2be42]">
                          Active Lead
                        </span>
                      )}
                      {member.hp < member.maxHp && inventory.nelliTonic > 0 && (
                        <button
                          type="button"
                          onClick={() => onHealMember(idx)}
                          className="ml-auto px-3 py-1.5 rounded-lg bg-[#2a5c34] hover:bg-[#347341] text-xs font-semibold text-[#effaf0] cursor-pointer"
                        >
                          Use Tonic (+35 HP)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ALL_SPECIES_LIST.map((sp) => {
                const caught = caughtSpecies.includes(sp.id);
                const seen = caught || seenSpecies.includes(sp.id);
                const colors = TYPE_COLORS[sp.type];
                return (
                  <div
                    key={sp.id}
                    className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                      caught
                        ? 'bg-[#2a1e16] border-[#c9953c]/75'
                        : 'bg-[#1c140f] border-[#3d2d22]'
                    }`}
                  >
                    <div className={seen ? '' : 'brightness-0 opacity-45'}>
                      <CreatureSprite speciesId={sp.id} size={62} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-[#fff5e2]">
                          #{String(sp.dexNumber).padStart(2, '0')} {sp.name}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            caught ? 'text-[#7be391]' : seen ? 'text-[#f2c45a]' : 'text-[#87725c]'
                          }`}
                        >
                          {caught ? 'Caught' : seen ? 'Seen' : 'Undiscovered'}
                        </span>
                      </div>
                      <div className="text-xs mt-0.5">
                        <span className="font-semibold" style={{ color: colors.border }}>
                          {sp.type}
                        </span>
                        <span className="text-[#9c866b]"> · {sp.habitat}</span>
                      </div>
                      <p className="text-xs text-[#cbb89a] mt-1 leading-snug">
                        {sp.lore}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
