'use strict';
// Tests of the balance simulation pieces (unit 3). Small run counts and seeded or fixed
// random functions keep them quick; no test writes a file. All numbers are illustrative.
const test = require('node:test');
const assert = require('node:assert');
const sim = require('../sim/sim.js');

// ---------- Step 1: options and generator ----------

test('options: no words gives the defaults', () => {
  const r = sim.parseOptions([]);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.settings, { seed: 1, runs: 10000, save: false });
});

test('options: seed, runs and save are read', () => {
  const r = sim.parseOptions(['--seed', '42', '--runs', '20000', '--save']);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.settings, { seed: 42, runs: 20000, save: true });
});

test('options: seed limits are 0 and 2147483647', () => {
  assert.strictEqual(sim.parseOptions(['--seed', '0']).ok, true);
  assert.strictEqual(sim.parseOptions(['--seed', '2147483647']).ok, true);
  assert.strictEqual(sim.parseOptions(['--seed', '2147483648']).ok, false);
});

test('options: runs limits are 10000 and 10000000 on the command line', () => {
  assert.strictEqual(sim.parseOptions(['--runs', '10000']).ok, true);
  assert.strictEqual(sim.parseOptions(['--runs', '10000000']).ok, true);
  assert.strictEqual(sim.parseOptions(['--runs', '9999']).ok, false);
  assert.strictEqual(sim.parseOptions(['--runs', '100']).ok, false);
  assert.strictEqual(sim.parseOptions(['--runs', '10000001']).ok, false);
});

test('options: the tests can lower the runs floor', () => {
  const r = sim.parseOptions(['--runs', '200'], 1);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.settings.runs, 200);
});

test('options: bad values are refused with a sentence that does not repeat the value', () => {
  const bad = [
    ['--seed', '-5'], ['--seed', '1.5'], ['--seed', '0x10'], ['--seed', '+3'],
    ['--seed', 'abc'], ['--seed', ''], ['--seed'], ['--runs', '1e5'], ['--runs'],
    ['--seed', '--save'], ['--seed', '99999999999999999999']
  ];
  for (const argv of bad) {
    const r = sim.parseOptions(argv);
    assert.strictEqual(r.ok, false, argv.join(' '));
    assert.ok(r.message.length > 0 && r.message.split('\n').length === 1);
    for (const piece of argv.slice(1)) {
      if (piece.length > 2) { assert.ok(!r.message.includes(piece), 'echoed ' + piece); }
    }
  }
});

test('options: unknown words and repeats are refused without echoing the word', () => {
  for (const argv of [['--bogus'], ['stuff'], ['--seed=5'], ['--save', '--save'], ['--seed', '1', '--seed', '2']]) {
    const r = sim.parseOptions(argv);
    assert.strictEqual(r.ok, false, argv.join(' '));
    assert.ok(!r.message.includes('bogus') && !r.message.includes('stuff') && !r.message.includes('=5'));
  }
  assert.strictEqual(sim.parseOptions('not a list').ok, true, 'a non-list means no words');
});

test('generator: the same seed gives the same first 1000 numbers', () => {
  const a = sim.makeGenerator(7);
  const b = sim.makeGenerator(7);
  for (let i = 0; i < 1000; i += 1) { assert.strictEqual(a(), b()); }
});

test('generator: a different seed gives a different sequence', () => {
  const a = sim.makeGenerator(7);
  const b = sim.makeGenerator(8);
  let same = 0;
  for (let i = 0; i < 100; i += 1) { if (a() === b()) { same += 1; } }
  assert.ok(same < 5);
});

test('generator: every number is from 0 up to but not including 1, and they spread out', () => {
  const g = sim.makeGenerator(0);
  let sum = 0;
  for (let i = 0; i < 5000; i += 1) {
    const n = g();
    assert.ok(n >= 0 && n < 1);
    sum += n;
  }
  assert.ok(sum / 5000 > 0.45 && sum / 5000 < 0.55);
});

// ---------- Step 2: round player, table and targets ----------

const RULES = sim.RULES;
const REAL = sim.DATA;

// A copy of the data used as labelled test data; the real object is never changed.
function copyOfData() { return JSON.parse(JSON.stringify(REAL)); }
function chipOf(data, id) { return data.chips.find((c) => c.chipId === id); }
const ALWAYS_HIT = () => 0;
const ALWAYS_MISS = () => 0.99;

test('round player: always-hit Halden H2 wins Doorbell, always-miss loses it', () => {
  assert.strictEqual(sim.playCell(REAL, 1, 'halden', ALWAYS_HIT), true);
  assert.strictEqual(sim.playCell(REAL, 1, 'halden', ALWAYS_MISS), false);
});

test('round player: later rounds are reached through the rules with the cheapest earlier chip', () => {
  assert.strictEqual(sim.playCell(REAL, 2, 'blazer', ALWAYS_HIT), true);
  assert.strictEqual(sim.playCell(REAL, 3, 'halden', ALWAYS_HIT), true);
  assert.strictEqual(sim.cheapestOf(sim.allowedChips(REAL, 3)).chipId, 'pebble');
});

