'use strict';
// Chip Quest balance simulation (unit 3). A local Node tool: it plays the real rules
// (game.js) over the real data (data.js) thousands of times with one seeded random
// function, prints the win-rate table checked against the nine targets, the score
// spread for four strategies, proposed tier bands and, only when a target fails,
// proposed number changes. It changes no game number and no game file.
// Run it with: node sim/sim.js [--seed N] [--runs N] [--save]
// All chips and numbers are illustrative.

var fs = require('fs');
var path = require('path');
var RULES = require('../game.js');
var DATA = require('../data.js');

// ---------- Options reader (BR6.3, NFR7.8) ----------

var DEFAULT_SEED = 1;
var SEED_MAX = 2147483647;
var RUNS_MIN = 10000;
var RUNS_MAX = 10000000;

// True for non-empty text made only of the digits 0 to 9 (no sign, no point, no hex).
function isPlainDigits(text) {
  if (typeof text !== 'string' || text.length === 0 || text.length > 12) { return false; }
  for (var i = 0; i < text.length; i += 1) {
    var code = text.charCodeAt(i);
    if (code < 48 || code > 57) { return false; }
  }
  return true;
}

// Reads the command-line words. Returns { ok: true, settings } or { ok: false, message }.
// A refusal names only the option, never the value that was given. The 10,000 minimum
// belongs to the command line; minRuns lets the tests use small counts.
function parseOptions(argv, minRuns) {
  var floor = (minRuns === undefined) ? RUNS_MIN : minRuns;
  var settings = { seed: DEFAULT_SEED, runs: RUNS_MIN, save: false };
  var seen = { '--seed': false, '--runs': false, '--save': false };
  var words = Array.isArray(argv) ? argv : [];
  var i = 0;
  while (i < words.length) {
    var word = words[i];
    if (word !== '--seed' && word !== '--runs' && word !== '--save') {
      return { ok: false, message: 'That option is not known. The allowed options are --seed N, --runs N and --save.' };
    }
    if (seen[word]) {
      return { ok: false, message: 'The ' + word + ' option was given more than once.' };
    }
    seen[word] = true;
    if (word === '--save') {
      settings.save = true;
      i += 1;
      continue;
    }
    var value = words[i + 1];
    var low = (word === '--seed') ? 0 : floor;
    var high = (word === '--seed') ? SEED_MAX : RUNS_MAX;
    if (!isPlainDigits(value) || Number(value) < low || Number(value) > high) {
      return {
        ok: false,
        message: 'The ' + word + ' option needs a whole number written in digits, from ' + low + ' to ' + high + '.'
      };
    }
    if (word === '--seed') { settings.seed = Number(value); } else { settings.runs = Number(value); }
    i += 2;
  }
  return { ok: true, settings: settings };
}

// ---------- Generator (BR1.2, NFR8.3) ----------

