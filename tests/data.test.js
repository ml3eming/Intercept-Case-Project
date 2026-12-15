'use strict';
const test = require('node:test');
const assert = require('node:assert');
const data = require('../data.js');

test('three chips in order with the expected shapes', () => {
  assert.deepStrictEqual(data.chips.map((c) => c.chipId), ['pebble', 'halden', 'blazer']);
  for (const chip of data.chips) {
    for (const key of ['speed', 'accuracy', 'power', 'cost']) {
      assert.ok(Number.isInteger(chip[key]), chip.chipId + '.' + key + ' is a whole number');
    }
    assert.strictEqual(typeof chip.name, 'string');
  }
});

test('three jobs in order with whole-number fields', () => {
  assert.deepStrictEqual(data.jobs.map((j) => j.jobNumber), [1, 2, 3]);
  for (const job of data.jobs) {
    for (const key of ['battery', 'budgetPerDevice', 'devices', 'threatSpeed', 'catchesToWin']) {
      assert.ok(Number.isInteger(job[key]), 'job ' + job.jobNumber + '.' + key);
    }
    assert.strictEqual(typeof job.name, 'string');
    assert.strictEqual(typeof job.threatName, 'string');
  }
});

test('no chip speed equals a threat speed', () => {
  const threatSpeeds = data.jobs.map((j) => j.threatSpeed);
  for (const chip of data.chips) {
    assert.ok(!threatSpeeds.includes(chip.speed), chip.name + ' speed ' + chip.speed + ' clashes');
  }
});

test('every colour is #RRGGBB', () => {
  for (const chip of data.chips) {
    assert.match(chip.colour, /^#[0-9A-Fa-f]{6}$/);
  }
});

test('accuracy is a whole number from 0 to 100', () => {
  for (const chip of data.chips) {
    assert.ok(Number.isInteger(chip.accuracy));
    assert.ok(chip.accuracy >= 0 && chip.accuracy <= 100);
  }
});

test('settings and fixed sentences are present', () => {
  assert.strictEqual(data.settings.startingHearts, 3);
  assert.strictEqual(data.settings.lowBatteryScans, 2);
  const keys = data.text.map((t) => t.textKey);
  for (const key of ['loss-hearts', 'loss-battery', 'win-headline', 'loss-headline', 'page-failure']) {
    assert.ok(keys.includes(key), key + ' present');
  }
});

test('data.js also registers itself on the shared ChipQuest name', () => {
  assert.strictEqual(globalThis.ChipQuest.data, data);
});
