'use strict';
// Tests for the scoring pieces of game.js: round score and bonus, hint lookup,
// number text, tier choice, leaned-toward line, final summary, share text, data check.
// All numbers, bands, hints and sentences used here are made-up TEST DATA, illustrative only.
const test = require('node:test');
const assert = require('node:assert');
const data = require('../data.js');
const rules = require('../game.js');

const alwaysHit = () => 0;
const alwaysMiss = () => 0.99;

function copyData() { return JSON.parse(JSON.stringify(data)); }

function toPick(d, round) {
  return Object.assign({}, rules.newRun(d), { currentScreen: 'pick', roundNumber: round || 1 });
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

// Plays one whole round with a fixed random function and returns its round report.
function reportFor(d, chipId, round, random) {
  const done = playOut(toBattle(d, chipId, round), d, random);
  const res = rules.roundResult(done, d);
  assert.ok(res.ok, 'roundResult ok');
  return res.report;
}

// A run on the Final screen holding the given picks and stored round results.
function finalRun(picks, results) {
  return Object.assign({}, rules.newRun(data), {
    currentScreen: 'final', roundNumber: 3, picks: picks, roundResults: results
  });
}

function result(outcome, score) {
  return { outcome: outcome, score: score };
}

// A copy of the real data with no tier bands and no leaned-toward sentences.
function plainData() {
  const d = copyData();
  d.tiers = [];
  d.text = d.text.filter((t) => !t.textKey.startsWith('leaned-'));
  return d;
}

// TEST DATA: made-up tier bands, hints and leaned-toward sentences.
function testData() {
  const d = plainData();
  d.tiers = [
    { tierNumber: 1, name: 'Test Band One', lowestScore: 0, highestScore: 499 },
    { tierNumber: 2, name: 'Test Band Two', lowestScore: 500, highestScore: 4999 },
    { tierNumber: 3, name: 'Test Band Three', lowestScore: 5000, highestScore: 19999 },
    { tierNumber: 4, name: 'Test Band Four', lowestScore: 20000 }
  ];
  d.hints = [{ hintKey: '1-halden', jobNumber: 1, chipId: 'halden', text: 'Test hint for Halden.' }];
  d.text = d.text.filter((t) => t.textKey !== 'hint-fallback').concat([
    { textKey: 'hint-fallback', text: 'Test fallback hint.' },
    { textKey: 'leaned-speed', text: 'Test leaned speed.' },
    { textKey: 'leaned-accuracy', text: 'Test leaned accuracy.' },
    { textKey: 'leaned-power', text: 'Test leaned power.' },
    { textKey: 'leaned-cost', text: 'Test leaned cost.' },
    { textKey: 'leaned-balanced', text: 'Test leaned balanced.' }
  ]);
  return d;
}

// ---------- round score and bonus (BR3.1, BR3.2) ----------

test('Doorbell won with Halden H2: saves 7, bonus 350, score 850 (AC5.2.1)', () => {
  const r = reportFor(data, 'halden', 1, alwaysHit);
  assert.strictEqual(r.outcome, 'won');
  assert.strictEqual(r.chipId, 'halden');
  assert.strictEqual(r.dollarsSaved, 7);
  assert.strictEqual(r.bonus, 350);
  assert.strictEqual(r.score, 850);
});

test('Robot won with Blazer X: saves 2, bonus 100, score 600 (AC5.2.2)', () => {
  const r = reportFor(data, 'blazer', 2, alwaysHit);
  assert.strictEqual(r.outcome, 'won');
  assert.strictEqual(r.dollarsSaved, 2);
  assert.strictEqual(r.bonus, 100);
  assert.strictEqual(r.score, 600);
});

test('Sensors won with Halden H2: saves 500, bonus 25,000, score 25,500 (AC5.2.3)', () => {
  const r = reportFor(data, 'halden', 3, alwaysHit);
  assert.strictEqual(r.dollarsSaved, 500);
  assert.strictEqual(r.bonus, 25000);
  assert.strictEqual(r.score, 25500);
});

test('a lost round scores 0 with bonus 0 even though dollars were saved (AC5.2.4)', () => {
  const r = reportFor(data, 'pebble', 1, alwaysMiss);
  assert.strictEqual(r.outcome, 'lost');
  assert.strictEqual(r.dollarsSaved, 9);
  assert.strictEqual(r.bonus, 0);
  assert.strictEqual(r.score, 0);
});

test('a lucky Pebble B1 win in Sensors scores 75,500', () => {
  const r = reportFor(data, 'pebble', 3, alwaysHit);
  assert.strictEqual(r.outcome, 'won');
  assert.strictEqual(r.dollarsSaved, 1500);
  assert.strictEqual(r.score, 75500);
});

test('score follows the data file: a changed win value changes the score (NFR9.1)', () => {
  const d = copyData();
  d.settings.winPoints = 100;
  d.settings.pointsPerDollarSaved = 1;
  assert.strictEqual(reportFor(d, 'halden', 1, alwaysHit).score, 107);
});

test('roundResult is refused while the round is playing and leaves the run unchanged', () => {
  const playing = toBattle(data, 'halden');
  const res = rules.roundResult(playing, data);
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'The round is not over');
  assert.strictEqual(res.state, playing);
});