test('round player: a full run goes Title to Final and returns the rules score and wins', () => {
  const r = sim.playFullRun(REAL, (n, allowed) => allowed[allowed.length - 1].chipId, ALWAYS_HIT);
  assert.ok(Number.isInteger(r.score) && r.score >= 0);
  assert.ok(r.wins >= 0 && r.wins <= 3);
  const best = sim.playFullRun(REAL, (n, allowed) => (n === 1 ? 'halden' : allowed.find((c) => c.chipId === (n === 2 ? 'blazer' : 'halden')).chipId), ALWAYS_HIT);
  assert.strictEqual(best.wins, 3);
});

test('round player: a round that passes 200 scans is a fault naming the round and chip', () => {
  const stuck = copyOfData();
  Object.assign(chipOf(stuck, 'pebble'), { power: 0, accuracy: 0, speed: 9 });
  assert.deepStrictEqual(RULES.checkData(stuck), []);
  assert.throws(() => sim.playCell(stuck, 1, 'pebble', ALWAYS_MISS), (e) => {
    return e.simFault === true && e.message.includes('Round 1') && e.message.includes('pebble') && e.message.includes('200');
  });
});

test('round player: a refused move or an empty round is a fault, not a crash', () => {
  const closed = copyOfData();
  closed.chips.forEach((c) => { c.cost = 99; });
  assert.throws(() => sim.playCell(closed, 2, 'pebble', ALWAYS_HIT), (e) => e.simFault === true);
  assert.throws(() => sim.playFullRun(closed, () => 'pebble', ALWAYS_HIT), (e) => e.simFault === true);
  assert.throws(() => sim.playCell(REAL, 3, 'blazer', ALWAYS_HIT), (e) => e.simFault === true, 'the gate refuses Blazer X in Sensors');
});

test('table: Blazer X in Sensors is "not allowed" with the gate words and no runs', () => {
  const cells = sim.buildTable(REAL, 50, sim.makeGenerator(1));
  assert.strictEqual(cells.length, 9);
  const cell = cells.find((c) => c.roundNumber === 3 && c.chipId === 'blazer');
  assert.strictEqual(cell.allowed, false);
  assert.strictEqual(cell.runs, 0);
  assert.strictEqual(cell.winRate, null);
  assert.strictEqual(cell.reason, 'Over budget: $4 allowed');
  assert.strictEqual(cells.filter((c) => c.allowed).length, 8);
});

test('table: rates have one decimal and match wins over runs', () => {
  const cells = sim.buildTable(REAL, 200, sim.makeGenerator(3));
  cells.filter((c) => c.allowed).forEach((c) => {
    assert.strictEqual(c.runs, 200);
    assert.strictEqual(c.winRate, Math.round(c.wins * 1000 / c.runs) / 10);
    assert.strictEqual(Number(c.winRate.toFixed(1)), c.winRate, 'one decimal at most');
  });
  assert.strictEqual(sim.percentOf(1, 3), 33.3);
  assert.strictEqual(sim.percentOf(0, 0), 0);
});

test('table: the same seed gives the same table and the real data is unchanged', () => {
  const before = JSON.stringify(REAL);
  const a = sim.buildTable(REAL, 100, sim.makeGenerator(5));
  const b = sim.buildTable(REAL, 100, sim.makeGenerator(5));
  assert.deepStrictEqual(a, b);
  assert.strictEqual(JSON.stringify(REAL), before);
});

test('targets: there are nine rows, three for each round', () => {
  assert.strictEqual(sim.TARGETS.length, 9);
  [1, 2, 3].forEach((n) => assert.strictEqual(sim.TARGETS.filter((t) => t.roundNumber === n).length, 3));
  assert.strictEqual(sim.ABOUT_ZERO_LIMIT, 5);
  assert.strictEqual(sim.TARGETS.find((t) => t.roundNumber === 1 && t.chipId === 'blazer').kind, 'atMost');
});

test('targets: each kind is met by its rule, on the edge too', () => {
  const cell = (rate, allowed) => ({ allowed: allowed !== false, winRate: rate });
  assert.strictEqual(sim.meetsTarget(cell(90), { kind: 'atLeast', limit: 90 }), true);
  assert.strictEqual(sim.meetsTarget(cell(89.9), { kind: 'atLeast', limit: 90 }), false);
  assert.strictEqual(sim.meetsTarget(cell(25), { kind: 'atMost', limit: 25 }), true);
  assert.strictEqual(sim.meetsTarget(cell(25.1), { kind: 'atMost', limit: 25 }), false);
  assert.strictEqual(sim.meetsTarget(cell(5), { kind: 'aboutZero', limit: 5 }), true);
  assert.strictEqual(sim.meetsTarget(cell(5.1), { kind: 'aboutZero', limit: 5 }), false);
  assert.strictEqual(sim.meetsTarget(cell(null, false), { kind: 'notAllowed', limit: null }), true);
  assert.strictEqual(sim.meetsTarget(cell(0), { kind: 'notAllowed', limit: null }), false);
  assert.strictEqual(sim.meetsTarget(cell(null, false), { kind: 'atLeast', limit: 90 }), false);
  assert.strictEqual(sim.meetsTarget(null, { kind: 'atMost', limit: 0 }), false);
});

