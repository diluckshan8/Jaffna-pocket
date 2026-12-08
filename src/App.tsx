import { useCallback, useEffect, useRef, useState } from 'react';
import { BattleScene, type BattleFinishPayload } from './components/BattleScene';
import { MarketModal, type ShopItemDef } from './components/MarketModal';
import {
  OverworldCanvas,
  type OverworldCanvasHandle,
} from './components/OverworldCanvas';
import { OverworldHUD } from './components/OverworldHUD';
import { PartyDexModal } from './components/PartyDexModal';
import { StatusModal } from './components/StatusModal';
import { TitleScreen } from './components/TitleScreen';
import {
  createCreatureInstance,
  healParty,
} from './game/battleEngine';
import { ALL_SPECIES_LIST } from './game/creatures';
import { soundEngine } from './game/soundEngine';
import {
  clearSavedProgress,
  createInitialProgress,
  loadSavedProgress,
  saveProgress,
} from './game/storage';
import type {
  ActiveBattle,
  Direction,
  EndRunSnapshot,
  GameScreenState,
  NpcDef,
  PlayerProgress,
  ZoneId,
} from './game/types';
import {
  PLAYER_SPAWN,
  TILE_SIZE,
  ZONES,
  getZoneAtTile,
  rollWildEncounter,
} from './game/worldMap';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [savedExists, setSavedExists] = useState<boolean>(() => Boolean(loadSavedProgress()));
  const [selectedStarter, setSelectedStarter] = useState<string>('nallurix');
  const [screenState, setScreenState] = useState<GameScreenState>(() =>
    shouldAutostart() ? 'playing' : 'title'
  );

  const [progress, setProgress] = useState<PlayerProgress>(() => {
    if (shouldAutostart()) {
      return loadSavedProgress() ?? createInitialProgress('nallurix');
    }
    return loadSavedProgress() ?? createInitialProgress('nallurix');
  });

  const [zoneId, setZoneId] = useState<ZoneId>(() =>
    getZoneAtTile(
      Math.floor(progress.playerX / TILE_SIZE),
      Math.floor(progress.playerY / TILE_SIZE)
    )
  );
  const [nearbyNpc, setNearbyNpc] = useState<NpcDef | null>(null);
  const [inGrass, setInGrass] = useState(false);
  const [playerPos, setPlayerPos] = useState({
    x: progress.playerX,
    y: progress.playerY,
  });

  const [dialogue, setDialogue] = useState<{
    speaker: string;
    title: string;
    text: string;
    pendingBattle?: ActiveBattle;
  } | null>(null);
  const [activeBattle, setActiveBattle] = useState<ActiveBattle | null>(null);
  const [partyModalOpen, setPartyModalOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [endSnapshot, setEndSnapshot] = useState<EndRunSnapshot | null>(null);

  const overworldRef = useRef<OverworldCanvasHandle | null>(null);

  // Sync game state machine attribute to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = screenState;
  }, [screenState]);

  // Persist progress whenever playing
  useEffect(() => {
    if (screenState === 'playing') {
      saveProgress(progress);
      setSavedExists(true);
    }
  }, [progress, screenState]);

  const blurActiveElement = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleStartNew = useCallback(() => {
    soundEngine.playSelect();
    clearSavedProgress();
    const fresh = createInitialProgress(selectedStarter);
    setProgress(fresh);
    setZoneId('nallur');
    setNearbyNpc(null);
    setDialogue(null);
    setActiveBattle(null);
    setPartyModalOpen(false);
    setMarketOpen(false);
    setEndSnapshot(null);
    setPlayerPos({ x: fresh.playerX, y: fresh.playerY });
    overworldRef.current?.setPosition(fresh.playerX, fresh.playerY, 'down');
    document.body.dataset.state = 'playing';
    setScreenState('playing');
    blurActiveElement();
  }, [selectedStarter]);

  const handleContinue = useCallback(() => {
    soundEngine.playSelect();
    const saved = loadSavedProgress() ?? progress;
    setProgress(saved);
    setDialogue(null);
    setActiveBattle(null);
    setPartyModalOpen(false);
    setMarketOpen(false);
    setEndSnapshot(null);
    setPlayerPos({ x: saved.playerX, y: saved.playerY });
    overworldRef.current?.setPosition(saved.playerX, saved.playerY, saved.playerFacing);
    document.body.dataset.state = 'playing';
    setScreenState('playing');
    blurActiveElement();
  }, [progress]);

  const triggerWildEncounter = useCallback((encounterZone: ZoneId) => {
    const rolled = rollWildEncounter(encounterZone);
    const wildMon = createCreatureInstance(rolled.speciesId, rolled.level);
    soundEngine.playEncounterStart();
    setProgress((prev) => ({
      ...prev,
      seenSpecies: prev.seenSpecies.includes(rolled.speciesId)
        ? prev.seenSpecies
        : [...prev.seenSpecies, rolled.speciesId],
    }));
    setDialogue(null);
    setActiveBattle({
      kind: 'wild',
      zoneId: encounterZone,
      backdrop: ZONES[encounterZone].backdrop,
      enemyTeam: [wildMon],
      enemyIndex: 0,
    });
  }, []);

  const handleInteract = useCallback(
    (npc: NpcDef | null, standingInGrass: boolean) => {
      if (dialogue) {
        soundEngine.playSelect();
        const pending = dialogue.pendingBattle;
        setDialogue(null);
        if (pending) {
          soundEngine.playEncounterStart();
          setActiveBattle(pending);
        }
        return;
      }

      if (npc) {
        if (npc.role === 'healer') {
          soundEngine.playTempleHeal();
          overworldRef.current?.triggerShrineEffect();
          setProgress((prev) => ({ ...prev, party: healParty(prev.party) }));
          setDialogue({
            speaker: npc.name,
            title: npc.title,
            text: npc.dialogue,
          });
          return;
        }

        if (npc.role === 'merchant') {
          soundEngine.playSelect();
          setMarketOpen(true);
          return;
        }

        if ((npc.role === 'trainer' || npc.role === 'champion') && npc.team) {
          const alreadyBeaten = progress.defeatedTrainers.includes(npc.id);
          if (alreadyBeaten) {
            soundEngine.playSelect();
            setDialogue({
              speaker: npc.name,
              title: npc.title,
              text: npc.afterBattleDialogue ?? npc.dialogue,
            });
            return;
          }

          const enemyTeam = npc.team.map((t) =>
            createCreatureInstance(t.speciesId, t.level)
          );
          const seenAdds = npc.team.map((t) => t.speciesId);
          setProgress((prev) => ({
            ...prev,
            seenSpecies: Array.from(new Set([...prev.seenSpecies, ...seenAdds])),
          }));
          soundEngine.playSelect();
          setDialogue({
            speaker: npc.name,
            title: npc.title,
            text: npc.dialogue,
            pendingBattle: {
              kind: 'trainer',
              zoneId: npc.zoneId,
              backdrop: ZONES[npc.zoneId].backdrop,
              trainerId: npc.id,
              trainerName: npc.name,
              trainerTitle: npc.title,
              trainerRewardRupees: npc.rewardRupees,
              isChampion: npc.role === 'champion',
              enemyTeam,
              enemyIndex: 0,
            },
          });
          return;
        }

        soundEngine.playSelect();
        setDialogue({
          speaker: npc.name,
          title: npc.title,
          text: npc.dialogue,
        });
        return;
      }

      if (standingInGrass) {
        triggerWildEncounter(zoneId);
      }
    },
    [dialogue, progress.defeatedTrainers, triggerWildEncounter, zoneId]
  );

  const handleBattleFinish = useCallback(
    (result: BattleFinishPayload) => {
      setActiveBattle(null);

      if (result.outcome === 'lost') {
        const snap: EndRunSnapshot = {
          outcome: 'defeat',
          caughtCount: progress.caughtSpecies.length,
          totalSpecies: ALL_SPECIES_LIST.length,
          battlesWon: progress.battlesWon,
          rupees: progress.rupees,
          elapsedSeconds: Math.max(1, Math.round((Date.now() - progress.startTimeMs) / 1000)),
          hasBadge: progress.hasPalmyraBadge,
        };
        setProgress((prev) => ({
          ...prev,
          party: result.updatedParty,
          inventory: result.updatedInventory,
        }));
        setEndSnapshot(snap);
        setScreenState('gameover');
        return;
      }

      let nextCaughtCount = progress.caughtSpecies.length;
      let nextBattlesWon = progress.battlesWon;
      let nextRupees = progress.rupees + result.rupeesEarned;
      let wonChampion = false;

      setProgress((prev) => {
        const nextParty = [...result.updatedParty];
        const nextStorage = [...prev.storage];
        const nextCaught = [...prev.caughtSpecies];
        const nextSeen = [...prev.seenSpecies];

        if (result.caughtCreature) {
          if (nextParty.length < 6) {
            nextParty.push(result.caughtCreature);
          } else {
            nextStorage.push(result.caughtCreature);
          }
          if (!nextCaught.includes(result.caughtCreature.speciesId)) {
            nextCaught.push(result.caughtCreature.speciesId);
          }
          if (!nextSeen.includes(result.caughtCreature.speciesId)) {
            nextSeen.push(result.caughtCreature.speciesId);
          }
        }

        const nextDefeated =
          result.outcome === 'won' &&
          result.trainerId &&
          !prev.defeatedTrainers.includes(result.trainerId)
            ? [...prev.defeatedTrainers, result.trainerId]
            : prev.defeatedTrainers;

        const earnedWin = result.outcome === 'won' || result.outcome === 'caught';
        nextCaughtCount = nextCaught.length;
        nextBattlesWon = earnedWin ? prev.battlesWon + 1 : prev.battlesWon;
        nextRupees = prev.rupees + result.rupeesEarned;
        wonChampion = Boolean(result.isChampion && result.outcome === 'won');

        return {
          ...prev,
          party: nextParty,
          storage: nextStorage,
          caughtSpecies: nextCaught,
          seenSpecies: nextSeen,
          inventory: result.updatedInventory,
          rupees: nextRupees,
          defeatedTrainers: nextDefeated,
          hasPalmyraBadge: prev.hasPalmyraBadge || wonChampion,
          battlesWon: nextBattlesWon,
        };
      });

      if (result.isChampion && result.outcome === 'won') {
        const snap: EndRunSnapshot = {
          outcome: 'victory',
          caughtCount: nextCaughtCount,
          totalSpecies: ALL_SPECIES_LIST.length,
          battlesWon: nextBattlesWon + 1,
          rupees: nextRupees,
          elapsedSeconds: Math.max(1, Math.round((Date.now() - progress.startTimeMs) / 1000)),
          hasBadge: true,
        };
        setEndSnapshot(snap);
        setScreenState('gameover');
      }
    },
    [progress]
  );

  const handleRecoverAtShrine = useCallback(() => {
    soundEngine.playTempleHeal();
    const spawnX = (PLAYER_SPAWN.tileX + 0.5) * TILE_SIZE;
    const spawnY = (PLAYER_SPAWN.tileY + 0.5) * TILE_SIZE;
    setProgress((prev) => ({
      ...prev,
      party: healParty(prev.party),
      playerX: spawnX,
      playerY: spawnY,
      playerFacing: 'down',
    }));
    setPlayerPos({ x: spawnX, y: spawnY });
    setZoneId('nallur');
    overworldRef.current?.setPosition(spawnX, spawnY, 'down');
    overworldRef.current?.triggerShrineEffect();
    setEndSnapshot(null);
    setScreenState('playing');
    blurActiveElement();
  }, []);

  const handleBuyItem = useCallback((item: ShopItemDef) => {
    soundEngine.playCoin();
    setProgress((prev) => {
      if (prev.rupees < item.price) return prev;
      return {
        ...prev,
        rupees: prev.rupees - item.price,
        inventory: {
          ...prev.inventory,
          [item.key]: prev.inventory[item.key] + 1,
        },
      };
    });
  }, []);

  const handleSetLead = useCallback((idx: number) => {
    soundEngine.playSelect();
    setProgress((prev) => {
      if (idx <= 0 || idx >= prev.party.length) return prev;
      const next = [...prev.party];
      const [chosen] = next.splice(idx, 1);
      next.unshift(chosen);
      return { ...prev, party: next };
    });
  }, []);

  const handleHealMember = useCallback((idx: number) => {
    soundEngine.playTempleHeal();
    setProgress((prev) => {
      if (prev.inventory.nelliTonic <= 0) return prev;
      const target = prev.party[idx];
      if (!target || target.hp >= target.maxHp) return prev;
      const nextParty = prev.party.map((m, i) =>
        i === idx ? { ...m, hp: Math.min(m.maxHp, m.hp + 35) } : m
      );
      return {
        ...prev,
        party: nextParty,
        inventory: {
          ...prev.inventory,
          nelliTonic: prev.inventory.nelliTonic - 1,
        },
      };
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handlePositionSample = useCallback((x: number, y: number, facing: Direction) => {
    setPlayerPos({ x, y });
    setProgress((prev) => ({
      ...prev,
      playerX: x,
      playerY: y,
      playerFacing: facing,
    }));
  }, []);

  // Global keyboard bindings: Title Enter/Space start, Pause Esc/P, Party I, Mute M
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screenState === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          if (savedExists) {
            handleContinue();
          } else {
            handleStartNew();
          }
        }
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (partyModalOpen) {
          setPartyModalOpen(false);
          return;
        }
        if (marketOpen) {
          setMarketOpen(false);
          return;
        }
        if (dialogue) {
          setDialogue(null);
          return;
        }
        if (activeBattle) return;

        if (screenState === 'playing') {
          setScreenState('paused');
        } else if (screenState === 'paused') {
          setScreenState('playing');
        }
        return;
      }

      if (
        e.code === 'KeyI' &&
        screenState === 'playing' &&
        !activeBattle &&
        !marketOpen
      ) {
        e.preventDefault();
        soundEngine.playSelect();
        setPartyModalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeBattle,
    dialogue,
    handleContinue,
    handleStartNew,
    handleToggleMute,
    marketOpen,
    partyModalOpen,
    savedExists,
    screenState,
  ]);

  const overworldActive =
    screenState === 'playing' &&
    !activeBattle &&
    !partyModalOpen &&
    !marketOpen &&
    !dialogue;

  if (screenState === 'title') {
    return (
      <TitleScreen
        selectedStarter={selectedStarter}
        onSelectStarter={(id) => {
          soundEngine.playSelect();
          setSelectedStarter(id);
        }}
        hasSave={savedExists}
        onStartNew={handleStartNew}
        onContinue={handleContinue}
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1b1410]">
      {/* Isolated 60fps Canvas2D Jaffna Overworld */}
      <OverworldCanvas
        ref={overworldRef}
        active={overworldActive}
        initialX={progress.playerX}
        initialY={progress.playerY}
        initialFacing={progress.playerFacing}
        defeatedTrainers={progress.defeatedTrainers}
        onZoneChange={setZoneId}
        onNearbyNpcChange={setNearbyNpc}
        onGrassStateChange={setInGrass}
        onPositionSample={handlePositionSample}
        onInteract={handleInteract}
        onWildEncounter={triggerWildEncounter}
      />

      {/* World-Matched Perimeter Overworld HUD */}
      {!activeBattle && (
        <OverworldHUD
          zoneId={zoneId}
          party={progress.party}
          rupees={progress.rupees}
          caughtCount={progress.caughtSpecies.length}
          hasBadge={progress.hasPalmyraBadge}
          muted={muted}
          nearbyNpc={nearbyNpc}
          inGrass={inGrass}
          dialogue={dialogue}
          playerPos={playerPos}
          onOpenParty={() => {
            soundEngine.playSelect();
            setPartyModalOpen(true);
          }}
          onToggleMute={handleToggleMute}
          onPause={() => {
            soundEngine.playSelect();
            setScreenState('paused');
          }}
          onInteractClick={() => handleInteract(nearbyNpc, inGrass)}
          onSearchGrassClick={() => triggerWildEncounter(zoneId)}
          onDismissDialogue={() => handleInteract(null, false)}
          onTouchDir={(dir) => overworldRef.current?.setTouchDirection(dir)}
        />
      )}

      {/* Turn-Based Battle Scene */}
      {activeBattle && (
        <BattleScene
          battle={activeBattle}
          party={progress.party}
          inventory={progress.inventory}
          onFinish={handleBattleFinish}
        />
      )}

      {/* Party & Jaffna Dex Ledger */}
      {partyModalOpen && (
        <PartyDexModal
          party={progress.party}
          caughtSpecies={progress.caughtSpecies}
          seenSpecies={progress.seenSpecies}
          inventory={progress.inventory}
          rupees={progress.rupees}
          hasBadge={progress.hasPalmyraBadge}
          onSetLead={handleSetLead}
          onHealMember={handleHealMember}
          onClose={() => setPartyModalOpen(false)}
        />
      )}

      {/* Chunnakam Market Shop */}
      {marketOpen && (
        <MarketModal
          rupees={progress.rupees}
          inventory={progress.inventory}
          onBuy={handleBuyItem}
          onClose={() => setMarketOpen(false)}
        />
      )}

      {/* Pause / Victory / Game Over Modal */}
      {(screenState === 'paused' || screenState === 'gameover') && (
        <StatusModal
          mode={screenState}
          snapshot={endSnapshot}
          caughtCount={progress.caughtSpecies.length}
          totalSpecies={ALL_SPECIES_LIST.length}
          battlesWon={progress.battlesWon}
          rupees={progress.rupees}
          onResume={() => {
            soundEngine.playSelect();
            setScreenState('playing');
          }}
          onHealAtShrine={handleRecoverAtShrine}
          onContinueExploring={() => {
            soundEngine.playSelect();
            setEndSnapshot(null);
            setScreenState('playing');
          }}
          onRestart={handleStartNew}
          onReturnTitle={() => {
            soundEngine.playSelect();
            setActiveBattle(null);
            setPartyModalOpen(false);
            setMarketOpen(false);
            setDialogue(null);
            setEndSnapshot(null);
            setScreenState('title');
          }}
        />
      )}
    </div>
  );
}