// ---------- hint lookup (BR5.1) ----------

test('hint: the matching job and chip pair gives its text (test data)', () => {
  const d = testData();
  assert.strictEqual(reportFor(d, 'halden', 1, alwaysHit).hint, 'Test hint for Halden.');
});

test('hint: a pair with no hint gives the fallback text (test data)', () => {
  const d = testData();
  assert.strictEqual(reportFor(d, 'pebble', 1, alwaysHit).hint, 'Test fallback hint.');
});

test('hint: no hint and no fallback gives empty text, with no error', () => {
  const d = copyData();
  d.hints = [];
  d.text = d.text.filter((t) => t.textKey !== 'hint-fallback');
  assert.strictEqual(reportFor(d, 'halden', 1, alwaysHit).hint, '');
});

test('hint: a missing hints list or missing text list counts as empty', () => {
  const d = copyData();
  delete d.hints;
  delete d.text;
  assert.strictEqual(reportFor(d, 'halden', 1, alwaysHit).hint, '');
});

test('hint: an entry whose text is not text is skipped for the fallback', () => {
  const d = testData();
  d.hints = [{ hintKey: '1-halden', jobNumber: 1, chipId: 'halden' }];
  assert.strictEqual(reportFor(d, 'halden', 1, alwaysHit).hint, 'Test fallback hint.');
});

// ---------- number text (BR5.4) ----------

test('thousands separators in the score text', () => {
  const text = (n) => rules.finalSummary(finalRun(['halden'], [result('won', n), result('lost', 0), result('lost', 0)]), data).report.scoreText;
  assert.strictEqual(text(0), '0');
  assert.strictEqual(text(999), '999');
  assert.strictEqual(text(1000), '1,000');
  assert.strictEqual(text(25500), '25,500');
  assert.strictEqual(text(75500), '75,500');
});

// ---------- tier (BR4.1) ----------

function tierNumberFor(d, total) {
  const run = finalRun(['halden'], [result('won', total), result('lost', 0), result('lost', 0)]);
  const tier = rules.finalSummary(run, d).report.tier;
  return tier ? tier.tierNumber : null;
}

test('tier: the band edges give bands 1, 1, 2, 3 and 4 (test data)', () => {
  const d = testData();
  assert.deepStrictEqual([0, 499, 500, 19999, 20000].map((n) => tierNumberFor(d, n)), [1, 1, 2, 3, 4]);
});

test('tier: bands listed out of order still choose by lowest score (test data)', () => {
  const d = testData();
  d.tiers.reverse();
  assert.strictEqual(tierNumberFor(d, 600), 2);
});

test('tier: a total below every band takes the first band (test data)', () => {
  const d = testData();
  d.tiers = [{ tierNumber: 7, name: 'Test Only', lowestScore: 100 }, { tierNumber: 8, name: 'Test Top', lowestScore: 900 }];
  assert.strictEqual(tierNumberFor(d, 5), 7);
});

test('tier: no bands, an empty list or a missing list gives an empty tier and no error', () => {
  assert.strictEqual(tierNumberFor(plainData(), 500), null);
  const d = testData();
  d.tiers = [];
  assert.strictEqual(tierNumberFor(d, 500), null);
});

// ---------- leaned toward (BR5.2) ----------

function leanFor(d, picks) {
  const run = finalRun(picks, [result('lost', 0), result('lost', 0), result('lost', 0)]);
  return rules.finalSummary(run, d).report;
}

test('leaned toward: three Halden H2 picks lean to power, with the sentence (test data)', () => {
  const r = leanFor(testData(), ['halden', 'halden', 'halden']);
  assert.strictEqual(r.leanedToward, 'power');
  assert.strictEqual(r.leanedLine, 'Test leaned power.');
});