test('targets: target words for the report', () => {
  assert.strictEqual(sim.describeTarget({ kind: 'atLeast', limit: 90 }), 'at least 90%');
  assert.strictEqual(sim.describeTarget({ kind: 'atMost', limit: 0 }), 'at most 0%');
  assert.strictEqual(sim.describeTarget({ kind: 'aboutZero', limit: 5 }), 'about 0% (at most 5%)');
  assert.strictEqual(sim.describeTarget({ kind: 'notAllowed', limit: null }), 'not allowed');
});

test('targets: a copy of the data with a weak Halden H2 fails its Doorbell target', () => {
  const weak = copyOfData();
  chipOf(weak, 'halden').accuracy = 20;
  const cells = sim.buildTable(weak, 200, sim.makeGenerator(1));
  const result = sim.checkTargets(cells);
  assert.strictEqual(result.allMet, false);
  const row = result.rows.find((r) => r.target.roundNumber === 1 && r.target.chipId === 'halden');
  assert.strictEqual(row.met, false);
  assert.ok(result.failed.includes(row));
  assert.strictEqual(result.rows.length, 9);
});

// ---------- Step 3: strategies and score spread ----------

// A known small round: three chips with made-up numbers (test data).
const ALLOWED = [
  { chipId: 'a', speed: 3, cost: 5 },
  { chipId: 'b', speed: 9, cost: 2 },
  { chipId: 'c', speed: 6, cost: 2 }
];
const cell = (roundNumber, chipId, winRate) => ({ roundNumber, chipId, allowed: winRate !== null, winRate });

test('strategies: fastest and cheapest pick among the allowed chips', () => {
  assert.strictEqual(sim.makeChooser('always fastest', [])(1, ALLOWED, ALWAYS_HIT), 'b');
  assert.strictEqual(sim.makeChooser('always cheapest', [])(1, ALLOWED, ALWAYS_HIT), 'b', 'tie on cost goes to the earlier chip');
  const slow = [ALLOWED[0], ALLOWED[2]];
  assert.strictEqual(sim.makeChooser('always fastest', [])(1, slow, ALWAYS_HIT), 'c');
  assert.strictEqual(sim.makeChooser('always cheapest', [])(1, slow, ALWAYS_HIT), 'c');
});

test('strategies: random is equally likely, uses the given random function, never leaves the list', () => {
  const pick = sim.makeChooser('random', []);
  assert.strictEqual(pick(1, ALLOWED, () => 0), 'a');
  assert.strictEqual(pick(1, ALLOWED, () => 0.5), 'b');
  assert.strictEqual(pick(1, ALLOWED, () => 0.99), 'c');
  assert.strictEqual(pick(1, ALLOWED, () => 1), 'c', 'even an out-of-range 1 stays in the list');
  const g = sim.makeGenerator(2);
  const seen = new Set();
  for (let i = 0; i < 100; i += 1) { seen.add(pick(1, ALLOWED, g)); }
  assert.strictEqual(seen.size, 3);
});

test('strategies: best match takes the highest rate, ties to the lower cost, then data order', () => {
  const pick = (cells) => sim.makeChooser('best match', cells)(1, ALLOWED, ALWAYS_HIT);
  assert.strictEqual(pick([cell(1, 'a', 80), cell(1, 'b', 50), cell(1, 'c', 60)]), 'a');
  assert.strictEqual(pick([cell(1, 'a', 70), cell(1, 'b', 70), cell(1, 'c', 70)]), 'b', 'cost 2 beats cost 5; b is before c');
  assert.strictEqual(pick([cell(1, 'a', 0), cell(1, 'b', 0), cell(1, 'c', 0)]), 'b', 'all 0.0 goes to the lower cost');
  assert.strictEqual(pick([cell(1, 'a', 10), cell(1, 'b', 40), cell(1, 'c', 40)]), 'b');
  assert.strictEqual(pick([cell(1, 'a', 10), cell(2, 'b', 99), cell(1, 'c', 5)]), 'a', 'only this round counts; a missing cell is last');
});

test('strategies: an unknown strategy is a fault', () => {
  assert.throws(() => sim.makeChooser('luckiest', []), (e) => e.simFault === true);
});

test('strategies: full runs through the real rules give scores and wins', () => {
  const cells = sim.buildTable(REAL, 100, sim.makeGenerator(1));
  sim.STRATEGY_NAMES.forEach((name) => {
    const results = sim.playStrategy(REAL, name, cells, 50, sim.makeGenerator(9));
    assert.strictEqual(results.length, 50, name);
    results.forEach((r) => {
      assert.ok(Number.isInteger(r.score) && r.score >= 0, name);
      assert.ok(r.wins >= 0 && r.wins <= 3, name);
      assert.strictEqual(r.score === 0, r.wins === 0, 'a lost round scores 0 and a win scores more');
    });
  });
  assert.deepStrictEqual(sim.STRATEGY_NAMES, ['always fastest', 'always cheapest', 'random', 'best match']);
});

