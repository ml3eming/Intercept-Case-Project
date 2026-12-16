'use strict';
// Tests for unit 4's additions to the rules and data: the hint data and the score preview.
// All numbers, chips and sentences are illustrative. Copies of the data used with a changed
// number are labelled as TEST DATA.
const test = require('node:test');
const assert = require('node:assert');
const data = require('../data.js');
const rules = require('../game.js');

const alwaysHit = () => 0;
const alwaysMiss = () => 0.99;

function copyData() { return JSON.parse(JSON.stringify(data)); }

// ---------- the hint data (step 1) ----------

test('hints: there are exactly eight, one per playable job and chip pair', () => {
  assert.strictEqual(data.hints.length, 8);
  const keys = data.hints.map((h) => h.hintKey);
  assert.strictEqual(new Set(keys).size, 8, 'no key is repeated');
  // Blazer X in job 3 is over budget and can never be played, so it has no line.
  assert.ok(!keys.includes('3-blazer'));
});

test('hints: every key is "<job number>-<chip id>" for a real job and a real chip', () => {
  for (const hint of data.hints) {
    const job = data.jobs.find((j) => j.jobNumber === hint.jobNumber);
    const chip = data.chips.find((c) => c.chipId === hint.chipId);
    assert.ok(job, hint.hintKey + ' names a real job');
    assert.ok(chip, hint.hintKey + ' names a real chip');
    assert.strictEqual(hint.hintKey, hint.jobNumber + '-' + hint.chipId);
  }
});

test('hints: every pair the budget gate allows has a line, and no refused pair has one', () => {
  for (const job of data.jobs) {
    for (const chip of data.chips) {
      const playable = rules.canPick(data, job.jobNumber, chip.chipId).ok;
      const has = data.hints.some((h) => h.hintKey === job.jobNumber + '-' + chip.chipId);
      assert.strictEqual(has, playable, job.jobNumber + '-' + chip.chipId);
    }
  }
});

test('hints: no line is empty and the fallback line is present', () => {
  for (const hint of data.hints) {
    assert.strictEqual(typeof hint.text, 'string');
    assert.ok(hint.text.trim().length > 0, hint.hintKey + ' has words');
  }
  const fallback = data.text.find((t) => t.textKey === 'hint-fallback');
  assert.ok(fallback && fallback.text.trim().length > 0);
});

test('hints: the rules return each of the eight lines for its own pair', () => {
  for (const hint of data.hints) {
    const state = Object.assign({}, rules.newRun(data), { currentScreen: 'pick', roundNumber: hint.jobNumber });
    const battle = rules.startBattle(state, data, hint.chipId).state;
    const done = rules.roundResult(Object.assign({}, battle, {
      battle: Object.assign({}, battle.battle, { outcome: 'lost', reason: 'loss-hearts' })
    }), data);
    assert.ok(done.ok);
    assert.strictEqual(done.report.hint, hint.text, hint.hintKey);
  }
});

test('hints: a pair with no entry gets the fallback line, never an empty one', () => {
  const d = copyData(); // TEST DATA
  d.hints = d.hints.filter((h) => h.hintKey !== '1-halden');
  const state = Object.assign({}, rules.newRun(d), { currentScreen: 'pick', roundNumber: 1 });
  const battle = rules.startBattle(state, d, 'halden').state;
  const done = rules.roundResult(Object.assign({}, battle, {
    battle: Object.assign({}, battle.battle, { outcome: 'won' })
  }), d);
  assert.strictEqual(done.report.hint, d.text.find((t) => t.textKey === 'hint-fallback').text);
  assert.ok(done.report.hint.length > 0);
});

test('hints: the data check accepts the data with the new entries', () => {
  assert.deepStrictEqual(rules.checkData(data), []);
});

test('settings: the three bar scales and the log length are whole numbers above zero', () => {
  for (const key of ['barScaleSpeed', 'barScalePower', 'barScaleCost', 'logLines']) {
    assert.ok(Number.isInteger(data.settings[key]) && data.settings[key] > 0, key);
  }
  // Each scale covers the largest value it has to draw, so no bar overflows.
  for (const chip of data.chips) {
    assert.ok(chip.speed <= data.settings.barScaleSpeed);
    assert.ok(chip.accuracy <= 100); // accuracy is a whole-number percentage; its bar needs no scale
    assert.ok(chip.power <= data.settings.barScalePower);
    assert.ok(chip.cost <= data.settings.barScaleCost);
  }
});

// ---------- the score preview (step 2) ----------

function toPick(d, round) {
  return Object.assign({}, rules.newRun(d), { currentScreen: 'pick', roundNumber: round });
}

function toBattle(d, chipId, round) {
  const res = rules.startBattle(toPick(d, round), d, chipId);
  assert.ok(res.ok, 'startBattle ok');
  return res.state;
}

function playOut(run, d, random) {
  let state = run;
  while (state.battle.outcome === 'playing') {
    state = rules.scan(state, d, random).state;
  }
  return state;
}

test('preview: Halden H2 in round 3 reads 500, $500 saved, 25,000, 25,500', () => {
  const res = rules.previewScore(toBattle(data, 'halden', 3), data);
  assert.ok(res.ok);
  assert.strictEqual(res.report.basePoints, 500);
  assert.strictEqual(res.report.dollarsSaved, 500);
  assert.strictEqual(res.report.bonus, 25000);
  assert.strictEqual(res.report.total, 25500);
  assert.strictEqual(res.report.basePointsText, '500');
  assert.strictEqual(res.report.dollarsSavedText, '500');
  assert.strictEqual(res.report.bonusText, '25,000');
  assert.strictEqual(res.report.totalText, '25,500');
});