test('leaned toward: a tie for highest is balanced, with its sentence (test data)', () => {
  const r = leanFor(testData(), ['pebble', 'halden', 'blazer']);
  assert.strictEqual(r.leanedToward, 'balanced');
  assert.strictEqual(r.leanedLine, 'Test leaned balanced.');
});

test('leaned toward: no picks gives none and an empty line', () => {
  const r = leanFor(testData(), []);
  assert.strictEqual(r.leanedToward, 'none');
  assert.strictEqual(r.leanedLine, '');
});

test('leaned toward: three Blazer X picks lean to speed and three Pebble B1 picks to cost, lower power tie aside', () => {
  assert.strictEqual(leanFor(data, ['blazer', 'blazer', 'blazer']).leanedToward, 'balanced');
  const d = copyData();
  d.chips = [
    { chipId: 'a', name: 'Test A', speed: 9, accuracy: 10, power: 9, cost: 9 },
    { chipId: 'b', name: 'Test B', speed: 1, accuracy: 20, power: 1, cost: 1 }
  ];
  assert.strictEqual(leanFor(d, ['a']).leanedToward, 'speed');
});

test('leaned toward: a stat with no sentence gives an empty line but still names the stat', () => {
  const r = leanFor(plainData(), ['halden', 'halden', 'halden']);
  assert.strictEqual(r.leanedToward, 'power');
  assert.strictEqual(r.leanedLine, '');
});

test('leaned toward: an unknown chip in the picks is skipped', () => {
  assert.strictEqual(leanFor(data, ['nothing']).leanedToward, 'none');
});

// ---------- final summary and share text (BR5.3) ----------

test('final summary refuses until every round has a stored result, and does not throw', () => {
  const partial = finalRun(['halden'], [result('won', 850)]);
  const res = rules.finalSummary(partial, data);
  assert.strictEqual(res.ok, false);
  assert.strictEqual(res.reason, 'The run is not over');
  assert.strictEqual(res.state, partial);
});

test('worked example: lost, won, won totalling 26,100 gives the two-line share text (AC6.2.1, AC6.2.2)', () => {
  const run = finalRun(['halden', 'blazer', 'halden'], [result('lost', 0), result('won', 600), result('won', 25500)]);
  const r = rules.finalSummary(run, plainData()).report;
  assert.strictEqual(r.jobsDone, 2);
  assert.strictEqual(r.totalScore, 26100);
  assert.strictEqual(r.scoreText, '26,100');
  assert.strictEqual(r.shareText, 'Chip Quest 🔋 26,100 pts\n🟥🟩🟩 Doorbell, Robot, Sensors');
  assert.strictEqual(r.rounds, run.roundResults);
});

test('share text with a tier adds its name in brackets and has no trailing newline (test data)', () => {
  const run = finalRun(['halden'], [result('lost', 0), result('won', 600), result('won', 25500)]);
  const text = rules.finalSummary(run, testData()).report.shareText;
  assert.strictEqual(text, 'Chip Quest 🔋 26,100 pts (Test Band Four)\n🟥🟩🟩 Doorbell, Robot, Sensors');
  assert.ok(!text.endsWith('\n'));
  assert.strictEqual(text.split('\n').length, 2);
});

test('zero wins: total 0, text "0", lowest band when bands exist, three red squares (AC6.1.3)', () => {
  const run = finalRun(['pebble', 'pebble', 'pebble'], [result('lost', 0), result('lost', 0), result('lost', 0)]);
  const plain = rules.finalSummary(run, plainData()).report;
  assert.strictEqual(plain.totalScore, 0);
  assert.strictEqual(plain.scoreText, '0');
  assert.strictEqual(plain.jobsDone, 0);
  assert.strictEqual(plain.tier, null);
  assert.strictEqual(plain.shareText, 'Chip Quest 🔋 0 pts\n🟥🟥🟥 Doorbell, Robot, Sensors');
  const banded = rules.finalSummary(run, testData()).report;
  assert.strictEqual(banded.tier.tierNumber, 1);
  assert.strictEqual(banded.shareText, 'Chip Quest 🔋 0 pts (Test Band One)\n🟥🟥🟥 Doorbell, Robot, Sensors');
});

test('the summary holds exactly the fields in entities.md', () => {
  const run = finalRun(['halden'], [result('won', 1), result('won', 1), result('won', 1)]);
  assert.deepStrictEqual(Object.keys(rules.finalSummary(run, data).report).sort(),
    ['jobsDone', 'leanedLine', 'leanedToward', 'rounds', 'scoreText', 'shareText', 'tier', 'totalScore']);
});