test('spread: nearest-rank percentiles on known lists', () => {
  const ten = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.strictEqual(sim.nearestRank(ten, 25), 3, 'ceil(2.5) = position 3');
  assert.strictEqual(sim.nearestRank(ten, 50), 5);
  assert.strictEqual(sim.nearestRank(ten, 75), 8);
  assert.strictEqual(sim.nearestRank(ten, 90), 9);
  assert.strictEqual(sim.nearestRank(ten, 100), 10);
  const hundred = Array.from({ length: 100 }, (_, i) => i + 1);
  assert.strictEqual(sim.nearestRank(hundred, 33), 33, 'no rounding surprise at exact positions');
  assert.strictEqual(sim.nearestRank(hundred, 66), 66);
});

test('spread: percentiles when there is one score or two scores', () => {
  assert.strictEqual(sim.nearestRank([7], 25), 7);
  assert.strictEqual(sim.nearestRank([7], 90), 7);
  assert.strictEqual(sim.nearestRank([4, 9], 25), 4);
  assert.strictEqual(sim.nearestRank([4, 9], 50), 4);
  assert.strictEqual(sim.nearestRank([4, 9], 75), 9);
  assert.strictEqual(sim.nearestRank([], 50), 0);
});

test('spread: the figures and wins mix for a known list', () => {
  const results = [
    { score: 0, wins: 0 }, { score: 0, wins: 0 }, { score: 600, wins: 1 }, { score: 1100, wins: 2 },
    { score: 1600, wins: 3 }, { score: 2000, wins: 3 }, { score: 0, wins: 0 }, { score: 700, wins: 1 }
  ];
  const s = sim.makeSpread('x', results, 4);
  assert.strictEqual(s.strategy, 'x');
  assert.strictEqual(s.runs, 8);
  assert.strictEqual(s.average, 750);
  assert.strictEqual(s.lowest, 0);
  assert.strictEqual(s.highest, 2000);
  assert.strictEqual(s.p25, 0);
  assert.strictEqual(s.median, 600);
  assert.strictEqual(s.p75, 1100, 'sorted 0 0 0 600 700 1100 1600 2000: position ceil(6) = 6');
  assert.strictEqual(s.p90, 2000);
  assert.deepStrictEqual(s.winsMix, [37.5, 25, 12.5, 25]);
});

test('spread: the wins mix adds to 100 percent for real runs, and an empty list does not crash', () => {
  const cells = sim.buildTable(REAL, 50, sim.makeGenerator(2));
  const results = sim.playStrategy(REAL, 'random', cells, 120, sim.makeGenerator(4));
  const s = sim.makeSpread('random', results, 4);
  const total = s.winsMix.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(total - 100) <= 0.2, 'total ' + total);
  assert.deepStrictEqual(sim.makeSpread('none', [], 4).winsMix, [0, 0, 0, 0]);
  assert.strictEqual(sim.makeSpread('none', [], 4).average, 0);
});

// ---------- Step 4: tier proposal ----------

// Made-up pooled results (test data): scores 0 to 99, wins rising with the score.
const POOLED = Array.from({ length: 100 }, (_, i) => ({ score: i, wins: Math.min(3, Math.floor(i / 29)) }));

function assertNoGapNoOverlap(bands, pooled) {
  assert.strictEqual(bands[0].lowestScore, 0);
  for (let i = 1; i < bands.length; i += 1) {
    assert.strictEqual(bands[i].lowestScore, bands[i - 1].highestScore + 1, 'band ' + (i + 1));
  }
  const top = Math.max.apply(null, pooled.map((r) => r.score));
  assert.strictEqual(bands[bands.length - 1].highestScore, top);
  assert.strictEqual(bands.reduce((s, b) => s + b.runs, 0), pooled.length, 'every run is in exactly one band');
}

test('tiers: bands start at 0 and the 33rd, 66th and 90th percentiles by nearest rank', () => {
  const t = sim.proposeTiers(POOLED, 4);
  assert.deepStrictEqual(t.bands.map((b) => [b.lowestScore, b.highestScore]), [[0, 31], [32, 64], [65, 88], [89, 99]]);
  assert.deepStrictEqual(t.bands.map((b) => b.name), ['Tier 1', 'Tier 2', 'Tier 3', 'Tier 4']);
  assert.deepStrictEqual(t.notes, []);
  assertNoGapNoOverlap(t.bands, POOLED);
});

test('tiers: shares of runs and the wins mix per band', () => {
  const t = sim.proposeTiers(POOLED, 4);
  assert.deepStrictEqual(t.bands.map((b) => b.shareOfRuns), [32, 33, 24, 11]);
  assert.deepStrictEqual(t.bands[3].winsMix, [0, 0, 0, 100], 'scores 89 to 99 all have 3 wins in this test data');
  assert.deepStrictEqual(t.bands[0].winsMix, [90.6, 9.4, 0, 0]);
  assert.strictEqual(t.topBandFewerWins, 0);
  assert.strictEqual(t.topBandRuns, 11);
});

