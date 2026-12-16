'use strict';
const test = require('node:test');
const assert = require('node:assert');
const data = require('../data.js');
const rules = require('../game.js');

// Seeded random function so runs are repeatable.
function seeded(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const alwaysHit = () => 0;
const alwaysMiss = () => 0.99;

function copyData() { return JSON.parse(JSON.stringify(data)); }

function toPick(d, round) {
  const run = rules.newRun(d);
  return Object.assign({}, run, { currentScreen: 'pick', roundNumber: round || 1 });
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

// ---------- newRun and moves ----------

test('newRun starts on the Title screen with nothing picked', () => {
  const run = rules.newRun(data);
  assert.deepStrictEqual(run, {
    currentScreen: 'title', roundNumber: 1, picks: [], roundResults: [], battle: null
  });
});

test('all six moves are allowed', () => {
  const mk = (screen, extra) => Object.assign({}, rules.newRun(data), { currentScreen: screen }, extra);
  assert.ok(rules.canMoveTo(mk('title'), 'howto'));
  assert.ok(rules.canMoveTo(mk('howto'), 'pick'));
  assert.ok(rules.canMoveTo(mk('pick'), 'battle'));
  assert.ok(rules.canMoveTo(mk('battle'), 'result'));
  assert.ok(rules.canMoveTo(mk('result', { roundNumber: 1 }), 'pick', data));
  assert.ok(rules.canMoveTo(mk('result', { roundNumber: 3 }), 'final', data));
  assert.ok(rules.canMoveTo(mk('final'), 'title'));
});

test('other screen pairs are refused and the state is unchanged', () => {
  const run = rules.newRun(data);
  for (const screen of ['title', 'pick', 'battle', 'result', 'final']) {
    const res = rules.moveTo(run, screen, data);
    assert.strictEqual(res.ok, false);
    assert.strictEqual(res.reason, 'That move is not allowed');
    assert.strictEqual(res.state, run);
  }
  const final = Object.assign({}, run, { currentScreen: 'final' });
  assert.strictEqual(rules.canMoveTo(final, 'pick'), false);
  assert.strictEqual(rules.canMoveTo(Object.assign({}, run, { currentScreen: 'nowhere' }), 'title'), false);
});

test('plain moves go Title, How to play, Pick', () => {
  const a = rules.moveTo(rules.newRun(data), 'howto', data);
  assert.ok(a.ok);
  assert.strictEqual(a.state.currentScreen, 'howto');
  const b = rules.moveTo(a.state, 'pick', data);
  assert.ok(b.ok);
  assert.strictEqual(b.state.currentScreen, 'pick');
  assert.strictEqual(b.state.roundNumber, 1);
});

test('Pick to Battle and Result to next are refused by moveTo with pointers to the right call', () => {
  const pick = toPick(data, 1);
  const deploy = rules.moveTo(pick, 'battle', data);
  assert.strictEqual(deploy.ok, false);
  assert.strictEqual(deploy.reason, 'Use Deploy');
  const result = Object.assign({}, pick, { currentScreen: 'result' });
  assert.strictEqual(rules.moveTo(result, 'pick', data).reason, 'Use Next round');
  assert.strictEqual(rules.moveTo(result, 'final', data).reason, 'Use Next round');
});

test('Battle to Result is refused while the round is playing and allowed once it ends', () => {
  const battle = toBattle(data, 'halden');
  const early = rules.moveTo(battle, 'result', data);
  assert.strictEqual(early.ok, false);
  assert.strictEqual(early.reason, 'The round is not over');
  const done = playOut(battle, data, alwaysHit);
  const res = rules.moveTo(done, 'result', data);
  assert.ok(res.ok);
  assert.strictEqual(res.state.currentScreen, 'result');
});

test('Final to Title gives a fresh run', () => {
  const final = Object.assign({}, rules.newRun(data), {
    currentScreen: 'final', roundNumber: 3, picks: ['halden'], roundResults: [{ outcome: 'won' }]
  });
  const res = rules.moveTo(final, 'title', data);
  assert.ok(res.ok);
  assert.deepStrictEqual(res.state, rules.newRun(data));
});

test('Battle with no battle object cannot move to Result', () => {
  const run = Object.assign({}, rules.newRun(data), { currentScreen: 'battle' });
  assert.strictEqual(rules.moveTo(run, 'result', data).ok, false);
});

// ---------- budget gate ----------

test('budget gate: all chips allowed in round 1', () => {
  for (const chip of data.chips) {
    assert.ok(rules.canPick(data, 1, chip.chipId).ok, chip.chipId);
  }
});

test('budget gate: Blazer X refused in round 3 with the allowed amount', () => {
  const res = rules.canPick(data, 3, 'blazer');
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'Over budget: $4 allowed');
  assert.ok(rules.canPick(data, 3, 'halden').ok);
  assert.ok(rules.canPick(data, 3, 'pebble').ok);
});

test('budget gate: unknown job or chip is refused, not thrown', () => {
  assert.strictEqual(rules.canPick(data, 9, 'halden').reason, 'Unknown job');
  assert.strictEqual(rules.canPick(data, 1, 'nothing').reason, 'Unknown chip');
});

test('a changed chip cost in a copy of the data changes the budget gate (NFR9.1)', () => {
  const d = copyData();
  assert.ok(rules.canPick(d, 3, 'halden').ok);
  d.chips.find((c) => c.chipId === 'halden').cost = 5;
  const res = rules.canPick(d, 3, 'halden');
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'Over budget: $4 allowed');
});

