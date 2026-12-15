'use strict';
// Smoke test: proves the recorded test command finds and runs the tests folder.
const test = require('node:test');
const assert = require('node:assert');

test('the test runner runs', () => {
  assert.strictEqual(typeof test, 'function');
});