test('tiers: the lucky-win line counts top-band runs with fewer than 3 wins', () => {
  const lucky = POOLED.map((r) => (r.score === 95 ? { score: 95, wins: 1 } : r));
  const t = sim.proposeTiers(lucky, 4);
  assert.strictEqual(t.topBandFewerWins, 9.1);
});

test('tiers: a 33rd percentile of 0 moves tier 2 up to the next distinct score, with a note', () => {
  const zeros = Array.from({ length: 60 }, () => ({ score: 0, wins: 0 }));
  const rest = Array.from({ length: 40 }, (_, i) => ({ score: 100 + i, wins: 1 }));
  const pooled = zeros.concat(rest);
  const t = sim.proposeTiers(pooled, 4);
  assert.strictEqual(t.bands.length, 4);
  assert.strictEqual(t.bands[1].lowestScore, 100);
  assert.strictEqual(t.bands[0].highestScore, 99);
  assert.strictEqual(t.notes.length, 1);
  assert.ok(t.notes[0].includes('Tier 2') && t.notes[0].includes('100'));
  assertNoGapNoOverlap(t.bands, pooled);
});

test('tiers: equal later cut points move apart one after another', () => {
  const pooled = [0, 0, 0, 10, 10, 10, 10, 10, 10, 20].map((score) => ({ score, wins: 0 }));
  const t = sim.proposeTiers(pooled, 4);
  assert.deepStrictEqual(t.bands.map((b) => b.lowestScore), [0, 10, 20]);
  assert.ok(t.notes.some((n) => n.includes('Tier 3')));
  assertNoGapNoOverlap(t.bands, pooled);
});

test('tiers: with fewer than four distinct scores fewer bands are made and the report says so', () => {
  const pooled = [0, 0, 500, 500].map((score) => ({ score, wins: score === 0 ? 0 : 3 }));
  const t = sim.proposeTiers(pooled, 4);
  assert.strictEqual(t.bands.length, 2);
  assert.ok(t.notes.some((n) => n.startsWith('Only 2 distinct bands')));
  assertNoGapNoOverlap(t.bands, pooled);
  const one = sim.proposeTiers([{ score: 0, wins: 0 }, { score: 0, wins: 0 }], 4);
  assert.strictEqual(one.bands.length, 1);
  assert.ok(one.notes.some((n) => n.startsWith('Only 1 distinct band ')));
  assert.deepStrictEqual([one.bands[0].lowestScore, one.bands[0].highestScore], [0, 0]);
});

test('tiers: no runs gives no bands and a sentence; real strategies make a gap-free proposal', () => {
  assert.strictEqual(sim.proposeTiers([], 4).bands.length, 0);
  assert.ok(sim.proposeTiers([], 4).notes.length === 1);
  const cells = sim.buildTable(REAL, 100, sim.makeGenerator(1));
  const g = sim.makeGenerator(6);
  const pooled = [];
  sim.STRATEGY_NAMES.forEach((name) => { sim.playStrategy(REAL, name, cells, 80, g).forEach((r) => pooled.push(r)); });
  assertNoGapNoOverlap(sim.proposeTiers(pooled, 4).bands, pooled);
});

test('tiers: the proposal changes nothing in the data', () => {
  const before = JSON.stringify(REAL);
  sim.proposeTiers(POOLED, 4);
  assert.strictEqual(JSON.stringify(REAL), before);
  assert.deepStrictEqual(REAL.tiers.map((t) => [t.lowestScore, t.highestScore]),
    [[0, 25499], [25500, 26349], [26350, 26949], [26950, undefined]]);
});

// ---------- Step 5: number proposals ----------

// Test data: a copy where Blazer X uses less battery per scan, so it can win Doorbell.
function brokenBlazer() {
  const d = copyOfData();
  chipOf(d, 'blazer').power = 6;
  return d;
}
function failedRows(data, runs) {
  return sim.checkTargets(sim.buildTable(data, runs, sim.makeGenerator(1))).failed;
}

test('proposals: there are 21 numbers with 6 changes each, smallest first, in data-file order', () => {
  const list = sim.listChanges(REAL);
  assert.strictEqual(list.length, 126);
  for (let i = 1; i < list.length; i += 1) { assert.ok(list[i].size >= list[i - 1].size); }
  const first = list.slice(0, 4).map((c) => [c.list, c.index, c.number.key, c.size, c.direction]);
  assert.deepStrictEqual(first, [
    ['chips', 0, 'speed', 1, 1], ['chips', 0, 'speed', 1, -1], ['chips', 0, 'accuracy', 1, 1], ['chips', 0, 'accuracy', 1, -1]
  ]);
  const sizeOne = list.filter((c) => c.size === 1);
  assert.strictEqual(sizeOne.length, 42);
  assert.strictEqual(sizeOne[24].list, 'jobs', 'chips (12 numbers, both ways) come before jobs');
  assert.deepStrictEqual(sizeOne.slice(24, 26).map((c) => c.number.key), ['battery', 'battery']);
});