test('startBattle refuses an over-budget chip and leaves the run unchanged', () => {
  const pick3 = toPick(data, 3);
  const res = rules.startBattle(pick3, data, 'blazer');
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'Over budget: $4 allowed');
  assert.strictEqual(res.state, pick3);
});

test('startBattle records the pick and starts a full Battle', () => {
  const res = rules.startBattle(toPick(data, 1), data, 'halden');
  assert.ok(res.ok);
  assert.strictEqual(res.state.currentScreen, 'battle');
  assert.deepStrictEqual(res.state.picks, ['halden']);
  assert.deepStrictEqual(res.state.battle, {
    hearts: 3, battery: 30, catches: 0, scans: 0, log: [], outcome: 'playing', reason: ''
  });
});

test('startBattle is refused outside the Pick screen', () => {
  const res = rules.startBattle(rules.newRun(data), data, 'halden');
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'That move is not allowed');
});

// ---------- scan ----------

test('Halden H2 against the Doorbell loses no heart and uses 2 battery', () => {
  const res = rules.scan(toBattle(data, 'halden'), data, alwaysHit);
  assert.ok(res.ok);
  assert.strictEqual(res.report.heartLost, false);
  assert.strictEqual(res.report.batteryUsed, 2);
  assert.strictEqual(res.state.battle.hearts, 3);
  assert.strictEqual(res.state.battle.battery, 28);
  assert.strictEqual(res.state.battle.catches, 1);
  assert.strictEqual(res.report.line, 'Scan 1: caught');
});

test('Pebble B1 loses a heart before the roll', () => {
  const res = rules.scan(toBattle(data, 'pebble'), data, alwaysHit);
  assert.strictEqual(res.report.heartLost, true);
  assert.strictEqual(res.state.battle.hearts, 2);
  assert.strictEqual(res.report.line, 'Scan 1: caught, lost a heart');
});

test('a miss adds no catch and still spends the scan', () => {
  const res = rules.scan(toBattle(data, 'halden'), data, alwaysMiss);
  assert.strictEqual(res.report.hit, false);
  assert.strictEqual(res.state.battle.catches, 0);
  assert.strictEqual(res.state.battle.scans, 1);
  assert.strictEqual(res.state.battle.battery, 28);
  assert.strictEqual(res.report.line, 'Scan 1: missed');
});

test('scan does not edit the run it was given', () => {
  const run = toBattle(data, 'halden');
  const snapshot = JSON.stringify(run);
  rules.scan(run, data, alwaysHit);
  assert.strictEqual(JSON.stringify(run), snapshot);
});