// A small seeded random function: numbers from 0 up to but not including 1.
// The same seed always gives the same sequence.
function makeGenerator(seed) {
  var state = seed >>> 0;
  return function () {
    state = (state + 0x6D2B79F5) >>> 0;
    var t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Round player (BR1.3, BR1.4, BR1.6) ----------
// The only part that moves a run, and it moves it with the rules' own calls only.

var SCAN_GUARD = 200;

// A problem that stops the whole run with exit code 2 (a round that never ends, a chip
// that cannot be found). It carries one plain sentence.
function makeFault(message) {
  var fault = new Error(message);
  fault.simFault = true;
  return fault;
}

// The state out of a rules call, or a fault when the rules refuse the move.
function advance(result) {
  if (!result.ok) { throw makeFault('The rules refused a move: ' + result.reason + '.'); }
  return result.state;
}

// A new run moved from Title to Pick.
function startedRun(data) {
  var run = RULES.newRun(data);
  run = advance(RULES.moveTo(run, 'howto', data));
  return advance(RULES.moveTo(run, 'pick', data));
}

// The chips the budget gate allows in a round, in data-file order.
function allowedChips(data, roundNumber) {
  return data.chips.filter(function (chip) {
    return RULES.canPick(data, roundNumber, chip.chipId).ok;
  });
}

// The allowed chip with the lowest cost, ties to the earlier chip in the data file.
function cheapestOf(chips) {
  var best = null;
  chips.forEach(function (chip) {
    if (best === null || chip.cost < best.cost) { best = chip; }
  });
  return best;
}

// Plays one round on a run at Pick: picks the chip, scans until the round ends.
// Returns the run at Battle with the outcome decided.
function playRound(data, run, chipId, random) {
  var current = advance(RULES.startBattle(run, data, chipId));
  var scans = 0;
  while (current.battle.outcome === 'playing') {
    if (scans >= SCAN_GUARD) {
      throw makeFault('Round ' + run.roundNumber + ' with chip ' + chipId + ' passed ' + SCAN_GUARD + ' scans without ending.');
    }
    current = advance(RULES.scan(current, data, random));
    scans += 1;
  }
  return current;
}

// Moves a finished round on to Result and then to the next Pick, or to Final.
function closeRound(data, run) {
  var atResult = advance(RULES.moveTo(run, 'result', data));
  return advance(RULES.nextRound(atResult, data));
}

// One fresh round of a cell: earlier rounds with the cheapest allowed chip, then the
// tested chip in the tested round. True when the tested round is won.
function playCell(data, roundNumber, chipId, random) {
  var run = startedRun(data);
  for (var n = 1; n < roundNumber; n += 1) {
    var early = cheapestOf(allowedChips(data, n));
    if (early === null) { throw makeFault('No chip is allowed in round ' + n + '.'); }
    run = closeRound(data, playRound(data, run, early.chipId, random));
  }
  return playRound(data, run, chipId, random).battle.outcome === 'won';
}

// One whole run from Title to Final. choose(roundNumber, allowed, random) returns a chipId.
// Returns { score, wins } from the rules' own final summary.
function playFullRun(data, choose, random) {
  var run = startedRun(data);
  for (var n = 1; n <= data.jobs.length; n += 1) {
    var allowed = allowedChips(data, n);
    if (allowed.length === 0) { throw makeFault('No chip is allowed in round ' + n + '.'); }
    run = closeRound(data, playRound(data, run, choose(n, allowed, random), random));
  }
  var summary = RULES.finalSummary(run, data);
  if (!summary.ok) { throw makeFault('The rules refused the final summary: ' + summary.reason + '.'); }
  return { score: summary.report.totalScore, wins: summary.report.jobsDone };
}

// ---------- Table builder (BR1.4, BR1.5) ----------

// Win rate as a percent with one decimal.
function percentOf(part, whole) {
  if (whole === 0) { return 0; }
  return Math.round(part * 1000 / whole) / 10;
}

// One cell for each round and chip, in round order then data-file chip order.
// A chip the budget gate refuses is "not allowed" with its reason and 0 runs.
function buildTable(data, runsPerCell, random) {
  var cells = [];
  data.jobs.forEach(function (job) {
    data.chips.forEach(function (chip) {
      var gate = RULES.canPick(data, job.jobNumber, chip.chipId);
      var cell = {
        roundNumber: job.jobNumber,
        chipId: chip.chipId,
        chipName: chip.name,
        allowed: gate.ok,
        reason: gate.ok ? '' : gate.reason,
        runs: 0,
        wins: 0,
        winRate: null
      };
      if (gate.ok) {
        for (var i = 0; i < runsPerCell; i += 1) {
          if (playCell(data, job.jobNumber, chip.chipId, random)) { cell.wins += 1; }
        }
        cell.runs = runsPerCell;
        cell.winRate = percentOf(cell.wins, runsPerCell);
      }
      cells.push(cell);
    });
  });
  return cells;
}

// ---------- Targets (BR2.1 to BR2.3, NFR9.1) ----------

var ABOUT_ZERO_LIMIT = 5;

// The nine rows of the win-rate targets, one table, held here and not in the game data.
var TARGETS = [
  { roundNumber: 1, chipId: 'halden', kind: 'atLeast', limit: 90 },
  { roundNumber: 1, chipId: 'blazer', kind: 'atMost', limit: 0 },
  { roundNumber: 1, chipId: 'pebble', kind: 'aboutZero', limit: ABOUT_ZERO_LIMIT },
  { roundNumber: 2, chipId: 'halden', kind: 'aboutZero', limit: ABOUT_ZERO_LIMIT },
  { roundNumber: 2, chipId: 'blazer', kind: 'atLeast', limit: 90 },
  { roundNumber: 2, chipId: 'pebble', kind: 'aboutZero', limit: ABOUT_ZERO_LIMIT },
  { roundNumber: 3, chipId: 'halden', kind: 'atLeast', limit: 85 },
  { roundNumber: 3, chipId: 'blazer', kind: 'notAllowed', limit: null },
  { roundNumber: 3, chipId: 'pebble', kind: 'atMost', limit: 25 }
];

// Words for a target, for the report.
function describeTarget(target) {
  if (target.kind === 'atLeast') { return 'at least ' + target.limit + '%'; }
  if (target.kind === 'atMost') { return 'at most ' + target.limit + '%'; }
  if (target.kind === 'aboutZero') { return 'about 0% (at most ' + target.limit + '%)'; }
  return 'not allowed';
}

// Whether one cell meets its target. The rate checked is the one-decimal rate shown in the
// report. A cell that was not played has no rate, so only a "not allowed" target accepts it.
function meetsTarget(cell, target) {
  if (!cell) { return false; }
  if (target.kind === 'notAllowed') { return cell.allowed === false; }
  if (!cell.allowed) { return false; }
  if (target.kind === 'atLeast') { return cell.winRate >= target.limit; }
  return cell.winRate <= target.limit;
}

// Checks every target against the table. Returns { rows, allMet, failed }.
function checkTargets(cells, targets) {
  var list = targets || TARGETS;
  var rows = list.map(function (target) {
    var cell = cells.find(function (c) {
      return c.roundNumber === target.roundNumber && c.chipId === target.chipId;
    });
    return { target: target, cell: cell || null, met: meetsTarget(cell, target) };
  });
  var failed = rows.filter(function (row) { return !row.met; });
  return { rows: rows, allMet: failed.length === 0, failed: failed };
}

// ---------- Strategies (BR3.1 to BR3.3) ----------

var STRATEGY_NAMES = ['always fastest', 'always cheapest', 'random', 'best match'];

// The win rate of a chip in a round from the table; -1 when it was not played.
function rateIn(cells, roundNumber, chipId) {
  var cell = cells.find(function (c) { return c.roundNumber === roundNumber && c.chipId === chipId; });
  return (cell && cell.allowed && cell.winRate !== null) ? cell.winRate : -1;
}

// A function that picks a chip id among the allowed chips (already in data-file order).
// Ties always go to the earlier chip in the data file; best match goes to the lower cost first.
function makeChooser(name, cells) {
  if (STRATEGY_NAMES.indexOf(name) === -1) { throw makeFault('There is no strategy of that name.'); }
  return function (roundNumber, allowed, random) {
    if (name === 'random') {
      var index = Math.floor(random() * allowed.length);
      return allowed[Math.min(index, allowed.length - 1)].chipId;
    }
    var best = allowed[0];
    allowed.forEach(function (chip) {
      if (name === 'always fastest' && chip.speed > best.speed) { best = chip; }
      if (name === 'always cheapest' && chip.cost < best.cost) { best = chip; }
      if (name === 'best match') {
        var rate = rateIn(cells, roundNumber, chip.chipId);
        var bestRate = rateIn(cells, roundNumber, best.chipId);
        if (rate > bestRate || (rate === bestRate && chip.cost < best.cost)) { best = chip; }
      }
    });
    return best.chipId;
  };
}

// Plays the given number of complete runs with one strategy. Returns [{ score, wins }].
function playStrategy(data, name, cells, runs, random) {
  var choose = makeChooser(name, cells);
  var results = [];
  for (var i = 0; i < runs; i += 1) { results.push(playFullRun(data, choose, random)); }
  return results;
}

// ---------- Spread maker (BR3.4) ----------

// The nearest-rank percentile of scores sorted low to high: the score at position
// ceil(p / 100 x n), counting from 1. Whole-number arithmetic, so no rounding surprises.
function nearestRank(sorted, p) {
  var n = sorted.length;
  if (n === 0) { return 0; }
  var rank = Math.floor((p * n + 99) / 100);
  if (rank < 1) { rank = 1; }
  if (rank > n) { rank = n; }
  return sorted[rank - 1];
}

function sortedScores(results) {
  return results.map(function (r) { return r.score; }).sort(function (a, b) { return a - b; });
}

// The share of runs with 0, 1, 2 ... wins, as percents with one decimal.
function winsMix(results, size) {
  var counts = [];
  for (var w = 0; w < size; w += 1) { counts.push(0); }
  results.forEach(function (r) { counts[Math.min(r.wins, size - 1)] += 1; });
  return counts.map(function (count) { return percentOf(count, results.length); });
}

// The figures for one strategy: average, lowest, 25th, median, 75th, 90th, highest, wins mix.
function makeSpread(name, results, size) {
  var sorted = sortedScores(results);
  var total = sorted.reduce(function (sum, s) { return sum + s; }, 0);
  return {
    strategy: name,
    runs: results.length,
    average: results.length === 0 ? 0 : Math.round(total / results.length),
    lowest: sorted.length === 0 ? 0 : sorted[0],
    p25: nearestRank(sorted, 25),
    median: nearestRank(sorted, 50),
    p75: nearestRank(sorted, 75),
    p90: nearestRank(sorted, 90),
    highest: sorted.length === 0 ? 0 : sorted[sorted.length - 1],
    winsMix: winsMix(results, size)
  };
}

// ---------- Tier proposer (BR4.1 to BR4.4) ----------

var TIER_PERCENTS = [33, 66, 90];

// Proposes up to four tier bands from the pooled { score, wins } results of all four
// strategies, equal weight. Tier 1 starts at 0; tiers 2 to 4 start at the 33rd, 66th and
// 90th percentiles (nearest rank); each band ends one point before the next starts and the
// top band ends at the highest pooled score. A cut point that is not above the one before it
// moves to the next higher distinct pooled score, with a note. Nothing is written anywhere.
function proposeTiers(pooled, size) {
  var notes = [];
  var total = pooled.length;
  if (total === 0) {
    return { bands: [], notes: ['There were no runs, so no bands could be made.'], topBandFewerWins: 0, topBandRuns: 0 };
  }
  var sorted = sortedScores(pooled);
  var distinct = sorted.filter(function (score, i) { return i === 0 || score !== sorted[i - 1]; });
  var starts = [0];
  for (var k = 0; k < TIER_PERCENTS.length; k += 1) {
    var cut = nearestRank(sorted, TIER_PERCENTS[k]);
    var before = starts[starts.length - 1];
    if (cut <= before) {
      var next = distinct.find(function (score) { return score > before; });
      if (next === undefined) {
        notes.push('Only ' + starts.length + ' distinct band' + (starts.length === 1 ? '' : 's') + ' could be made, because there are not enough different scores.');
        break;
      }
      notes.push('Tier ' + (k + 2) + ' would start at ' + cut + ' (percentile ' + TIER_PERCENTS[k] + '), which is not above the band before it, so it starts at the next higher score, ' + next + '.');
      cut = next;
    }
    starts.push(cut);
  }
  var highest = sorted[sorted.length - 1];
  var bands = starts.map(function (lowest, i) {
    var top = (i + 1 < starts.length) ? starts[i + 1] - 1 : highest;
    var inBand = pooled.filter(function (r) { return r.score >= lowest && r.score <= top; });
    return {
      tierNumber: i + 1,
      name: 'Tier ' + (i + 1),
      lowestScore: lowest,
      highestScore: top,
      runs: inBand.length,
      shareOfRuns: percentOf(inBand.length, total),
      winsMix: winsMix(inBand, size)
    };
  });
  var topRuns = pooled.filter(function (r) { return r.score >= starts[starts.length - 1]; });
  var fewer = topRuns.filter(function (r) { return r.wins < size - 1; }).length;
  return { bands: bands, notes: notes, topBandFewerWins: percentOf(fewer, topRuns.length), topBandRuns: topRuns.length };
}

// ---------- Proposal search (BR5.1, BR5.2) ----------

var TRIAL_RUNS = 2000;
var MAX_PROPOSALS = 5;
var MAX_STEPS = 3;

// The numbers that may be tried, in the order that breaks ties: chips then jobs, and within
// one the number order below. Each has the size of one step.
var CHIP_NUMBERS = [
  { key: 'speed', step: 1, label: 'speed' },
  { key: 'accuracy', step: 5, label: 'accuracy' },
  { key: 'power', step: 1, label: 'power' },
  { key: 'cost', step: 1, label: 'cost' }
];
var JOB_NUMBERS = [
  { key: 'battery', step: 5, label: 'battery' },
  { key: 'threatSpeed', step: 1, label: 'threat speed' },
  { key: 'catchesToWin', step: 1, label: 'catches to win' }
];

// A throw-away copy of the data. The real data object is never tried on directly.
function deepCopy(data) {
  return JSON.parse(JSON.stringify(data));
}

// Every single-number change, smallest first (1, 2, then 3 steps), then data-file order,
// the upward change before the downward one.
function listChanges(data) {
  var changes = [];
  for (var size = 1; size <= MAX_STEPS; size += 1) {
    [['chips', CHIP_NUMBERS], ['jobs', JOB_NUMBERS]].forEach(function (group) {
      data[group[0]].forEach(function (item, index) {
        group[1].forEach(function (number) {
          [1, -1].forEach(function (direction) {
            changes.push({ list: group[0], index: index, number: number, size: size, direction: direction });
          });
        });
      });
    });
  }
  return changes;
}

// A copy of the data with one change made, or null when the change is skipped: a number
// below 0, an accuracy above 100, a chip speed equal to a threat speed, or a failed data check.
function applyChange(data, change) {
  var copy = deepCopy(data);
  var item = copy[change.list][change.index];
  var key = change.number.key;
  var to = item[key] + change.direction * change.size * change.number.step;
  if (to < 0) { return null; }
  if (key === 'accuracy' && to > 100) { return null; }
  item[key] = to;
  if (key === 'speed' && copy.jobs.some(function (job) { return job.threatSpeed === to; })) { return null; }
  if (key === 'threatSpeed' && copy.chips.some(function (chip) { return chip.speed === to; })) { return null; }
  if (RULES.checkData(copy).length > 0) { return null; }
  return { data: copy, from: data[change.list][change.index][key], to: to };
}

// True when a fresh generator from the seed, a table of the given size and the targets give
// all targets met. A copy whose round cannot be played does not meet them.
function meetsAll(data, runs, seed, targets) {
  try {
    return checkTargets(buildTable(data, runs, makeGenerator(seed)), targets).allMet;
  } catch (error) {
    if (error && error.simFault) { return false; }
    throw error;
  }
}

// The name of a chip or job for the words of a proposal.
function nameOf(data, change) {
  return data[change.list][change.index].name;
}

// Words for one target, for what a proposal fixes.
function targetWords(data, target) {
  var chip = data.chips.find(function (c) { return c.chipId === target.chipId; });
  return 'round ' + target.roundNumber + ' ' + (chip ? chip.name : target.chipId) + ' ' + describeTarget(target);
}

// Single-number change proposals for a run with failed targets. Each is tried on a copy at
// the quick count, then a passing one is confirmed at the full count. At most five, smallest
// first. Nothing is applied. failedRows are the failed rows of checkTargets.
function proposeNumbers(data, failedRows, seed, runs, options) {
  var opts = options || {};
  var trialRuns = opts.trialRuns || TRIAL_RUNS;
  var targets = opts.targets || TARGETS;
  var fixes = failedRows.map(function (row) { return targetWords(data, row.target); }).join('; ');
  var found = [];
  var changes = listChanges(data);
  for (var i = 0; i < changes.length && found.length < MAX_PROPOSALS; i += 1) {
    var change = changes[i];
    var tried = applyChange(data, change);
    if (tried !== null && meetsAll(tried.data, trialRuns, seed, targets) && meetsAll(tried.data, runs, seed, targets)) {
      found.push({
        description: nameOf(data, change) + ' ' + change.number.label + ' from ' + tried.from + ' to ' + tried.to,
        path: change.list + '[' + change.index + '].' + change.number.key,
        from: tried.from,
        to: tried.to,
        size: change.size,
        result: 'Fixes ' + fixes + '; no other target breaks. Checked at ' + runs + ' runs per cell.'
      });
    }
  }
  return found;
}

// ---------- Report writer (BR6.1, NFR7.7, NFR7.9) ----------

var ILLUSTRATIVE_SENTENCE = 'All chips and numbers are illustrative.';

function percentText(value) {
  return value.toFixed(1) + '%';
}

function mixText(mix) {
  return mix.map(percentText).join(' / ');
}

function mixHeading(size) {
  var labels = [];
  for (var w = 0; w < size; w += 1) { labels.push(String(w)); }
  return 'Wins mix (' + labels.join(' / ') + ' wins)';
}

// One cell of the win-rate table in words: the rate or "not allowed", then met or not met.
function cellText(row, cell) {
  var rate = 'not played';
  if (cell) { rate = cell.allowed ? percentText(cell.winRate) : 'not allowed (' + cell.reason + ')'; }
  if (!row) { return rate; }
  return rate + ' - ' + (row.met ? 'met' : 'NOT MET') + ', target ' + describeTarget(row.target);
}

// The whole report as plain Markdown, from the model of one run. Pure: the same model gives
// the same text. It holds game numbers, chip and job names, the seed, run counts and fixed
// sentences only: no date, time, folder, user or machine detail.
function renderReport(model) {
  var data = model.data;
  var settings = model.settings;
  var size = data.jobs.length + 1;
  var out = [];
  out.push('# Chip Quest balance report');
  out.push('');
  out.push('Seed: ' + settings.seed);
  out.push('Runs for each chip in each round: ' + settings.runs);
  out.push('Runs for each strategy: ' + settings.runs);
  out.push('');
  out.push(ILLUSTRATIVE_SENTENCE);
  out.push('');
  out.push('## Win-rate table');
  out.push('');
  out.push('| Round | ' + data.chips.map(function (chip) { return chip.name; }).join(' | ') + ' |');
  out.push('|---|' + data.chips.map(function () { return '---|'; }).join(''));
  data.jobs.forEach(function (job) {
    var cellsText = data.chips.map(function (chip) {
      var cell = model.cells.find(function (c) { return c.roundNumber === job.jobNumber && c.chipId === chip.chipId; });
      var row = model.check.rows.find(function (r) {
        return r.target.roundNumber === job.jobNumber && r.target.chipId === chip.chipId;
      });
      return cellText(row, cell);
    });
    out.push('| ' + job.jobNumber + '. ' + job.name + ' | ' + cellsText.join(' | ') + ' |');
  });
  out.push('');
  if (model.check.allMet) {
    out.push('Result: all ' + model.check.rows.length + ' targets are met. No changes proposed.');
  } else {
    out.push('Result: ' + model.check.failed.length + ' of ' + model.check.rows.length + ' targets are NOT met: ' +
      model.check.failed.map(function (row) { return targetWords(data, row.target); }).join('; ') + '.');
  }
  out.push('');
  out.push('## Score spread');
  out.push('');
  out.push('| Strategy | Runs | Average | Lowest | 25th | Median | 75th | 90th | Highest | ' + mixHeading(size) + ' |');
  out.push('|---|---|---|---|---|---|---|---|---|---|');
  model.spreads.forEach(function (s) {
    out.push('| ' + s.strategy + ' | ' + s.runs + ' | ' + s.average + ' | ' + s.lowest + ' | ' + s.p25 + ' | ' +
      s.median + ' | ' + s.p75 + ' | ' + s.p90 + ' | ' + s.highest + ' | ' + mixText(s.winsMix) + ' |');
  });
  out.push('');
  out.push('## Proposed tier bands');
  out.push('');
  out.push('The scores of the four strategies are pooled with equal weight. Tier names are placeholders (names to be chosen). Nothing is applied to the game until you approve it.');
  out.push('');
  out.push('| Tier | Name | Lowest score | Highest score | Share of runs | ' + mixHeading(size) + ' |');
  out.push('|---|---|---|---|---|---|');
  model.tiers.bands.forEach(function (band) {
    out.push('| ' + band.tierNumber + ' | ' + band.name + ' (name to be chosen) | ' + band.lowestScore + ' | ' +
      band.highestScore + ' | ' + percentText(band.shareOfRuns) + ' | ' + mixText(band.winsMix) + ' |');
  });
  out.push('');
  model.tiers.notes.forEach(function (note) { out.push('- ' + note); });
  if (model.tiers.bands.length > 0) {
    out.push('Top-band runs with fewer than ' + (size - 1) + ' wins: ' + percentText(model.tiers.topBandFewerWins) +
      ' of ' + model.tiers.topBandRuns + ' runs.');
  }
  if (!model.check.allMet) {
    out.push('');
    out.push('## Proposed number changes');
    out.push('');
    out.push('These are proposals only. None is applied; the game numbers are unchanged.');
    out.push('');
    if (model.proposals.length === 0) {
      out.push('No change to a single number fixes every failed target. A target that needs two numbers changed together has no proposal.');
    }
    model.proposals.forEach(function (p) {
      out.push('- ' + p.description + ' (' + p.path + '). ' + p.result);
    });
  }
  return out.join('\n') + '\n';
}

// ---------- Saver and default io (BR6.2, NFR7.4, NFR7.5, NFR12.8) ----------

// The only real file calls in this tool. The saver reaches them only through the io it is given.
var defaultIo = {
  makeFolder: function (folder) { fs.mkdirSync(folder, { recursive: true }); },
  write: function (file, text) { fs.writeFileSync(file, text); }
};

// Makes the docs folder and writes the report to the one fixed file, through io only.
function saveReport(text, io) {
  var target = path.join(__dirname, '..', 'docs', 'balance.md');
  io.makeFolder(path.dirname(target));
  io.write(target, text);
  return target;
}

// ---------- Runner (BR1.1, BR1.2, BR2.3, BR6.2, BR6.3) ----------

// All the stages of one run, in order, with one generator made from the seed.
function simulate(data, settings, extra) {
  var random = makeGenerator(settings.seed);
  var size = data.jobs.length + 1;
  var cells = buildTable(data, settings.runs, random);
  var check = checkTargets(cells, extra.targets);
  var spreads = [];
  var pooled = [];
  STRATEGY_NAMES.forEach(function (name) {
    var results = playStrategy(data, name, cells, settings.runs, random);
    spreads.push(makeSpread(name, results, size));
    results.forEach(function (r) { pooled.push(r); });
  });
  var tiers = proposeTiers(pooled, size);
  var proposals = check.allMet ? [] : proposeNumbers(data, check.failed, settings.seed, settings.runs, {
    trialRuns: extra.trialRuns,
    targets: extra.targets
  });
  return { data: data, settings: settings, cells: cells, check: check, spreads: spreads, tiers: tiers, proposals: proposals };
}

// Runs the whole tool. Returns { code, text }: code 0 all targets met, 1 a target failed,
// 2 a bad option, a broken data file, a round that never ends or a failed save (2 wins over
// 1 over 0). Nothing is printed here; the caller prints the text. io is used only with --save.
// extra is for the tests: { data, minRuns, trialRuns, targets }.
function run(argv, io, extra) {
  var more = extra || {};
  var data = more.data || DATA;
  var parsed = parseOptions(argv, more.minRuns);
  if (!parsed.ok) { return { code: 2, text: parsed.message + '\n' }; }
  var settings = parsed.settings;
  var problems = RULES.checkData(data);
  if (problems.length > 0) {
    return {
      code: 2,
      text: 'The data file has problems, so nothing was simulated:\n' +
        problems.map(function (problem) { return '- ' + problem; }).join('\n') + '\n'
    };
  }
  var model;
  try {
    model = simulate(data, settings, more);
  } catch (error) {
    if (error && error.simFault) { return { code: 2, text: error.message + ' Seed: ' + settings.seed + '.\n' }; }
    throw error;
  }
  var text = renderReport(model);
  var code = model.check.allMet ? 0 : 1;
  if (settings.save) {
    try {
      saveReport(text, io || defaultIo);
    } catch (error) {
      return { code: 2, text: text + '\nThe report could not be saved.\n' };
    }
  }
  return { code: code, text: text };
}

// ---------- Exports and command line start (NFR12.2) ----------

module.exports = {
  parseOptions: parseOptions,
  makeGenerator: makeGenerator,
  isPlainDigits: isPlainDigits,
  makeFault: makeFault,
  startedRun: startedRun,
  allowedChips: allowedChips,
  cheapestOf: cheapestOf,
  playRound: playRound,
  closeRound: closeRound,
  playCell: playCell,
  playFullRun: playFullRun,
  percentOf: percentOf,
  buildTable: buildTable,
  TARGETS: TARGETS,
  ABOUT_ZERO_LIMIT: ABOUT_ZERO_LIMIT,
  SCAN_GUARD: SCAN_GUARD,
  describeTarget: describeTarget,
  meetsTarget: meetsTarget,
  checkTargets: checkTargets,
  DATA: DATA,
  RULES: RULES,
  DEFAULT_SEED: DEFAULT_SEED,
  SEED_MAX: SEED_MAX,
  RUNS_MIN: RUNS_MIN,
  STRATEGY_NAMES: STRATEGY_NAMES,
  makeChooser: makeChooser,
  playStrategy: playStrategy,
  nearestRank: nearestRank,
  sortedScores: sortedScores,
  winsMix: winsMix,
  makeSpread: makeSpread,
  proposeTiers: proposeTiers,
  TRIAL_RUNS: TRIAL_RUNS,
  MAX_PROPOSALS: MAX_PROPOSALS,
  listChanges: listChanges,
  applyChange: applyChange,
  meetsAll: meetsAll,
  renderReport: renderReport,
  ILLUSTRATIVE_SENTENCE: ILLUSTRATIVE_SENTENCE,
  defaultIo: defaultIo,
  saveReport: saveReport,
  simulate: simulate,
  run: run,
  proposeNumbers: proposeNumbers,
  RUNS_MAX: RUNS_MAX
};

// The command line starts only when this file is run directly, never when a test loads it.
if (require.main === module) {
  var outcome = run(process.argv.slice(2), defaultIo);
  process.stdout.write(outcome.text);
  process.exitCode = outcome.code;
}