test('proposals: changes are skipped for a number below 0, accuracy above 100, equal speeds or a failed check', () => {
  const change = (list, index, key, size, direction) => {
    const numbers = list === 'chips' ? [['speed', 1], ['accuracy', 5], ['power', 1], ['cost', 1]] : [['battery', 5], ['threatSpeed', 1], ['catchesToWin', 1]];
    const found = numbers.find((n) => n[0] === key);
    return { list, index, number: { key, step: found[1], label: key }, size, direction };
  };
  assert.strictEqual(sim.applyChange(REAL, change('chips', 0, 'cost', 2, -1)), null, 'cost 1 down two steps is below 0');
  assert.strictEqual(sim.applyChange(REAL, change('chips', 2, 'accuracy', 3, 1)), null, '90 up 15 is above 100');
  assert.strictEqual(sim.applyChange(REAL, change('chips', 0, 'speed', 1, 1)), null, 'Pebble B1 speed 4 equals the Doorbell threat speed');
  assert.strictEqual(sim.applyChange(REAL, change('jobs', 0, 'threatSpeed', 1, -1)), null, 'threat 3 equals Pebble B1 speed');
  assert.strictEqual(sim.applyChange(REAL, change('jobs', 1, 'catchesToWin', 3, 1)).to, 9);
  const ok = sim.applyChange(REAL, change('chips', 1, 'accuracy', 1, -1));
  assert.deepStrictEqual([ok.from, ok.to], [80, 75]);
  assert.strictEqual(chipOf(REAL, 'halden').accuracy, 80, 'the real data is not touched');
  assert.strictEqual(chipOf(ok.data, 'halden').accuracy, 75);
});

test('proposals: a broken copy gets a proposal that fixes it, listed with words and not applied', () => {
  const broken = brokenBlazer();
  const rows = failedRows(broken, 200);
  assert.strictEqual(rows.length, 1);
  const found = sim.proposeNumbers(broken, rows, 1, 200, { trialRuns: 200 });
  assert.ok(found.length >= 1 && found.length <= 5);
  assert.strictEqual(found[0].description, 'Blazer X power from 6 to 7');
  assert.strictEqual(found[0].path, 'chips[2].power');
  assert.deepStrictEqual([found[0].from, found[0].to, found[0].size], [6, 7, 1]);
  assert.ok(found[0].result.includes('round 1 Blazer X at most 0%'));
  assert.ok(found[0].result.includes('200 runs per cell'));
  assert.strictEqual(chipOf(broken, 'blazer').power, 6, 'the copy that was handed in is unchanged too');
  for (let i = 1; i < found.length; i += 1) { assert.ok(found[i].size >= found[i - 1].size, 'smallest first'); }
  // Each listed change really does fix the copy when applied to a fresh copy.
  found.forEach((p) => {
    const fresh = JSON.parse(JSON.stringify(broken));
    const parts = p.path.match(/^(\w+)\[(\d+)\]\.(\w+)$/);
    fresh[parts[1]][Number(parts[2])][parts[3]] = p.to;
    assert.strictEqual(sim.checkTargets(sim.buildTable(fresh, 200, sim.makeGenerator(1))).allMet, true, p.description);
  });
});

test('proposals: the real data object is unchanged afterwards (NFR7.4) and the list is the same twice', () => {
  const before = JSON.stringify(REAL);
  const broken = brokenBlazer();
  const rows = failedRows(broken, 200);
  const a = sim.proposeNumbers(broken, rows, 1, 200, { trialRuns: 200 });
  const b = sim.proposeNumbers(broken, rows, 1, 200, { trialRuns: 200 });
  assert.deepStrictEqual(a, b);
  assert.strictEqual(JSON.stringify(REAL), before);
});

test('proposals: at most five are listed', () => {
  const broken = brokenBlazer();
  const found = sim.proposeNumbers(broken, failedRows(broken, 200), 1, 200, { trialRuns: 200 });
  assert.ok(found.length <= sim.MAX_PROPOSALS);
  assert.strictEqual(sim.MAX_PROPOSALS, 5);
  assert.strictEqual(sim.TRIAL_RUNS, 2000);
});

test('proposals: a break that needs several numbers changed together gives no proposal', () => {
  const wrecked = copyOfData();
  chipOf(wrecked, 'halden').accuracy = 10;
  const rows = failedRows(wrecked, 100);
  assert.ok(rows.length >= 1);
  assert.deepStrictEqual(sim.proposeNumbers(wrecked, rows, 1, 100, { trialRuns: 100 }), []);
});

test('proposals: a trial that cannot be played is skipped, not a crash', () => {
  const stuck = copyOfData();
  Object.assign(chipOf(stuck, 'pebble'), { power: 0, accuracy: 0, speed: 9 });
  assert.strictEqual(sim.meetsAll(stuck, 50, 1, sim.TARGETS), false, 'a round that never ends does not meet the targets');
  assert.strictEqual(sim.meetsAll(REAL, 50, 1, sim.TARGETS), true);
  assert.throws(() => sim.meetsAll(null, 50, 1, sim.TARGETS), TypeError, 'a real bug is not hidden');
});