test('the random function is called once per accepted scan', () => {
  let calls = 0;
  const counting = () => { calls += 1; return 0.99; };
  let state = toBattle(data, 'halden');
  state = rules.scan(state, data, counting).state;
  state = rules.scan(state, data, counting).state;
  assert.strictEqual(calls, 2);
});

test('seeded runs are repeatable and the log matches the counts', () => {
  const a = playOut(toBattle(data, 'halden'), data, seeded(42));
  const b = playOut(toBattle(data, 'halden'), data, seeded(42));
  assert.deepStrictEqual(a.battle, b.battle);
  const caught = a.battle.log.filter((l) => l.includes('caught')).length;
  assert.strictEqual(caught, a.battle.catches);
  assert.strictEqual(a.battle.log.length, a.battle.scans);
});

// ---------- round end ----------

test('win: reaching the catch target ends the round as won', () => {
  const done = playOut(toBattle(data, 'halden'), data, alwaysHit);
  assert.strictEqual(done.battle.outcome, 'won');
  assert.strictEqual(done.battle.catches, 5);
  assert.strictEqual(done.battle.reason, '');
});

test('loss on hearts: Pebble that always misses', () => {
  const done = playOut(toBattle(data, 'pebble'), data, alwaysMiss);
  assert.strictEqual(done.battle.outcome, 'lost');
  assert.strictEqual(done.battle.reason, 'loss-hearts');
  assert.strictEqual(done.battle.hearts, 0);
  assert.strictEqual(done.battle.scans, 3);
});

test('loss on battery: Blazer X that always misses runs the battery down', () => {
  const done = playOut(toBattle(data, 'blazer'), data, alwaysMiss);
  assert.strictEqual(done.battle.outcome, 'lost');
  assert.strictEqual(done.battle.reason, 'loss-battery');
  assert.strictEqual(done.battle.scans, 4);
});

test('win first: the scan that reaches the target while emptying hearts is a win', () => {
  const d = copyData();
  d.settings.startingHearts = 1;
  d.jobs[0].catchesToWin = 1;
  const res = rules.scan(toBattle(d, 'pebble'), d, alwaysHit);
  assert.strictEqual(res.state.battle.hearts, 0);
  assert.strictEqual(res.state.battle.outcome, 'won');
});

test('win first: the scan that reaches the target while emptying the battery is a win', () => {
  const d = copyData();
  d.jobs[0].catchesToWin = 4;
  const done = playOut(toBattle(d, 'blazer'), d, alwaysHit);
  assert.strictEqual(done.battle.scans, 4);
  assert.strictEqual(done.battle.outcome, 'won');
});

test('a scan after the round ended is refused and does not call random', () => {
  const done = playOut(toBattle(data, 'halden'), data, alwaysHit);
  let calls = 0;
  const res = rules.scan(done, data, () => { calls += 1; return 0; });
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'The round is over');
  assert.strictEqual(res.state, done);
  assert.strictEqual(calls, 0);
});

test('a scan outside the Battle screen is refused', () => {
  const res = rules.scan(rules.newRun(data), data, alwaysHit);
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'The round is over');
});

// ---------- roundResult, nextRound, finalSummary ----------

test('roundResult is refused while the round is playing', () => {
  const res = rules.roundResult(toBattle(data, 'halden'), data);
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'The round is not over');
});

test('roundResult reports outcome, reason, scans, catches, battery used and score fields', () => {
  const done = playOut(toBattle(data, 'pebble'), data, alwaysMiss);
  const res = rules.roundResult(done, data);
  assert.ok(res.ok);
  assert.deepStrictEqual(res.report, {
    roundNumber: 1, chipId: 'pebble', outcome: 'lost', reason: 'loss-hearts', scans: 3, catches: 0,
    batteryUsed: 9, dollarsSaved: 9, bonus: 0, score: 0,
    hint: data.hints.find((h) => h.hintKey === '1-pebble').text
  });
});

