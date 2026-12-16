'use strict';
// Chip Quest rules engine (thin slice). Pure: state in, state out. It never reads
// the page, storage, the network or data.js; every call is handed its data.
// Calls return { ok: true, state, report } or { ok: false, state, reason } with
// the state unchanged. A missing argument throws; nothing else does.
// All numbers and chips are illustrative.

var rules = (function () {
  var SCREENS = ['title', 'howto', 'pick', 'battle', 'result', 'final'];

  function need(name, value) {
    if (value === undefined || value === null) {
      throw new Error('Missing argument: ' + name);
    }
    return value;
  }

  function ok(state, report) {
    return { ok: true, state: state, report: report };
  }

  function refuse(state, reason) {
    return { ok: false, state: state, reason: reason };
  }

  function findJob(data, jobNumber) {
    return data.jobs.find(function (j) { return j.jobNumber === jobNumber; });
  }

  function findChip(data, chipId) {
    return data.chips.find(function (c) { return c.chipId === chipId; });
  }

  function withRun(run, changes) {
    return Object.assign({}, run, changes);
  }

  // The sentence for a text key, or empty text. A missing text list counts as empty.
  function textFor(data, textKey) {
    var line = (data.text || []).find(function (t) { return t.textKey === textKey; });
    return (line && typeof line.text === 'string') ? line.text : '';
  }

  // The hint picker: the hint for "<jobNumber>-<chipId>", else the fallback text, else empty.
  function hintFor(data, jobNumber, chipId) {
    var key = jobNumber + '-' + chipId;
    var hint = (data.hints || []).find(function (h) { return h.hintKey === key; });
    if (hint && typeof hint.text === 'string') { return hint.text; }
    return textFor(data, 'hint-fallback');
  }

  // Whole number text with a comma between each group of three digits (BR5.4).
  // It never reads the browser's language setting.
  function withCommas(n) {
    var digits = String(n);
    var out = '';
    while (digits.length > 3) {
      out = ',' + digits.slice(-3) + out;
      digits = digits.slice(0, -3);
    }
    return digits + out;
  }

  // The tier picker (BR4.1): the band with the highest lowest score at or below the total,
  // the first band when the total is below all of them, empty (null) with no bands.
  function pickTier(data, total) {
    var bands = (data.tiers || []).slice().sort(function (a, b) { return a.lowestScore - b.lowestScore; });
    if (bands.length === 0) { return null; }
    var chosen = bands[0];
    bands.forEach(function (band) {
      if (band.lowestScore <= total) { chosen = band; }
    });
    return chosen;
  }

  // The lean counter (BR5.2). Each pick scores 1 plus the number of chips it beats on a stat.
  var STATS = [
    { stat: 'speed', higherWins: true },
    { stat: 'accuracy', higherWins: true },
    { stat: 'power', higherWins: false },
    { stat: 'cost', higherWins: false }
  ];

  function leanOf(data, picks) {
    var totals = STATS.map(function () { return 0; });
    var counted = 0;
    picks.forEach(function (chipId) {
      var chip = findChip(data, chipId);
      if (!chip) { return; }
      counted += 1;
      STATS.forEach(function (s, i) {
        var beaten = data.chips.filter(function (other) {
          return s.higherWins ? chip[s.stat] > other[s.stat] : chip[s.stat] < other[s.stat];
        }).length;
        totals[i] += 1 + beaten;
      });
    });
    if (counted === 0) { return 'none'; }
    var best = Math.max.apply(null, totals);
    var leaders = STATS.filter(function (s, i) { return totals[i] === best; });
    return leaders.length === 1 ? leaders[0].stat : 'balanced';
  }

  // The three short round names, fixed in the rules (BR5.3).
  var ROUND_NAMES = ['Doorbell', 'Robot', 'Sensors'];

  function newRun(data) {
    need('data', data);
    return {
      currentScreen: 'title',
      roundNumber: 1,
      picks: [],
      roundResults: [],
      battle: null
    };
  }

  // The next screen after Result: Pick for every round but the last, then Final.
  function afterResult(run, data) {
    return run.roundNumber < data.jobs.length ? 'pick' : 'final';
  }

  // True when (current screen, requested screen) is one of the six allowed moves.
  function canMoveTo(run, screen, data) {
    need('run', run);
    need('screen', screen);
    var from = run.currentScreen;
    if (from === 'title') { return screen === 'howto'; }
    if (from === 'howto') { return screen === 'pick'; }
    if (from === 'pick') { return screen === 'battle'; }
    if (from === 'battle') { return screen === 'result'; }
    if (from === 'result') {
      // Without data the length of the run is unknown; Pick or Final are both "next".
      if (data) { return screen === afterResult(run, data); }
      return screen === 'pick' || screen === 'final';
    }
    if (from === 'final') { return screen === 'title'; }
    return false;
  }

  // Makes the four plain moves. Pick to Battle and Result to next have their own calls.
  function moveTo(run, screen, data) {
    need('run', run);
    need('screen', screen);
    need('data', data);
    var from = run.currentScreen;
    if (from === 'pick' && screen === 'battle') { return refuse(run, 'Use Deploy'); }
    if (from === 'result' && (screen === 'pick' || screen === 'final')) {
      return refuse(run, 'Use Next round');
    }
    if (!canMoveTo(run, screen, data)) { return refuse(run, 'That move is not allowed'); }
    if (from === 'title') { return ok(withRun(run, { currentScreen: 'howto' }), {}); }
    if (from === 'howto') { return ok(withRun(run, { currentScreen: 'pick' }), {}); }
    if (from === 'battle') {
      if (!run.battle || run.battle.outcome === 'playing') {
        return refuse(run, 'The round is not over');
      }
      return ok(withRun(run, { currentScreen: 'result' }), {});
    }
    // final to title: a fresh run, nothing carries over.
    return ok(newRun(data), {});
  }

  // The budget gate: a chip is allowed when its cost is not above the job's budget per device.
  function canPick(data, jobNumber, chipId) {
    need('data', data);
    need('jobNumber', jobNumber);
    need('chipId', chipId);
    var job = findJob(data, jobNumber);
    var chip = findChip(data, chipId);
    if (!job) { return { ok: false, reason: 'Unknown job' }; }
    if (!chip) { return { ok: false, reason: 'Unknown chip' }; }
    if (chip.cost > job.budgetPerDevice) {
      return { ok: false, reason: 'Over budget: $' + job.budgetPerDevice + ' allowed' };
    }
    return { ok: true };
  }

  // Pick to Battle: checks the gate, records the pick, starts a new Battle.
  function startBattle(run, data, chipId) {
    need('run', run);
    need('data', data);
    need('chipId', chipId);
    if (run.currentScreen !== 'pick') { return refuse(run, 'That move is not allowed'); }
    var gate = canPick(data, run.roundNumber, chipId);
    if (!gate.ok) { return refuse(run, gate.reason); }
    var job = findJob(data, run.roundNumber);
    var battle = {
      hearts: data.settings.startingHearts,
      battery: job.battery,
      catches: 0,
      scans: 0,
      log: [],
      outcome: 'playing',
      reason: ''
    };
    var next = withRun(run, {
      currentScreen: 'battle',
      picks: run.picks.concat([chipId]),
      battle: battle
    });
    return ok(next, {});
  }

  // One scan, in the fixed order: speed, accuracy, power, check (win checked first).
  function scan(run, data, random) {
    need('run', run);
    need('data', data);
    need('random', random);
    var battle = run.battle;
    if (run.currentScreen !== 'battle' || !battle || battle.outcome !== 'playing') {
      return refuse(run, 'The round is over');
    }
    var job = findJob(data, run.roundNumber);
    var chip = findChip(data, run.picks[run.picks.length - 1]);

    // 1 speed
    var heartLost = job.threatSpeed > chip.speed;
    var hearts = heartLost ? battle.hearts - 1 : battle.hearts;
    // 2 accuracy: one random call per accepted scan
    var hit = random() < chip.accuracy / 100;
    var catches = hit ? battle.catches + 1 : battle.catches;
    // 3 power
    var batteryLeft = battle.battery - chip.power;
    // 4 check
    var scans = battle.scans + 1;
    var line = 'Scan ' + scans + ': ' + (hit ? 'caught' : 'missed') + (heartLost ? ', lost a heart' : '');
    var outcome = 'playing';
    var reason = '';
    if (catches >= job.catchesToWin) {
      outcome = 'won';
    } else if (hearts <= 0) {
      outcome = 'lost';
      reason = 'loss-hearts';
    } else if (batteryLeft < chip.power) {
      outcome = 'lost';
      reason = 'loss-battery';
    }
    var nextBattle = {
      hearts: hearts,
      battery: batteryLeft,
      catches: catches,
      scans: scans,
      log: battle.log.concat([line]),
      outcome: outcome,
      reason: reason
    };
    var report = {
      scanNumber: scans,
      hit: hit,
      heartLost: heartLost,
      batteryUsed: chip.power,
      line: line
    };
    return ok(withRun(run, { battle: nextBattle }), report);
  }

  // The result of a finished round: score, bonus, dollars saved and hint (BR3.1, BR3.2, BR5.1).
  function roundResult(run, data) {
    need('run', run);
    need('data', data);
    var battle = run.battle;
    if (!battle || battle.outcome === 'playing') { return refuse(run, 'The round is not over'); }
    var job = findJob(data, run.roundNumber);
    var chipId = run.picks[run.picks.length - 1];
    var chip = findChip(data, chipId);
    var won = battle.outcome === 'won';
    var dollarsSaved = (job.budgetPerDevice - chip.cost) * job.devices;
    var bonus = won ? data.settings.pointsPerDollarSaved * dollarsSaved : 0;
    var score = won ? data.settings.winPoints + bonus : 0;
    return ok(run, {
      roundNumber: run.roundNumber,
      chipId: chipId,
      outcome: battle.outcome,
      reason: battle.reason,
      scans: battle.scans,
      catches: battle.catches,
      batteryUsed: job.battery - battle.battery,
      dollarsSaved: dollarsSaved,
      bonus: bonus,
      score: score,
      hint: hintFor(data, run.roundNumber, chipId)
    });
  }

  // A read-only preview of the win score for the chip deployed this round (unit 4, the Battle
  // screen's points panel). It asks roundResult about the same round as if it had been won, so
  // there is one scoring sum and no copy of it. It changes nothing and refuses before Deploy.
  function previewScore(run, data) {
    need('run', run);
    need('data', data);
    if (!run.battle || run.picks.length === 0) {
      return refuse(run, 'No chip has been deployed');
    }
    var ifWon = withRun(run, { battle: Object.assign({}, run.battle, { outcome: 'won', reason: '' }) });
    // roundResult cannot refuse here: a battle exists and its outcome is set to won.
    var r = roundResult(ifWon, data).report;
    return ok(run, {
      basePoints: r.score - r.bonus,
      dollarsSaved: r.dollarsSaved,
      bonus: r.bonus,
      total: r.score,
      basePointsText: withCommas(r.score - r.bonus),
      dollarsSavedText: withCommas(r.dollarsSaved),
      bonusText: withCommas(r.bonus),
      totalText: withCommas(r.score)
    });
  }

  // Result to Pick (rounds before the last) or to Final. The single place a round result is stored.
  function nextRound(run, data) {
    need('run', run);
    need('data', data);
    if (run.currentScreen !== 'result') { return refuse(run, 'That move is not allowed'); }
    var result = roundResult(run, data);
    if (!result.ok) { return refuse(run, result.reason); }
    var stored = run.roundResults.concat([result.report]);
    if (run.roundNumber < data.jobs.length) {
      return ok(withRun(run, {
        currentScreen: 'pick',
        roundNumber: run.roundNumber + 1,
        roundResults: stored,
        battle: null
      }), {});
    }
    return ok(withRun(run, { currentScreen: 'final', roundResults: stored, battle: null }), {});
  }

  // The full summary for the Final screen and the share text. Worked out on request, never stored.
  function finalSummary(run, data) {
    need('run', run);
    need('data', data);
    if (run.roundResults.length < data.jobs.length) { return refuse(run, 'The run is not over'); }
    var jobsDone = run.roundResults.filter(function (r) { return r.outcome === 'won'; }).length;
    var totalScore = run.roundResults.reduce(function (sum, r) { return sum + r.score; }, 0);
    var scoreText = withCommas(totalScore);
    var tier = pickTier(data, totalScore);
    var leanedToward = leanOf(data, run.picks);
    var leanedLine = leanedToward === 'none' ? '' : textFor(data, 'leaned-' + leanedToward);
    var squares = run.roundResults.map(function (r) { return r.outcome === 'won' ? '🟩' : '🟥'; }).join('');
    var shareText = 'Chip Quest 🔋 ' + scoreText + ' pts' + (tier ? ' (' + tier.name + ')' : '') +
      '\n' + squares + ' ' + ROUND_NAMES.join(', ');
    return ok(run, {
      jobsDone: jobsDone,
      totalScore: totalScore,
      scoreText: scoreText,
      tier: tier,
      leanedToward: leanedToward,
      leanedLine: leanedLine,
      shareText: shareText,
      rounds: run.roundResults
    });
  }

  // The data check (BR6.2): a list of problem sentences, empty when the data is sound.
  // It never throws for bad data; only a missing data argument throws.
  var CHIP_FIELDS = ['speed', 'accuracy', 'power', 'cost'];
  var JOB_FIELDS = ['battery', 'budgetPerDevice', 'devices', 'threatSpeed', 'catchesToWin'];
  var SETTING_FIELDS = ['winPoints', 'pointsPerDollarSaved', 'startingHearts', 'lowBatteryScans'];

  function isNumber(value) {
    return typeof value === 'number' && isFinite(value);
  }

  function checkData(data) {
    need('data', data);
    var problems = [];
    var chips = Array.isArray(data.chips) ? data.chips : null;
    var jobs = Array.isArray(data.jobs) ? data.jobs : null;
    var settings = (data.settings && typeof data.settings === 'object') ? data.settings : null;
    if (!chips) { problems.push('The chips list is missing'); }
    if (!jobs) { problems.push('The jobs list is missing'); }
    if (!settings) { problems.push('The settings are missing'); }
    (chips || []).forEach(function (chip, i) {
      CHIP_FIELDS.forEach(function (field) {
        if (!isNumber(chip && chip[field])) { problems.push('Chip ' + (i + 1) + ' has no numeric ' + field); }
      });
    });
    (jobs || []).forEach(function (job, i) {
      JOB_FIELDS.forEach(function (field) {
        if (!isNumber(job && job[field])) { problems.push('Job ' + (i + 1) + ' has no numeric ' + field); }
      });
      if (!job || job.jobNumber !== i + 1) { problems.push('Job ' + (i + 1) + ' is not numbered ' + (i + 1)); }
    });
    if (settings) {
      SETTING_FIELDS.forEach(function (field) {
        if (!isNumber(settings[field])) { problems.push('The setting ' + field + ' is not a number'); }
      });
    }
    (chips || []).forEach(function (chip, i) {
      (jobs || []).forEach(function (job, j) {
        if (chip && job && isNumber(chip.speed) && chip.speed === job.threatSpeed) {
          problems.push('Chip ' + (i + 1) + ' has the same speed as the threat in job ' + (j + 1));
        }
      });
    });
    var bands = Array.isArray(data.tiers) ? data.tiers : [];
    bands.forEach(function (band, i) {
      if (!band || !isNumber(band.lowestScore)) {
        problems.push('Tier band ' + (i + 1) + ' has no numeric lowest score');
        return;
      }
      if (i === 0 && band.lowestScore !== 0) { problems.push('The lowest tier band does not start at 0'); }
      var before = bands[i - 1];
      if (i > 0 && before && isNumber(before.lowestScore)) {
        if (band.lowestScore <= before.lowestScore) {
          problems.push('Tier band ' + (i + 1) + ' is out of order');
        } else if (isNumber(before.highestScore) && before.highestScore >= band.lowestScore) {
          problems.push('Tier bands ' + i + ' and ' + (i + 1) + ' overlap');
        }
      }
    });
    return problems;
  }

  return {
    SCREENS: SCREENS,
    newRun: newRun,
    canMoveTo: canMoveTo,
    moveTo: moveTo,
    canPick: canPick,
    startBattle: startBattle,
    scan: scan,
    roundResult: roundResult,
    previewScore: previewScore,
    nextRound: nextRound,
    finalSummary: finalSummary,
    checkData: checkData
  };
})();

var root = (typeof window !== 'undefined') ? window : globalThis;
root.ChipQuest = Object.assign(root.ChipQuest || {}, { rules: rules });
if (typeof module !== 'undefined') { module.exports = rules; }
