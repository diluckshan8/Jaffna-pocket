import React, { useEffect, useRef, useState } from 'react';
import {
  attemptCatch,
  awardExperience,
  calculateBattleReward,
  calculateCatchChance,
  calculateDamage,
  chooseEnemyMove,
  getEffectivenessLabel,
  getFirstAliveIndex,
  getTypeEffectiveness,
  hasUsablePartyMember,
} from '../game/battleEngine';
import { CREATURE_SPECIES, MOVES, TYPE_COLORS } from '../game/creatures';
import { soundEngine } from '../game/soundEngine';
import type {
  ActiveBattle,
  BattleBackdropId,
  CreatureInstance,
  Inventory,
} from '../game/types';
import { CreatureSprite } from './CreatureSprite';

const BATTLE_BG_MAP: Record<BattleBackdropId, string> = {
  wilds: '/src/assets/images/battle_bg_wilds_1796754357407.jpg',
  lagoon: '/src/assets/images/battle_bg_lagoon_1796754360505.jpg',
  fort: '/src/assets/images/battle_bg_fort_1796754360924.jpg',
};

const FALLBACK_GRADIENTS: Record<BattleBackdropId, string> = {
  wilds: 'linear-gradient(180deg, #4fa4d9 0%, #86c7e8 48%, #c96f43 52%, #a8502b 100%)',
  lagoon: 'linear-gradient(180deg, #4eb4dc 0%, #7ad3e8 45%, #229ab0 50%, #e8d8b0 72%)',
  fort: 'linear-gradient(180deg, #5d9ec4 0%, #d4b88e 50%, #b39b78 100%)',
};

export interface BattleFinishPayload {
  outcome: 'won' | 'caught' | 'ran' | 'lost';
  updatedParty: CreatureInstance[];
  updatedInventory: Inventory;
  caughtCreature?: CreatureInstance;
  rupeesEarned: number;
  trainerId?: string;
  isChampion?: boolean;
}

interface BattleSceneProps {
  battle: ActiveBattle;
  party: CreatureInstance[];
  inventory: Inventory;
  onFinish: (result: BattleFinishPayload) => void;
}

type ActionTab = 'fight' | 'catch' | 'bag' | 'party';