test('nextRound stores the result once and goes to Pick for round 2', () => {
  const done = playOut(toBattle(data, 'halden'), data, alwaysHit);
  const result = rules.moveTo(done, 'result', data).state;
  const res = rules.nextRound(result, data);
  assert.ok(res.ok);
  assert.strictEqual(res.state.currentScreen, 'pick');
  assert.strictEqual(res.state.roundNumber, 2);
  assert.strictEqual(res.state.roundResults.length, 1);
  assert.strictEqual(res.state.roundResults[0].outcome, 'won');
  assert.strictEqual(res.state.battle, null);
});

test('nextRound after round 3 goes to Final and stores the third result', () => {
  const d = data;
  let run = toBattle(d, 'halden', 3);
  run = playOut(run, d, alwaysHit);
  run = rules.moveTo(run, 'result', d).state;
  run = Object.assign({}, run, { roundResults: [{ outcome: 'won', score: 850 }, { outcome: 'lost', score: 0 }] });
  const res = rules.nextRound(run, d);
  assert.ok(res.ok);
  assert.strictEqual(res.state.currentScreen, 'final');
  assert.strictEqual(res.state.roundResults.length, 3);
});

test('nextRound is refused outside Result and while the round is playing', () => {
  assert.strictEqual(rules.nextRound(rules.newRun(data), data).ok, false);
  const playing = Object.assign({}, toBattle(data, 'halden'), { currentScreen: 'result' });
  const res = rules.nextRound(playing, data);
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'The round is not over');
});

test('finalSummary counts rounds won', () => {
  const run = Object.assign({}, rules.newRun(data), {
    currentScreen: 'final',
    roundResults: [
      { outcome: 'won', score: 850 }, { outcome: 'lost', score: 0 }, { outcome: 'won', score: 25500 }
    ]
  });
  assert.strictEqual(rules.finalSummary(run, data).report.jobsDone, 2);
  const early = rules.finalSummary(rules.newRun(data), data);
  assert.strictEqual(early.ok, false);
  assert.strictEqual(early.reason, 'The run is not over');
});

test('a full three-round play reaches Final with the right count', () => {
  let run = rules.newRun(data);
  run = rules.moveTo(run, 'howto', data).state;
  run = rules.moveTo(run, 'pick', data).state;
  // Halden wins rounds 1 and 3; round 2's threat is faster than Halden, so Blazer X is used.
  const chosen = ['halden', 'blazer', 'halden'];
  for (let round = 1; round <= 3; round += 1) {
    run = rules.startBattle(run, data, chosen[round - 1]).state;
    run = playOut(run, data, alwaysHit);
    run = rules.moveTo(run, 'result', data).state;
    run = rules.nextRound(run, data).state;
  }
  assert.strictEqual(run.currentScreen, 'final');
  assert.strictEqual(rules.finalSummary(run, data).report.jobsDone, 3);
});

// ---------- missing arguments throw ----------

test('missing arguments throw', () => {
  assert.throws(() => rules.newRun(), /Missing argument/);
  assert.throws(() => rules.canMoveTo(), /Missing argument/);
  assert.throws(() => rules.canMoveTo(rules.newRun(data)), /Missing argument/);
  assert.throws(() => rules.moveTo(rules.newRun(data), 'howto'), /Missing argument/);
  assert.throws(() => rules.canPick(data, 1), /Missing argument/);
  assert.throws(() => rules.startBattle(toPick(data), data), /Missing argument/);
  assert.throws(() => rules.scan(toBattle(data, 'halden'), data), /Missing argument/);
  assert.throws(() => rules.roundResult(null, data), /Missing argument/);
  assert.throws(() => rules.nextRound(rules.newRun(data)), /Missing argument/);
  assert.throws(() => rules.finalSummary(rules.newRun(data)), /Missing argument/);
});