// ---------- Step 6: report, saver and runner ----------

const path = require('node:path');
const os = require('node:os');

// A fake io that records calls and writes nothing.
function fakeIo(failWrite) {
  const calls = { folders: [], writes: [] };
  return {
    calls,
    makeFolder: (folder) => { calls.folders.push(folder); },
    write: (file, text) => {
      if (failWrite) { throw new Error('disk full at ' + file); }
      calls.writes.push({ file, text });
    }
  };
}
// Small counts for the tests; the 10,000 floor is for the command line.
const SMALL = { minRuns: 1 };
const smallRun = (argv, io, extra) => sim.run(argv, io, Object.assign({}, SMALL, extra));

test('report: same seed and settings give identical text; another seed differs but has the same shape', () => {
  const a = smallRun(['--seed', '4', '--runs', '150']);
  const b = smallRun(['--seed', '4', '--runs', '150']);
  const c = smallRun(['--seed', '5', '--runs', '150']);
  assert.strictEqual(a.text, b.text);
  assert.notStrictEqual(a.text, c.text);
  const shape = (t) => t.split('\n').filter((l) => l.startsWith('#') || l.startsWith('| ---') || l.startsWith('|---')).join('\n');
  assert.strictEqual(shape(a.text), shape(c.text));
  assert.strictEqual(a.code, b.code);
});

test('report: sections come in the spec order with the seed, counts and the illustrative sentence', () => {
  const t = smallRun(['--seed', '4', '--runs', '150']).text;
  const order = ['# Chip Quest balance report', 'Seed: 4', 'Runs for each chip in each round: 150', 'Runs for each strategy: 150',
    sim.ILLUSTRATIVE_SENTENCE, '## Win-rate table', '## Score spread', '## Proposed tier bands'].map((s) => t.indexOf(s));
  assert.ok(order.every((n) => n >= 0), 'all present: ' + order);
  assert.deepStrictEqual(order.slice().sort((x, y) => x - y), order, 'in order');
  assert.strictEqual(sim.ILLUSTRATIVE_SENTENCE, 'All chips and numbers are illustrative.');
  assert.ok(t.endsWith('\n'));
});

test('report: the table has nine cells and shows Blazer X in Sensors as not allowed with the gate words', () => {
  const t = smallRun(['--runs', '100']).text;
  assert.ok(t.includes('not allowed (Over budget: $4 allowed) - met, target not allowed'));
  assert.strictEqual(t.split('\n').filter((l) => /^\| \d\. /.test(l)).length, 3);
  assert.strictEqual((t.match(/ - (met|NOT MET), target /g) || []).length, 9);
  assert.ok(t.includes('| 1. Doorbell camera |'));
  assert.ok(t.includes('Wins mix (0 / 1 / 2 / 3 wins)'));
  ['always fastest', 'always cheapest', 'random', 'best match'].forEach((n) => assert.ok(t.includes('| ' + n + ' |')));
});

test('report: no date, time, folder, user or machine detail (NFR7.1, NFR7.7)', () => {
  const t = smallRun(['--runs', '100']).text;
  const root = path.join(__dirname, '..');
  assert.ok(!t.includes(root), 'working folder');
  assert.ok(!t.includes(os.homedir()), 'home folder');
  assert.ok(!t.includes(os.userInfo().username), 'user name');
  assert.ok(!t.includes(os.hostname()), 'machine name');
  assert.ok(!/\b(Date|os|hostname)\b/.test(t));
  assert.ok(!/\d{4}-\d{2}-\d{2}/.test(t) && !/\d{1,2}:\d{2}/.test(t), 'no date or time pattern');
  assert.ok(!t.includes('sim/') && !t.includes('docs/'), 'no folder names');
  assert.ok(!/\b(email|password|username|userId|cookie)\b/.test(t));
});

test('report: every line is one of the allowed kinds (NFR7.1)', () => {
  const t = smallRun(['--runs', '100']).text;
  t.split('\n').forEach((line) => {
    const ok = line === '' || line.startsWith('# ') || line.startsWith('## ') || line.startsWith('| ') || line.startsWith('|---') ||
      line.startsWith('- ') || line.startsWith('Seed: ') || line.startsWith('Runs for each ') || line.startsWith('Result: ') ||
      line.startsWith('Top-band runs') || line.startsWith('The scores of the four') || line === sim.ILLUSTRATIVE_SENTENCE;
    assert.ok(ok, 'unexpected line: ' + line);
  });
});

test('runner: all targets met gives exit code 0 and no number-changes section', () => {
  const r = smallRun(['--seed', '1', '--runs', '300']);
  assert.strictEqual(r.code, 0);
  assert.ok(r.text.includes('all 9 targets are met. No changes proposed.'));
  assert.ok(!r.text.includes('## Proposed number changes'));
});