test('a played three-round run gives a summary that matches the round reports', () => {
  let run = Object.assign({}, rules.newRun(data), { currentScreen: 'pick' });
  const chosen = ['halden', 'blazer', 'halden'];
  for (let round = 1; round <= 3; round += 1) {
    run = rules.startBattle(run, data, chosen[round - 1]).state;
    run = playOut(run, data, alwaysHit);
    run = rules.moveTo(run, 'result', data).state;
    run = rules.nextRound(run, data).state;
  }
  const r = rules.finalSummary(run, plainData()).report;
  assert.strictEqual(r.totalScore, 850 + 600 + 25500);
  assert.strictEqual(r.shareText, 'Chip Quest 🔋 26,950 pts\n🟩🟩🟩 Doorbell, Robot, Sensors');
});

// ---------- data check (BR6.2) ----------

test('checkData finds no problem in the real data', () => {
  assert.deepStrictEqual(rules.checkData(data), []);
});

test('checkData finds no problem in sound test bands', () => {
  assert.deepStrictEqual(rules.checkData(testData()), []);
});

test('checkData with a missing argument throws', () => {
  assert.throws(() => rules.checkData(), /Missing argument/);
});

function problemsAfter(change) {
  const d = copyData();
  change(d);
  const problems = rules.checkData(d);
  assert.ok(Array.isArray(problems));
  return problems.join(' | ');
}

test('checkData names a missing or non-numeric chip, job or setting field', () => {
  assert.match(problemsAfter((d) => { delete d.chips[0].speed; }), /Chip 1 has no numeric speed/);
  assert.match(problemsAfter((d) => { d.chips[1].accuracy = '80'; }), /Chip 2 has no numeric accuracy/);
  assert.match(problemsAfter((d) => { d.chips[2].power = NaN; }), /Chip 3 has no numeric power/);
  assert.match(problemsAfter((d) => { delete d.chips[2].cost; }), /Chip 3 has no numeric cost/);
  assert.match(problemsAfter((d) => { delete d.jobs[1].battery; }), /Job 2 has no numeric battery/);
  assert.match(problemsAfter((d) => { d.jobs[0].catchesToWin = 'x'; }), /Job 1 has no numeric catchesToWin/);
  assert.match(problemsAfter((d) => { delete d.settings.winPoints; }), /winPoints/);
  assert.match(problemsAfter((d) => { d.settings.startingHearts = null; }), /startingHearts/);
});

test('checkData names an absent chips, jobs or settings section without throwing', () => {
  assert.match(problemsAfter((d) => { delete d.chips; }), /chips list is missing/);
  assert.match(problemsAfter((d) => { delete d.jobs; }), /jobs list is missing/);
  assert.match(problemsAfter((d) => { delete d.settings; }), /settings are missing/);
  assert.ok(rules.checkData({}).length >= 3);
});

test('checkData names a chip speed equal to a threat speed', () => {
  assert.match(problemsAfter((d) => { d.chips[0].speed = 4; }), /Chip 1 has the same speed as the threat in job 1/);
});

test('checkData names jobs not numbered 1 to 3 in order', () => {
  assert.match(problemsAfter((d) => { d.jobs[0].jobNumber = 2; }), /Job 1 is not numbered 1/);
  assert.match(problemsAfter((d) => { d.jobs[1] = null; }), /Job 2 is not numbered 2/);
});

test('checkData names bands that are out of order, overlap, or do not start at 0 (test data)', () => {
  const bad = (change) => {
    const d = testData();
    change(d);
    return rules.checkData(d).join(' | ');
  };
  assert.match(bad((d) => { d.tiers[0].lowestScore = 10; }), /does not start at 0/);
  assert.match(bad((d) => { d.tiers[2].lowestScore = 400; }), /band 3 is out of order/);
  assert.match(bad((d) => { d.tiers[1].highestScore = 5000; }), /bands 2 and 3 overlap/);
  assert.match(bad((d) => { delete d.tiers[1].lowestScore; }), /Tier band 2 has no numeric lowest score/);
});

test('checkData treats absent or empty bands as no problem', () => {
  const d = testData();
  d.tiers = [];
  assert.deepStrictEqual(rules.checkData(d), []);
  delete d.tiers;
  assert.deepStrictEqual(rules.checkData(d), []);
});