test('every call throws for each missing argument (NFR7.4)', () => {
  const run = rules.newRun(data);
  const battle = toBattle(data, 'halden');
  const calls = [
    [rules.newRun, [data]],
    [rules.canMoveTo, [run, 'howto']],
    [rules.moveTo, [run, 'howto', data]],
    [rules.canPick, [data, 1, 'halden']],
    [rules.startBattle, [toPick(data), data, 'halden']],
    [rules.scan, [battle, data, alwaysHit]],
    [rules.roundResult, [battle, data]],
    [rules.nextRound, [run, data]],
    [rules.finalSummary, [run, data]],
    [rules.checkData, [data]]
  ];
  for (const [fn, args] of calls) {
    for (let missing = 0; missing < args.length; missing += 1) {
      const some = args.slice();
      some[missing] = undefined;
      assert.throws(() => fn.apply(null, some), /Missing argument/, fn.name + ' without argument ' + (missing + 1));
      const none = args.slice();
      none[missing] = null;
      assert.throws(() => fn.apply(null, none), /Missing argument/, fn.name + ' with null argument ' + (missing + 1));
    }
  }
});

test('no refusal throws and every refusal leaves the run unchanged (NFR11.1)', () => {
  const run = rules.newRun(data);
  const done = playOut(toBattle(data, 'halden'), data, alwaysHit);
  const refusals = [
    rules.moveTo(run, 'final', data),
    rules.moveTo(toPick(data), 'battle', data),
    rules.startBattle(run, data, 'halden'),
    rules.startBattle(toPick(data, 3), data, 'blazer'),
    rules.scan(done, data, alwaysHit),
    rules.roundResult(toBattle(data, 'halden'), data),
    rules.nextRound(run, data),
    rules.finalSummary(run, data)
  ];
  for (const res of refusals) {
    assert.strictEqual(res.ok, false);
    assert.strictEqual(typeof res.reason, 'string');
    assert.ok(res.reason.length > 0);
  }
  assert.strictEqual(refusals[0].state, run);
  assert.strictEqual(refusals[4].state, done);
});

test('there is no retry: the round number never goes down and results are never removed (BR3.3)', () => {
  let run = Object.assign({}, rules.newRun(data), { currentScreen: 'pick' });
  const chosen = ['halden', 'blazer', 'halden'];
  let lastRound = 1;
  let lastCount = 0;
  const watch = (state) => {
    assert.ok(state.roundNumber >= lastRound, 'roundNumber did not fall');
    assert.ok(state.roundResults.length >= lastCount, 'no result removed');
    lastRound = state.roundNumber;
    lastCount = state.roundResults.length;
  };
  for (let round = 1; round <= 3; round += 1) {
    run = rules.startBattle(run, data, chosen[round - 1]).state; watch(run);
    // moving back to Pick from Battle or Result is refused
    assert.strictEqual(rules.moveTo(run, 'pick', data).ok, false);
    run = playOut(run, data, alwaysHit); watch(run);
    run = rules.moveTo(run, 'result', data).state; watch(run);
    assert.strictEqual(rules.moveTo(run, 'battle', data).ok, false);
    run = rules.nextRound(run, data).state; watch(run);
  }
  assert.strictEqual(run.roundResults.length, 3);
  assert.strictEqual(rules.nextRound(run, data).ok, false, 'no next round after Final');
});

test('Play again gives a fresh run with no picks, results, battle or score carried over (BR6.1)', () => {
  let run = Object.assign({}, rules.newRun(data), { currentScreen: 'pick' });
  for (const chipId of ['halden', 'blazer', 'halden']) {
    run = rules.startBattle(run, data, chipId).state;
    run = playOut(run, data, alwaysHit);
    run = rules.moveTo(run, 'result', data).state;
    run = rules.nextRound(run, data).state;
  }
  assert.strictEqual(run.currentScreen, 'final');
  const again = rules.moveTo(run, 'title', data);
  assert.ok(again.ok);
  assert.deepStrictEqual(again.state, rules.newRun(data));
  assert.notStrictEqual(again.state, run);
  assert.strictEqual(run.roundResults.length, 3, 'the old run is not edited');
  const next = rules.startBattle(Object.assign({}, again.state, { currentScreen: 'pick' }), data, 'halden');
  assert.deepStrictEqual(next.state.picks, ['halden']);
  assert.strictEqual(next.state.battle.hearts, 3);
});

test('game.js also registers itself on the shared ChipQuest name', () => {
  assert.strictEqual(globalThis.ChipQuest.rules, rules);
});