export const BattleScene: React.FC<BattleSceneProps> = ({
  battle,
  party: initialParty,
  inventory: initialInventory,
  onFinish,
}) => {
  const [party, setParty] = useState<CreatureInstance[]>(() =>
    initialParty.map((c) => ({ ...c }))
  );
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const idx = getFirstAliveIndex(initialParty);
    return idx >= 0 ? idx : 0;
  });
  const [enemyTeam, setEnemyTeam] = useState<CreatureInstance[]>(() =>
    battle.enemyTeam.map((c) => ({ ...c }))
  );
  const [enemyIndex, setEnemyIndex] = useState<number>(battle.enemyIndex);
  const [inventory, setInventory] = useState<Inventory>(() => ({
    ...initialInventory,
  }));

  const [tab, setTab] = useState<ActionTab>('fight');
  const [busy, setBusy] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [logText, setLogText] = useState<string>(() => {
    const enemySpecies = CREATURE_SPECIES[battle.enemyTeam[0].speciesId];
    return battle.kind === 'trainer'
      ? `${battle.trainerTitle} ${battle.trainerName} sent out ${enemySpecies.name}!`
      : `A wild ${enemySpecies.name} emerged from the Jaffna brush!`;
  });

  // Visual juice states
  const [playerLunge, setPlayerLunge] = useState(false);
  const [enemyLunge, setEnemyLunge] = useState(false);
  const [playerFlash, setPlayerFlash] = useState(false);
  const [enemyFlash, setEnemyFlash] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [floatingPopup, setFloatingPopup] = useState<{
    id: number;
    target: 'enemy' | 'player';
    text: string;
    tone: 'normal' | 'super' | 'heal';
  } | null>(null);
  const [orbState, setOrbState] = useState<'none' | 'throwing' | 'wobbling' | 'caught'>('none');
  const [orbGold, setOrbGold] = useState(false);

  // Refs to clean up timers on unmount
  const timersRef = useRef<number[]>([]);
  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const playerMon = party[activeIndex] ?? party[0];
  const enemyMon = enemyTeam[enemyIndex] ?? enemyTeam[0];
  const playerSpecies = CREATURE_SPECIES[playerMon.speciesId];
  const enemySpecies = CREATURE_SPECIES[enemyMon.speciesId];

  // Trailing ghost HP percentages for delayed drain bar
  const [playerGhostPct, setPlayerGhostPct] = useState(
    (playerMon.hp / Math.max(1, playerMon.maxHp)) * 100
  );
  const [enemyGhostPct, setEnemyGhostPct] = useState(
    (enemyMon.hp / Math.max(1, enemyMon.maxHp)) * 100
  );

  const playerHpPct = Math.max(0, (playerMon.hp / Math.max(1, playerMon.maxHp)) * 100);
  const enemyHpPct = Math.max(0, (enemyMon.hp / Math.max(1, enemyMon.maxHp)) * 100);

  useEffect(() => {
    const id = window.setTimeout(() => setPlayerGhostPct(playerHpPct), 280);
    return () => window.clearTimeout(id);
  }, [playerHpPct]);

  useEffect(() => {
    const id = window.setTimeout(() => setEnemyGhostPct(enemyHpPct), 280);
    return () => window.clearTimeout(id);
  }, [enemyHpPct]);

  const showPopup = (
    target: 'enemy' | 'player',
    text: string,
    tone: 'normal' | 'super' | 'heal'
  ) => {
    setFloatingPopup({ id: Date.now() + Math.random(), target, text, tone });
  };

  const runEnemyCounterTurn = (
    currentParty: CreatureInstance[],
    currentActiveIdx: number,
    currentEnemyTeam: CreatureInstance[],
    currentEnemyIdx: number,
    currentInv: Inventory
  ) => {
    const activePlayer = currentParty[currentActiveIdx];
    const activeEnemy = currentEnemyTeam[currentEnemyIdx];
    if (!activePlayer || !activeEnemy || activeEnemy.hp <= 0) {
      setBusy(false);
      return;
    }

    const enemyMoveId = chooseEnemyMove(activeEnemy, activePlayer);
    const enemyMove = MOVES[enemyMoveId] ?? MOVES.sand_dart;
    const eSpecies = CREATURE_SPECIES[activeEnemy.speciesId];
    const res = calculateDamage(activeEnemy, activePlayer, enemyMoveId);

    setLogText(`${eSpecies.name} used ${enemyMove.name}!`);
    setEnemyLunge(true);
    schedule(() => setEnemyLunge(false), 320);

    schedule(() => {
      const superEff = res.effectiveness >= 1.5;
      soundEngine.playHit(superEff);
      setPlayerFlash(true);
      if (superEff || res.isCrit) {
        setScreenShake(true);
        schedule(() => setScreenShake(false), 280);
      }
      schedule(() => setPlayerFlash(false), 180);

      const newHp = Math.max(0, activePlayer.hp - res.damage);
      const nextParty = currentParty.map((m, i) =>
        i === currentActiveIdx ? { ...m, hp: newHp } : m
      );
      setParty(nextParty);

      const effTag = superEff
        ? ' SUPER!'
        : res.effectiveness <= 0.7
        ? ' WEAK'
        : '';
      showPopup('player', `-${res.damage}${effTag}`, superEff ? 'super' : 'normal');

      if (newHp <= 0) {
        const pName = CREATURE_SPECIES[activePlayer.speciesId].name;
        schedule(() => {
          setLogText(`${pName} fainted!`);
          if (!hasUsablePartyMember(nextParty)) {
            soundEngine.playDefeat();
            schedule(() => {
              onFinish({
                outcome: 'lost',
                updatedParty: nextParty,
                updatedInventory: currentInv,
                rupeesEarned: 0,
              });
            }, 950);
          } else {
            const nextAlive = getFirstAliveIndex(nextParty);
            schedule(() => {
              setActiveIndex(nextAlive);
              const nextName = CREATURE_SPECIES[nextParty[nextAlive].speciesId].name;
              setLogText(`Go, ${nextName}!`);
              setBusy(false);
            }, 700);
          }
        }, 520);
      } else {
        schedule(() => {
          setBusy(false);
        }, 420);
      }
    }, 240);
  };

  const handleMove = (moveId: string) => {
    if (busy || playerMon.hp <= 0 || enemyMon.hp <= 0) return;
    setBusy(true);

    const move = MOVES[moveId] ?? MOVES.sand_dart;
    const res = calculateDamage(playerMon, enemyMon, moveId);
    setLogText(`${playerSpecies.name} used ${move.name}!`);
    setPlayerLunge(true);
    schedule(() => setPlayerLunge(false), 320);

    schedule(() => {
      const superEff = res.effectiveness >= 1.5;
      soundEngine.playHit(superEff);
      setEnemyFlash(true);
      if (superEff || res.isCrit) {
        setScreenShake(true);
        schedule(() => setScreenShake(false), 280);
      }
      schedule(() => setEnemyFlash(false), 180);

      const nextEnemyHp = Math.max(0, enemyMon.hp - res.damage);
      const nextEnemies = enemyTeam.map((m, i) =>
        i === enemyIndex ? { ...m, hp: nextEnemyHp } : m
      );
      setEnemyTeam(nextEnemies);

      const effTag = superEff
        ? ' SUPER!'
        : res.effectiveness <= 0.7
        ? ' WEAK'
        : '';
      showPopup('enemy', `-${res.damage}${effTag}`, superEff ? 'super' : 'normal');

      if (nextEnemyHp <= 0) {
        // Enemy fainted — award XP
        const reward = calculateBattleReward(enemyMon.level, battle.kind === 'trainer');
        const xpOutcome = awardExperience(playerMon, reward.xp);
        const nextParty = party.map((m, i) =>
          i === activeIndex ? xpOutcome.updated : m
        );
        setParty(nextParty);

        schedule(() => {
          if (xpOutcome.leveledUp) {
            soundEngine.playLevelUp();
            setLogText(
              `${enemySpecies.name} fainted! ${playerSpecies.name} grew to Lv.${xpOutcome.newLevel}${
                xpOutcome.newMoveName ? ` and learned ${xpOutcome.newMoveName}` : ''
              }!`
            );
          } else {
            setLogText(
              `${enemySpecies.name} fainted! ${playerSpecies.name} gained ${reward.xp} XP.`
            );
          }

          const nextEnemySlot = enemyIndex + 1;
          if (nextEnemySlot < nextEnemies.length) {
            schedule(() => {
              setEnemyIndex(nextEnemySlot);
              const nextSp = CREATURE_SPECIES[nextEnemies[nextEnemySlot].speciesId];
              setLogText(`${battle.trainerName} sent out ${nextSp.name}!`);
              setBusy(false);
            }, 950);
          } else {
            const totalRupees =
              battle.kind === 'trainer'
                ? battle.trainerRewardRupees ?? reward.rupees
                : reward.rupees;
            soundEngine.playCaptureSuccess();
            schedule(() => {
              onFinish({
                outcome: 'won',
                updatedParty: nextParty,
                updatedInventory: inventory,
                rupeesEarned: totalRupees,
                trainerId: battle.trainerId,
                isChampion: battle.isChampion,
              });
            }, 1050);
          }
        }, 500);
      } else {
        schedule(() => {
          runEnemyCounterTurn(party, activeIndex, nextEnemies, enemyIndex, inventory);
        }, 620);
      }
    }, 240);
  };

  const handleThrowOrb = (useGold: boolean) => {
    if (busy || battle.kind === 'trainer') return;
    const stock = useGold ? inventory.goldOrb : inventory.palmOrb;
    if (stock <= 0) return;

    setBusy(true);
    const nextInv: Inventory = {
      ...inventory,
      palmOrb: useGold ? inventory.palmOrb : inventory.palmOrb - 1,
      goldOrb: useGold ? inventory.goldOrb - 1 : inventory.goldOrb,
    };
    setInventory(nextInv);
    setOrbGold(useGold);
    setOrbState('throwing');
    soundEngine.playOrbThrow();
    setLogText(
      `You threw a ${useGold ? 'Gold Palmyra Orb' : 'Palm Orb'} at ${enemySpecies.name}!`
    );

    const outcome = attemptCatch(enemyMon, useGold ? 1.85 : 1.0);

    schedule(() => {
      setOrbState('wobbling');
      soundEngine.playOrbWobble();
      if (outcome.wobbles >= 2) {
        schedule(() => soundEngine.playOrbWobble(), 450);
      }
      if (outcome.wobbles >= 3) {
        schedule(() => soundEngine.playOrbWobble(), 900);
      }

      const wobbleTime = outcome.wobbles * 460 + 280;
      schedule(() => {
        if (outcome.caught) {
          setOrbState('caught');
          soundEngine.playCaptureSuccess();
          setLogText(`Gotcha! ${enemySpecies.name} was caught and joined your Yalpanam team!`);
          schedule(() => {
            onFinish({
              outcome: 'caught',
              updatedParty: party,
              updatedInventory: nextInv,
              caughtCreature: { ...enemyMon },
              rupeesEarned: Math.round(enemyMon.level * 12 + 15),
            });
          }, 1150);
        } else {
          setOrbState('none');
          setLogText(`Oh! ${enemySpecies.name} broke free from the orb!`);
          schedule(() => {
            runEnemyCounterTurn(party, activeIndex, enemyTeam, enemyIndex, nextInv);
          }, 560);
        }
      }, wobbleTime);
    }, 340);
  };

  const handleUsePotion = (kind: 'nelliTonic' | 'jaggeryElixir') => {
    if (busy) return;
    const stock = inventory[kind];
    if (stock <= 0 || playerMon.hp >= playerMon.maxHp) return;

    setBusy(true);
    const healAmount = kind === 'jaggeryElixir' ? 70 : 35;
    const nextHp = Math.min(playerMon.maxHp, playerMon.hp + healAmount);
    const actualHeal = nextHp - playerMon.hp;
    const nextParty = party.map((m, i) =>
      i === activeIndex ? { ...m, hp: nextHp } : m
    );
    const nextInv = { ...inventory, [kind]: stock - 1 };

    setParty(nextParty);
    setInventory(nextInv);
    soundEngine.playTempleHeal();
    showPopup('player', `+${actualHeal} HP`, 'heal');
    setLogText(
      `Used ${kind === 'jaggeryElixir' ? 'Jaggery Elixir' : 'Nelli Tonic'}! ${
        playerSpecies.name
      } recovered ${actualHeal} HP.`
    );

    schedule(() => {
      runEnemyCounterTurn(nextParty, activeIndex, enemyTeam, enemyIndex, nextInv);
    }, 700);
  };

  const handleSwitch = (idx: number) => {
    if (busy || idx === activeIndex || party[idx].hp <= 0) return;
    setBusy(true);
    setActiveIndex(idx);
    setTab('fight');
    const nextSp = CREATURE_SPECIES[party[idx].speciesId];
    soundEngine.playSelect();
    setLogText(`Switched in ${nextSp.name}!`);
    schedule(() => {
      runEnemyCounterTurn(party, idx, enemyTeam, enemyIndex, inventory);
    }, 620);
  };

  const handleRun = () => {
    if (busy) return;
    if (battle.kind === 'trainer') {
      setLogText(`You cannot flee from ${battle.trainerName}'s challenge!`);
      return;
    }
    soundEngine.playSelect();
    setBusy(true);
    setLogText('Got away safely across the Jaffna path!');
    schedule(() => {
      onFinish({
        outcome: 'ran',
        updatedParty: party,
        updatedInventory: inventory,
        rupeesEarned: 0,
      });
    }, 450);
  };

  // Keyboard shortcuts 1-4 for Fight moves
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (busy || tab !== 'fight') return;
      const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
      if (idx >= 0 && playerMon.moves[idx]) {
        e.preventDefault();
        handleMove(playerMon.moves[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const palmChancePct = Math.round(calculateCatchChance(enemyMon, 1.0) * 100);
  const goldChancePct = Math.round(calculateCatchChance(enemyMon, 1.85) * 100);

  return (
    <section
      aria-label="Creature Battle"
      data-testid="battle-scene"
      className={`fixed inset-0 z-30 flex flex-col bg-[#1b1410] overflow-hidden ${
        screenShake ? 'animate-screen-shake' : ''
      }`}
    >
      {/* Top 62% Scenic Jaffna Battle Arena */}
      <div className="relative flex-1 min-h-[280px] overflow-hidden">
        {!bgFailed ? (
          <img
            src={BATTLE_BG_MAP[battle.backdrop]}
            alt="Jaffna battle arena landscape"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: FALLBACK_GRADIENTS[battle.backdrop] }}
          />
        )}

        {/* Subtle bottom contrast gradient for clean dock transition */}
        <div
          className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(24, 16, 11, 0.72), rgba(24, 16, 11, 0))',
          }}
        />

        {/* Enemy Status Plate (Top-Left) */}
        <div
          className="absolute top-4 left-4 sm:top-6 sm:left-8 z-10 w-[250px] sm:w-[300px] rounded-xl border-2 border-[#d4a348] px-4 py-3 shadow-[0_8px_22px_rgba(16,10,5,0.5)]"
          style={{ backgroundColor: 'rgba(250, 243, 229, 0.96)' }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display font-bold text-base sm:text-lg text-[#29180d] truncate">
                {enemySpecies.name}
              </span>
              <span
                className="text-[11px] font-bold px-1.5 py-0.5 rounded text-white whitespace-nowrap"
                style={{ backgroundColor: TYPE_COLORS[enemySpecies.type].badgeBg }}
              >
                {enemySpecies.type}
              </span>
            </div>
            <span className="font-mono-num text-xs font-bold text-[#6e4c2e] whitespace-nowrap">
              Lv.{enemyMon.level}
            </span>
          </div>

          {/* HP Bar with Delayed Trailing Damage Ghost */}
          <div className="mt-2 h-3 w-full rounded-full bg-[#38271b] overflow-hidden relative p-0.5">
            <div
              className="absolute top-0.5 bottom-0.5 left-0.5 rounded-full bg-[#e58c3a] transition-all duration-300"
              style={{ width: `calc(${enemyGhostPct}% - 4px)` }}
            />
            <div
              className="relative h-full rounded-full transition-all duration-150"
              style={{
                width: `${enemyHpPct}%`,
                backgroundColor:
                  enemyHpPct > 45 ? '#359c53' : enemyHpPct > 20 ? '#d99a1e' : '#cc3726',
              }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-xs text-[#5e4430]">
            <span className="font-mono-num font-bold">
              HP {Math.round(enemyMon.hp)}/{enemyMon.maxHp}
            </span>
            {battle.kind === 'trainer' ? (
              <span className="font-semibold text-[#9e331c]">
                {battle.trainerName} ({enemyIndex + 1}/{enemyTeam.length})
              </span>
            ) : (
              <span>Wild · Jaffna</span>
            )}
          </div>
        </div>

        {/* Enemy Combatant (Grounded on Right Arena Clearing) */}
        <div className="absolute right-[8%] sm:right-[23%] bottom-[215px] sm:bottom-[21%] flex flex-col items-center">
          {floatingPopup && floatingPopup.target === 'enemy' && (
            <div
              key={floatingPopup.id}
              className={`absolute -top-8 z-20 font-mono-num font-extrabold text-lg sm:text-xl whitespace-nowrap animate-float-up drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] ${
                floatingPopup.tone === 'super' ? 'text-[#ffe05c]' : 'text-[#fff8eb]'
              }`}
            >
              {floatingPopup.text}
            </div>
          )}

          {orbState !== 'none' ? (
            <div
              className={`w-16 h-16 flex items-center justify-center ${
                orbState === 'wobbling' ? 'animate-orb-wobble' : ''
              }`}
            >
              <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_8px_12px_rgba(0,0,0,0.5)]">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="#faf2de"
                  stroke="#2b190d"
                  strokeWidth="4"
                />
                <path
                  d="M6 32 A26 26 0 0 1 58 32 Z"
                  fill={orbGold ? '#e8a825' : '#cf4323'}
                />
                <line x1="6" y1="32" x2="58" y2="32" stroke="#2b190d" strokeWidth="5" />
                <circle
                  cx="32"
                  cy="32"
                  r="8"
                  fill={orbState === 'caught' ? '#ffe066' : '#fff8eb'}
                  stroke="#2b190d"
                  strokeWidth="4"
                />
              </svg>
            </div>
          ) : (
            <div
              className={`${
                enemyLunge
                  ? 'animate-lunge-left'
                  : enemyFlash
                  ? 'animate-hit-shake'
                  : 'animate-creature-bob'
              }`}
            >
              <CreatureSprite
                speciesId={enemyMon.speciesId}
                size={150}
                flipX
                hitFlash={enemyFlash}
                fainted={enemyMon.hp <= 0}
              />
            </div>
          )}
        </div>

        {/* Player Combatant (Grounded on Left Arena Foreground) */}
        <div className="absolute left-[6%] sm:left-[20%] bottom-[112px] sm:bottom-[6%] flex flex-col items-center">
          {floatingPopup && floatingPopup.target === 'player' && (
            <div
              key={floatingPopup.id}
              className={`absolute -top-8 z-20 font-mono-num font-extrabold text-lg sm:text-xl whitespace-nowrap animate-float-up drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] ${
                floatingPopup.tone === 'heal'
                  ? 'text-[#7ef29a]'
                  : floatingPopup.tone === 'super'
                  ? 'text-[#ff785a]'
                  : 'text-[#fff8eb]'
              }`}
            >
              {floatingPopup.text}
            </div>
          )}

          <div
            className={`${
              playerLunge
                ? 'animate-lunge-right'
                : playerFlash
                ? 'animate-hit-shake'
                : 'animate-creature-bob'
            }`}
          >
            <CreatureSprite
              speciesId={playerMon.speciesId}
              size={164}
              hitFlash={playerFlash}
              fainted={playerMon.hp <= 0}
            />
          </div>
        </div>

        {/* Player Status Plate (Bottom-Right) */}
        <div
          className="absolute bottom-4 right-4 sm:bottom-6 sm:right-8 z-10 w-[260px] sm:w-[310px] rounded-xl border-2 border-[#d4a348] px-4 py-3 shadow-[0_8px_22px_rgba(16,10,5,0.5)]"
          style={{ backgroundColor: 'rgba(250, 243, 229, 0.96)' }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display font-bold text-base sm:text-lg text-[#29180d] truncate">
                {playerSpecies.name}
              </span>
              <span
                className="text-[11px] font-bold px-1.5 py-0.5 rounded text-white whitespace-nowrap"
                style={{ backgroundColor: TYPE_COLORS[playerSpecies.type].badgeBg }}
              >
                {playerSpecies.type}
              </span>
            </div>
            <span className="font-mono-num text-xs font-bold text-[#6e4c2e] whitespace-nowrap">
              Lv.{playerMon.level}
            </span>
          </div>

          <div className="mt-2 h-3 w-full rounded-full bg-[#38271b] overflow-hidden relative p-0.5">
            <div
              className="absolute top-0.5 bottom-0.5 left-0.5 rounded-full bg-[#e58c3a] transition-all duration-300"
              style={{ width: `calc(${playerGhostPct}% - 4px)` }}
            />
            <div
              className="relative h-full rounded-full transition-all duration-150"
              style={{
                width: `${playerHpPct}%`,
                backgroundColor:
                  playerHpPct > 45 ? '#359c53' : playerHpPct > 20 ? '#d99a1e' : '#cc3726',
              }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-xs text-[#5e4430]">
            <span className="font-mono-num font-bold">
              HP {Math.round(playerMon.hp)}/{playerMon.maxHp}
            </span>
            <span className="font-mono-num text-[11px] text-[#7a5b3e]">
              XP {Math.round(playerMon.xp)}/{playerMon.xpToNext}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom 38% World-Matched Sandstone Command Dock */}
      <div className="border-t-2 border-[#c9953c] bg-[#211711] px-4 py-3.5 sm:px-8 sm:py-4">
        <div className="max-w-5xl mx-auto flex flex-col gap-3">
          {/* Battle Log + Action Mode Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p
              aria-live="polite"
              className="text-sm sm:text-base font-medium text-[#fff4de] min-h-[24px]"
            >
              {logText}
            </p>

            <div className="flex items-center gap-1.5 shrink-0">
              {(
                [
                  { id: 'fight', label: 'Fight' },
                  { id: 'catch', label: 'Catch' },
                  { id: 'bag', label: 'Bag' },
                  { id: 'party', label: 'Party' },
                ] as Array<{ id: ActionTab; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={busy || (item.id === 'catch' && battle.kind === 'trainer')}
                  onClick={() => {
                    soundEngine.playSelect();
                    setTab(item.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                    tab === item.id
                      ? 'bg-[#d95326] text-[#fff8eb] border border-[#f5c443]'
                      : 'bg-[#33241a] text-[#e8d8bc] hover:bg-[#422f22] border border-[#594130]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {battle.kind === 'wild' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleRun}
                  className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-[#2c2018] hover:bg-[#3f2e22] text-[#d6c2a3] border border-[#5c4534] cursor-pointer whitespace-nowrap disabled:opacity-40"
                >
                  Run
                </button>
              )}
            </div>
          </div>

          {/* Action Content Area */}
          {tab === 'fight' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {playerMon.moves.map((moveId, idx) => {
                const move = MOVES[moveId] ?? MOVES.sand_dart;
                const eff = getTypeEffectiveness(move.type, enemySpecies.type);
                const effLabel = getEffectivenessLabel(eff);
                const colors = TYPE_COLORS[move.type];
                return (
                  <button
                    key={moveId}
                    type="button"
                    disabled={busy}
                    onClick={() => handleMove(moveId)}
                    className="flex flex-col items-start justify-between p-3 rounded-xl border-2 text-left transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: '#2d2017',
                      borderColor: colors.border,
                    }}
                  >
                    <div className="w-full flex items-center justify-between gap-1">
                      <span className="font-bold text-sm text-[#fff6e5] truncate">
                        {move.name}
                      </span>
                      <span className="font-mono-num text-[11px] text-[#cbb696]">
                        [{idx + 1}]
                      </span>
                    </div>
                    <div className="mt-2 w-full flex items-center justify-between text-xs">
                      <span className="font-semibold" style={{ color: colors.border }}>
                        {move.type} · Pwr {move.power}
                      </span>
                      {effLabel && (
                        <span
                          className={`font-bold text-[10px] tracking-wide ${
                            effLabel === 'SUPER' ? 'text-[#f7cf54]' : 'text-[#c2a48a]'
                          }`}
                        >
                          {effLabel}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'catch' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy || inventory.palmOrb <= 0}
                onClick={() => handleThrowOrb(false)}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#2e2017] hover:bg-[#3c2a1e] border-2 border-[#cf5b32] text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <div>
                  <div className="font-bold text-sm text-[#fff6e5]">
                    Throw Palm Orb ({inventory.palmOrb} left)
                  </div>
                  <div className="text-xs text-[#d6c2a3] mt-0.5">
                    Woven Palmyra catch orb · Est. {palmChancePct}% chance
                  </div>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#f7c85c] whitespace-nowrap">
                  Throw
                </span>
              </button>

              <button
                type="button"
                disabled={busy || inventory.goldOrb <= 0}
                onClick={() => handleThrowOrb(true)}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#2e2017] hover:bg-[#3c2a1e] border-2 border-[#e8b84a] text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <div>
                  <div className="font-bold text-sm text-[#fff6e5]">
                    Throw Gold Orb ({inventory.goldOrb} left)
                  </div>
                  <div className="text-xs text-[#d6c2a3] mt-0.5">
                    Temple-gilded orb (1.85×) · Est. {goldChancePct}% chance
                  </div>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#ffe078] whitespace-nowrap">
                  Throw
                </span>
              </button>
            </div>
          )}

          {tab === 'bag' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy || inventory.nelliTonic <= 0 || playerMon.hp >= playerMon.maxHp}
                onClick={() => handleUsePotion('nelliTonic')}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#2e2017] hover:bg-[#3c2a1e] border-2 border-[#5fa866] text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <div>
                  <div className="font-bold text-sm text-[#fff6e5]">
                    Nelli Tonic ({inventory.nelliTonic} left)
                  </div>
                  <div className="text-xs text-[#d6c2a3] mt-0.5">
                    Restores 35 HP to {playerSpecies.name}
                  </div>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#8be394]">
                  +35 HP
                </span>
              </button>

              <button
                type="button"
                disabled={
                  busy || inventory.jaggeryElixir <= 0 || playerMon.hp >= playerMon.maxHp
                }
                onClick={() => handleUsePotion('jaggeryElixir')}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#2e2017] hover:bg-[#3c2a1e] border-2 border-[#e5a83c] text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <div>
                  <div className="font-bold text-sm text-[#fff6e5]">
                    Jaggery Elixir ({inventory.jaggeryElixir} left)
                  </div>
                  <div className="text-xs text-[#d6c2a3] mt-0.5">
                    Restores 70 HP to {playerSpecies.name}
                  </div>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#ffd269]">
                  +70 HP
                </span>
              </button>
            </div>
          )}

          {tab === 'party' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {party.map((member, idx) => {
                const sp = CREATURE_SPECIES[member.speciesId];
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={member.uid}
                    type="button"
                    disabled={busy || isCurrent || member.hp <= 0}
                    onClick={() => handleSwitch(idx)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border-2 text-left cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                      isCurrent
                        ? 'bg-[#3b291d] border-[#f2be42]'
                        : 'bg-[#2a1e16] hover:bg-[#38281d] border-[#5c4534]'
                    }`}
                  >
                    <CreatureSprite speciesId={member.speciesId} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#fff5e2] truncate">
                        {sp.name}{' '}
                        <span className="font-mono-num text-xs text-[#d4bc96]">
                          Lv.{member.level}
                        </span>
                      </div>
                      <div className="font-mono-num text-xs text-[#c7b190]">
                        HP {Math.round(member.hp)}/{member.maxHp}
                        {isCurrent ? ' · Active' : ''}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
