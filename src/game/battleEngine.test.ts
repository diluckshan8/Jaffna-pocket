import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attemptCatch,
  awardExperience,
  calculateCatchChance,
  calculateDamage,
  chooseEnemyMove,
  createCreatureInstance,
  getTypeEffectiveness,
  hasUsablePartyMember,
  healParty,
} from './battleEngine';

test('type effectiveness enforces Jaffna elemental triangle', () => {
  assert.equal(getTypeEffectiveness('Fire', 'Flora'), 1.6);
  assert.equal(getTypeEffectiveness('Water', 'Fire'), 1.6);
  assert.equal(getTypeEffectiveness('Flora', 'Water'), 1.6);
  assert.equal(getTypeEffectiveness('Volt', 'Water'), 1.6);
  assert.equal(getTypeEffectiveness('Earth', 'Volt'), 1.6);
  assert.equal(getTypeEffectiveness('Fire', 'Water'), 0.65);
});

test('super effective moves deal significantly more damage than resisted moves', () => {
  const nallurix = createCreatureInstance('nallurix', 6);
  const palmyro = createCreatureInstance('palmyro', 6);
  const lagoona = createCreatureInstance('lagoona', 6);
  const fixedRng = () => 0.5;

  const vsFlora = calculateDamage(nallurix, palmyro, 'ember_plume', fixedRng);
  const vsWater = calculateDamage(nallurix, lagoona, 'ember_plume', fixedRng);

  assert.equal(vsFlora.effectiveness, 1.6);
  assert.equal(vsWater.effectiveness, 0.65);
  assert.ok(vsFlora.damage > vsWater.damage * 1.8);
});

test('weakened wild creatures have much higher catch probability and gold orbs boost rate', () => {
  const fullHp = createCreatureInstance('koralith', 7);
  const lowHp = { ...fullHp, hp: Math.max(1, Math.round(fullHp.maxHp * 0.12)) };

  const fullChance = calculateCatchChance(fullHp, 1.0);
  const lowChance = calculateCatchChance(lowHp, 1.0);
  const goldChance = calculateCatchChance(lowHp, 1.85);

  assert.ok(lowChance > fullChance);
  assert.ok(goldChance >= lowChance);

  const guaranteed = attemptCatch(lowHp, 1.85, () => 0.01);
  assert.equal(guaranteed.caught, true);
  assert.equal(guaranteed.wobbles, 3);

  const failed = attemptCatch(fullHp, 1.0, () => 0.99);
  assert.equal(failed.caught, false);
});

test('awardExperience levels up creature, increases stats, and unlocks moves', () => {
  const starter = createCreatureInstance('palmyro', 4);
  const beforeMaxHp = starter.maxHp;
  const result = awardExperience(starter, 250);

  assert.equal(result.leveledUp, true);
  assert.ok(result.newLevel > starter.level);
  assert.ok(result.updated.maxHp > beforeMaxHp);
  assert.ok(result.updated.moves.length >= starter.moves.length);
});

test('enemy AI prefers super effective move and party health helpers detect defeat', () => {
  const enemy = createCreatureInstance('sanguvolt', 8);
  const playerWater = createCreatureInstance('lagoona', 7);
  const chosen = chooseEnemyMove(enemy, playerWater, () => 0.5);
  assert.ok(chosen === 'beacon_bolt' || chosen === 'causeway_spark');

  const faintedParty = [{ ...playerWater, hp: 0 }];
  assert.equal(hasUsablePartyMember(faintedParty), false);

  const healed = healParty(faintedParty);
  assert.equal(hasUsablePartyMember(healed), true);
  assert.equal(healed[0].hp, healed[0].maxHp);
});