test('preview: every chip and round the budget gate allows gives the figures from the data', () => {
  const expected = { '1-pebble': 9, '1-halden': 7, '1-blazer': 2, '2-pebble': 9, '2-halden': 7, '2-blazer': 2, '3-pebble': 1500, '3-halden': 500 };
  // Dollars saved written out by hand: (budget - cost) x devices; round 3 has 500 devices at a $4 budget.
  for (const job of data.jobs) {
    for (const chip of data.chips) {
      if (!rules.canPick(data, job.jobNumber, chip.chipId).ok) { continue; }
      const res = rules.previewScore(toBattle(data, chip.chipId, job.jobNumber), data);
      assert.ok(res.ok, job.jobNumber + '-' + chip.chipId);
      const saved = (job.budgetPerDevice - chip.cost) * job.devices;
      assert.strictEqual(res.report.dollarsSaved, saved);
      assert.strictEqual(res.report.dollarsSaved, expected[job.jobNumber + '-' + chip.chipId]);
      assert.strictEqual(res.report.bonus, data.settings.pointsPerDollarSaved * saved);
      assert.strictEqual(res.report.basePoints, data.settings.winPoints);
      assert.strictEqual(res.report.total, res.report.basePoints + res.report.bonus);
    }
  }
});

test('preview: gives the same total as the real round result after a win', () => {
  for (const job of data.jobs) {
    for (const chip of data.chips) {
      if (!rules.canPick(data, job.jobNumber, chip.chipId).ok) { continue; }
      const battle = toBattle(data, chip.chipId, job.jobNumber);
      const preview = rules.previewScore(battle, data).report;
      const won = Object.assign({}, battle, { battle: Object.assign({}, battle.battle, { outcome: 'won' }) });
      const real = rules.roundResult(won, data).report;
      assert.strictEqual(preview.total, real.score);
      assert.strictEqual(preview.bonus, real.bonus);
      assert.strictEqual(preview.dollarsSaved, real.dollarsSaved);
    }
  }
  // And after a round really played to a win with a hit-every-time random function.
  const done = playOut(toBattle(data, 'halden', 1), data, alwaysHit);
  assert.strictEqual(done.battle.outcome, 'won');
  assert.strictEqual(rules.previewScore(done, data).report.total, rules.roundResult(done, data).report.score);
});

test('preview: still shows the win figure when the round was lost (the panel is for "if you win")', () => {
  const lost = playOut(toBattle(data, 'pebble', 1), data, alwaysMiss);
  assert.strictEqual(lost.battle.outcome, 'lost');
  const preview = rules.previewScore(lost, data);
  assert.ok(preview.ok);
  assert.strictEqual(preview.report.total, 500 + 50 * 9);
  assert.strictEqual(rules.roundResult(lost, data).report.score, 0, 'the real result stays 0');
});

test('preview: refuses with a plain reason when no chip has been deployed', () => {
  const pick = toPick(data, 1);
  const res = rules.previewScore(pick, data);
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'No chip has been deployed');
  assert.strictEqual(res.state, pick, 'the run comes back unchanged');
  // Round 2's Pick screen after a finished round 1: a pick exists but none for this round.
  const done = playOut(toBattle(data, 'halden', 1), data, alwaysHit);
  const result = rules.moveTo(done, 'result', data).state;
  const next = rules.nextRound(result, data).state;
  assert.strictEqual(next.currentScreen, 'pick');
  assert.strictEqual(rules.previewScore(next, data).ok, false);
});

test('preview: changes neither the run nor the data', () => {
  const battle = toBattle(data, 'halden', 3);
  const runBefore = JSON.stringify(battle);
  const dataBefore = JSON.stringify(data);
  rules.previewScore(battle, data);
  rules.previewScore(battle, data);
  assert.strictEqual(JSON.stringify(battle), runBefore);
  assert.strictEqual(JSON.stringify(data), dataBefore);
  assert.strictEqual(battle.battle.outcome, 'playing', 'the live battle is not marked won');
  assert.strictEqual(rules.previewScore(battle, data).state, battle, 'the same run object comes back');
});

test('preview: writes numbers of 1,000 and over with a comma and smaller ones without', () => {
  const d = copyData(); // TEST DATA: a job with a big saving
  d.jobs[0].devices = 1000;
  const res = rules.previewScore(toBattle(d, 'halden', 1), d);
  assert.strictEqual(res.report.dollarsSaved, 7000);
  assert.strictEqual(res.report.dollarsSavedText, '7,000');
  assert.strictEqual(res.report.bonusText, '350,000');
  assert.strictEqual(res.report.totalText, '350,500');
  assert.strictEqual(res.report.basePointsText, '500');
});

test('preview: follows the data file (a changed win value and bonus value change the figures)', () => {
  const d = copyData(); // TEST DATA
  d.settings.winPoints = 1000;
  d.settings.pointsPerDollarSaved = 10;
  const res = rules.previewScore(toBattle(d, 'halden', 1), d);
  assert.strictEqual(res.report.basePoints, 1000);
  assert.strictEqual(res.report.bonus, 70);
  assert.strictEqual(res.report.total, 1070);
  assert.strictEqual(res.report.totalText, '1,070');
});

test('preview: a missing argument throws, as every other call does', () => {
  assert.throws(() => rules.previewScore(undefined, data), /Missing argument: run/);
  assert.throws(() => rules.previewScore(toBattle(data, 'halden', 1), undefined), /Missing argument: data/);
});
