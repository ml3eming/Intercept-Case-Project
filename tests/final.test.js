'use strict';
// Tests for the data behind the Final screen: the real tiers, the leaned-toward
// sentences, the job need words and the card line. All numbers are illustrative.
const test = require('node:test');
const assert = require('node:assert');
const data = require('../data.js');
const rules = require('../game.js');

function summaryFor(picks, total, d) {
  const run = Object.assign({}, rules.newRun(data), {
    currentScreen: 'final',
    roundNumber: 3,
    picks: picks,
    roundResults: [{ outcome: 'won', score: total }, { outcome: 'lost', score: 0 }, { outcome: 'lost', score: 0 }]
  });
  return rules.finalSummary(run, d || data).report;
}

const textOf = (key) => (data.text.find((t) => t.textKey === key) || {}).text;

test('the real tiers pick the right name on each side of every limit', () => {
  const cases = [
    [0, 'Chip Rookie'], [25499, 'Chip Rookie'],
    [25500, 'Chip Picker'], [26349, 'Chip Picker'],
    [26350, 'Systems Thinker'], [26949, 'Systems Thinker'],
    [26950, 'Chip Architect'], [76950, 'Chip Architect']
  ];
  for (const [total, name] of cases) {
    assert.strictEqual(summaryFor(['halden'], total).tier.name, name, 'score ' + total);
  }
});

test('the tiers are numbered in order with no gap, and only the top one is open-ended', () => {
  assert.deepStrictEqual(data.tiers.map((t) => t.tierNumber), [1, 2, 3, 4]);
  data.tiers.slice(1).forEach((tier, i) => {
    assert.strictEqual(data.tiers[i].highestScore + 1, tier.lowestScore);
  });
  assert.strictEqual(data.tiers[3].highestScore, undefined);
  assert.deepStrictEqual(rules.checkData(data), []);
});

test('every leaned result has its sentence', () => {
  const expected = {
    speed: 'Your picks leaned toward speed.',
    accuracy: 'Your picks leaned toward accuracy.',
    power: 'Your picks leaned toward low power.',
    cost: 'Your picks leaned toward low cost.',
    balanced: 'Your picks leaned toward no single stat.'
  };
  for (const key of Object.keys(expected)) {
    assert.strictEqual(textOf('leaned-' + key), expected[key]);
  }
});

test('the real picks give the real sentence, and no known pick gives an empty line', () => {
  assert.strictEqual(summaryFor(['halden', 'halden', 'halden'], 0).leanedLine, textOf('leaned-power'));
  assert.strictEqual(summaryFor(['pebble', 'halden', 'blazer'], 0).leanedLine, textOf('leaned-balanced'));
  assert.strictEqual(summaryFor(['nothing'], 0).leanedLine, '');
});

test('each job has its need word', () => {
  assert.deepStrictEqual(data.jobs.map((j) => j.needText), ['low power', 'speed', 'low cost']);
});

test('the Halden card line and the copied time are in the data', () => {
  assert.strictEqual(textOf('halden-card'), 'Halden H2 is one of the H-Series chips.');
  assert.strictEqual(data.settings.copiedMillis, 2000);
});

test('the share text carries the real tier name, and a run that is not over is refused', () => {
  assert.strictEqual(summaryFor(['halden'], 26950).shareText,
    'Chip Quest 🔋 26,950 pts (Chip Architect)\n🟩🟥🟥 Doorbell, Robot, Sensors');
  assert.strictEqual(rules.finalSummary(rules.newRun(data), data).ok, false);
});