test('runner: a failing target gives exit code 1, a proposal section, and leaves the data unchanged', () => {
  const before = JSON.stringify(REAL);
  const r = smallRun(['--seed', '1', '--runs', '150'], undefined, { data: brokenBlazer(), trialRuns: 150 });
  assert.strictEqual(r.code, 1);
  assert.ok(r.text.includes('1 of 9 targets are NOT met: round 1 Blazer X at most 0%'));
  assert.ok(r.text.includes('## Proposed number changes'));
  assert.ok(r.text.includes('- Blazer X power from 6 to 7 (chips[2].power).'));
  assert.ok(r.text.includes('None is applied'));
  assert.strictEqual(JSON.stringify(REAL), before);
});

test('runner: a failing target with no single-number fix says so in words', () => {
  const wrecked = copyOfData();
  chipOf(wrecked, 'halden').accuracy = 10;
  const r = smallRun(['--runs', '100'], undefined, { data: wrecked, trialRuns: 100 });
  assert.strictEqual(r.code, 1);
  assert.ok(r.text.includes('No change to a single number fixes every failed target.'));
});

test('runner: a data-check failure stops before any round with exit code 2 and names the problem', () => {
  const bad = copyOfData();
  chipOf(bad, 'pebble').speed = 4;
  let called = 0;
  const io = fakeIo();
  const r = smallRun(['--save'], io, { data: bad });
  assert.strictEqual(r.code, 2);
  assert.ok(r.text.includes('Chip 1 has the same speed as the threat in job 1'));
  assert.ok(r.text.includes('nothing was simulated'));
  assert.strictEqual(io.calls.writes.length + io.calls.folders.length + called, 0, 'nothing saved');
});

test('runner: each bad option gives exit code 2 and one short sentence (NFR7.8)', () => {
  const cases = [['--runs', '100'], ['--seed', 'x'], ['--nope'], ['--seed', '-1'], ['--runs', '10000.5'], ['--seed']];
  cases.forEach((argv) => {
    const r = sim.run(argv, fakeIo());
    assert.strictEqual(r.code, 2, argv.join(' '));
    assert.strictEqual(r.text.trim().split('\n').length, 1);
    assert.ok(r.text.length < 140);
    assert.ok(!r.text.includes('nope') && !r.text.includes('10000.5'));
  });
});

test('runner: a round that never ends gives exit code 2 naming the round, chip and seed', () => {
  const stuck = copyOfData();
  Object.assign(chipOf(stuck, 'pebble'), { power: 0, accuracy: 0, speed: 9 });
  const r = smallRun(['--seed', '9', '--runs', '10'], undefined, { data: stuck });
  assert.strictEqual(r.code, 2);
  assert.ok(r.text.includes('Round 1') && r.text.includes('pebble') && r.text.includes('200 scans') && r.text.includes('Seed: 9'));
});

test('saver: --save makes one folder and one write at the fixed path; no --save does nothing', () => {
  const io = fakeIo();
  const saved = smallRun(['--runs', '100', '--save'], io);
  assert.strictEqual(io.calls.folders.length, 1);
  assert.strictEqual(io.calls.writes.length, 1);
  const root = path.join(__dirname, '..');
  assert.strictEqual(io.calls.writes[0].file, path.join(root, 'docs', 'balance.md'));
  assert.strictEqual(io.calls.folders[0], path.join(root, 'docs'));
  assert.ok(io.calls.writes[0].file.startsWith(root));
  assert.strictEqual(io.calls.writes[0].text, saved.text, 'the saved text is the printed text');
  const none = fakeIo();
  smallRun(['--runs', '100'], none);
  assert.strictEqual(none.calls.folders.length + none.calls.writes.length, 0);
});

test('saver: a failing write gives exit code 2, names it in words, and still shows the report', () => {
  const r = smallRun(['--runs', '100', '--save'], fakeIo(true));
  assert.strictEqual(r.code, 2);
  assert.ok(r.text.startsWith('# Chip Quest balance report'));
  assert.ok(r.text.includes('The report could not be saved.'));
  assert.ok(!r.text.includes('disk full'), 'the raw error is not printed');
});

test('saver: saveReport returns the path and uses only the io it is given', () => {
  const io = fakeIo();
  const target = sim.saveReport('text', io);
  assert.ok(target.endsWith(path.join('docs', 'balance.md')));
  assert.deepStrictEqual(io.calls.writes, [{ file: target, text: 'text' }]);
  assert.strictEqual(typeof sim.defaultIo.write, 'function');
  assert.strictEqual(typeof sim.defaultIo.makeFolder, 'function');
});

test('runner: loading the file as a module does not start the command line or print anything', () => {
  assert.strictEqual(typeof sim.run, 'function');
  assert.notStrictEqual(require.main.filename, require.resolve('../sim/sim.js'), 'the tool is not the main file here');
});

test('targets: a table of exact rates meets all nine and a missing cell does not', () => {
  const cells = [];
  sim.TARGETS.forEach((t) => {
    const na = t.kind === 'notAllowed';
    cells.push({ roundNumber: t.roundNumber, chipId: t.chipId, allowed: !na, winRate: na ? null : (t.kind === 'atLeast' ? 100 : 0) });
  });
  assert.strictEqual(sim.checkTargets(cells).allMet, true);
  assert.strictEqual(sim.checkTargets(cells.slice(1)).allMet, false);
});
