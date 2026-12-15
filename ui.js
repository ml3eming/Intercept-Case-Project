'use strict';
// Chip Quest screen layer (thin slice). Holds the one live Run, draws the six
// screens and hands every action to the rules. It never decides a rule.
// All text is written with textContent only. No network, no storage.
// All numbers and chips shown are illustrative.

var ui = (function () {
  var FAILURE_FALLBACK = 'Something went wrong. Reload the page.';
  var PAUSE_MS = 1000;

  // ---------- tracking stub (contract C5): console only, never throws ----------

  function track(event, details) {
    try {
      var suffix = '';
      if (details !== undefined && details !== null) {
        try {
          suffix = ' ' + JSON.stringify(details);
        } catch (e) {
          suffix = ' ' + String(details);
        }
      }
      console.log('chipquest:' + String(event) + suffix);
    } catch (e) {
      // Tracking must never break the game.
    }
  }

  // ---------- the app (browser only) ----------

  var data = null;
  var rules = null;
  var mount = null;
  var run = null;
  var selectedChip = '';
  var pausing = false;
  var pauseTimer = null;
  var scanButton = null;
  var onScan = null;

  function textFor(key) {
    var row = data.text.find(function (t) { return t.textKey === key; });
    return row ? row.text : key;
  }

  function currentJob() {
    return data.jobs.find(function (j) { return j.jobNumber === run.roundNumber; });
  }

  function chipById(chipId) {
    return data.chips.find(function (c) { return c.chipId === chipId; });
  }

  // ----- small builders (textContent only) -----

  function node(tag, text, className) {
    var n = document.createElement(tag);
    if (text !== undefined && text !== null) { n.textContent = text; }
    if (className) { n.className = className; }
    return n;
  }

  function button(label, onPress, secondary) {
    var b = node('button', label, secondary ? 'secondary' : '');
    b.type = 'button';
    b.addEventListener('click', function () { act(onPress); });
    return b;
  }

  function chipBlock(chip, small) {
    var b = node('span', null, small ? 'chip-block small' : 'chip-block');
    b.setAttribute('aria-hidden', 'true');
    b.style.backgroundColor = chip.colour;
    b.style.borderColor = chip.colour;
    return b;
  }

  function showFailure(error) {
    try {
      console.error(error);
    } catch (e) {
      // ignore
    }
    if (!mount) { return; }
    var message = FAILURE_FALLBACK;
    try { message = textFor('page-failure'); } catch (e) { message = FAILURE_FALLBACK; }
    mount.replaceChildren(node('p', message));
  }

  // Runs an action; any throw (a programming mistake) shows the failure message.
  function act(fn) {
    try {
      fn();
    } catch (error) {
      showFailure(error);
    }
  }

  function clearPause() {
    if (pauseTimer !== null) { clearTimeout(pauseTimer); }
    pauseTimer = null;
    pausing = false;
    scanButton = null;
    onScan = null;
  }

  function begin(h1Text) {
    clearPause();
    mount.replaceChildren();
    var h1 = node('h1', h1Text);
    h1.tabIndex = -1;
    mount.appendChild(h1);
    return h1;
  }

  function actions() {
    var row = node('div', null, 'actions');
    mount.appendChild(row);
    return row;
  }

  // Shows a refusal as text next to the control, never as a pop-up.
  function refusal(holder, reason) {
    var old = holder.querySelector('.refusal');
    if (old) { old.remove(); }
    holder.appendChild(node('p', reason, 'refusal'));
  }

  // ----- the routing for a rules result -----

  function apply(result, holder) {
    if (!result.ok) {
      refusal(holder, result.reason);
      return false;
    }
    run = result.state;
    return true;
  }

  // ---------- screens ----------

  function drawTitle() {
    begin('Chip Quest');
    mount.appendChild(node('p', 'Your doorbell camera runs on one small battery... Which chip would you trust with it?'));
    var blocks = node('div', null, 'chip-blocks');
    data.chips.forEach(function (chip) { blocks.appendChild(chipBlock(chip, false)); });
    mount.appendChild(blocks);
    var row = actions();
    var play = button('Play', function () {
      if (apply(rules.moveTo(run, 'howto', data), row)) {
        track('play');
        render();
      }
    });
    row.appendChild(play);
    mount.appendChild(node('p', 'No sign-up. Nothing saved.', 'note'));
    play.focus();
  }

  function drawHowTo() {
    begin('How to play');
    var steps = node('ol');
    [
      'Pick a chip for the job. Over budget? It is greyed out.',
      'Press Scan until you catch the threat.',
      'See what the job needed, then take the next job.'
    ].forEach(function (s) { steps.appendChild(node('li', s)); });
    mount.appendChild(steps);
    mount.appendChild(node('p', 'Four things to watch:'));
    var stats = node('ul');
    [
      'Speed: who acts first',
      'Accuracy: how often a scan catches the threat',
      'Power: battery every scan uses',
      'Cost: what it costs per device'
    ].forEach(function (s) { stats.appendChild(node('li', s)); });
    mount.appendChild(stats);
    mount.appendChild(node('p',
      'Score: win a round = ' + data.settings.winPoints + ' points, plus ' +
      data.settings.pointsPerDollarSaved + ' points for every $1 you save in total. Lose a round = 0.'));
    var row = actions();
    function start() {
      if (apply(rules.moveTo(run, 'pick', data), row)) { render(); }
    }
    var skip = button('Skip', start, true);
    row.appendChild(skip);
    row.appendChild(button('Start round 1', start));
    skip.focus();
  }

  function drawPick() {
    var job = currentJob();
    begin('Round ' + run.roundNumber + ' of ' + data.jobs.length + ': ' + job.name);
    var panel = node('div', null, 'panel');
    panel.appendChild(node('p', 'Battery ' + job.battery + ' | Budget $' + job.budgetPerDevice +
      ' per device | ' + job.devices + (job.devices === 1 ? ' device' : ' devices')));
    panel.appendChild(node('p', 'Threat: ' + job.threatName + ', speed ' + job.threatSpeed +
      ' | Catch ' + job.catchesToWin + ' to win'));
    mount.appendChild(panel);

    var group = node('fieldset', null, 'chip-choices');
    group.appendChild(node('legend', 'Choose a chip'));
    var firstEnabled = null;
    var deploy = null;
    var deployReason = node('span', 'Pick a chip first', 'reason');

    function refreshDeploy() {
      var ready = selectedChip !== '';
      deploy.disabled = !ready;
      deployReason.textContent = ready ? '' : 'Pick a chip first';
    }

    data.chips.forEach(function (chip) {
      var gate = rules.canPick(data, run.roundNumber, chip.chipId);
      var row = node('div', null, gate.ok ? 'chip-choice' : 'chip-choice disabled');
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'chip';
      input.id = 'chip-' + chip.chipId;
      input.value = chip.chipId;
      input.disabled = !gate.ok;
      input.checked = selectedChip === chip.chipId && gate.ok;
      input.addEventListener('change', function () {
        selectedChip = chip.chipId;
        refreshDeploy();
      });
      var label = document.createElement('label');
      label.htmlFor = input.id;
      label.appendChild(chipBlock(chip, true));
      label.appendChild(node('span', chip.name + ', costs $' + chip.cost));
      if (!gate.ok) { label.appendChild(node('span', gate.reason, 'refusal')); }
      row.appendChild(input);
      row.appendChild(label);
      group.appendChild(row);
      if (gate.ok && !firstEnabled) { firstEnabled = input; }
    });
    mount.appendChild(group);

    var row = actions();
    deploy = button('Deploy', function () {
      if (selectedChip === '') { return; }
      var pickedId = selectedChip;
      if (apply(rules.startBattle(run, data, pickedId), row)) {
        track('deploy', { chip: pickedId, round: run.roundNumber });
        selectedChip = '';
        render();
      }
    });
    row.appendChild(deploy);
    row.appendChild(deployReason);
    refreshDeploy();
    if (firstEnabled) { firstEnabled.focus(); }
  }

  function stateLine(label, value, total) {
    return label + ': ' + value + ' of ' + total;
  }

  function drawBattle() {
    var job = currentJob();
    var chip = chipById(run.picks[run.picks.length - 1]);
    begin(job.name);
    var chipLine = node('p', null);
    chipLine.appendChild(chipBlock(chip, true));
    chipLine.appendChild(document.createTextNode('Chip: ' + chip.name));
    mount.appendChild(chipLine);

    var list = node('ul', null, 'state-lines');
    var caught = node('li');
    var hearts = node('li');
    var battery = node('li');
    list.appendChild(caught);
    list.appendChild(hearts);
    list.appendChild(battery);
    mount.appendChild(list);
    var last = node('p', '', 'note');
    last.setAttribute('aria-live', 'polite');
    mount.appendChild(last);

    function paint() {
      var b = run.battle;
      caught.textContent = stateLine('Caught', b.catches, job.catchesToWin);
      hearts.textContent = stateLine('Hearts', b.hearts, data.settings.startingHearts);
      battery.textContent = stateLine('Battery', b.battery, job.battery);
      last.textContent = b.log.length > 0 ? b.log[b.log.length - 1] : '';
    }
    paint();

    var row = actions();
    var scan = button('Scan (uses ' + chip.power + ' battery)', function () { doScan(); });
    row.appendChild(scan);
    scanButton = scan;

    function doScan() {
      if (pausing) { return; }
      var result = rules.scan(run, data, Math.random);
      if (!apply(result, row)) { return; }
      track('scan', { scan: result.report.scanNumber, hit: result.report.hit });
      paint();
      if (run.battle.outcome !== 'playing') {
        track('round-end', { round: run.roundNumber, outcome: run.battle.outcome });
        // Marked disabled but keeps keyboard focus, so focus is never lost.
        pausing = true;
        scan.setAttribute('aria-disabled', 'true');
        scan.focus();
        pauseTimer = setTimeout(function () {
          pauseTimer = null;
          act(function () {
            if (apply(rules.moveTo(run, 'result', data), row)) { render(); }
          });
        }, PAUSE_MS);
      }
    }
    onScan = doScan;
    scan.focus();
  }

  function drawResult() {
    var info = rules.roundResult(run, data);
    if (!info.ok) { throw new Error(info.reason); }
    var r = info.report;
    var won = r.outcome === 'won';
    begin('Round ' + r.roundNumber + ': ' + textFor(won ? 'win-headline' : 'loss-headline'));
    if (!won) { mount.appendChild(node('p', textFor(r.reason))); }
    var list = node('ul', null, 'state-lines');
    list.appendChild(node('li', 'Scans ' + r.scans));
    list.appendChild(node('li', 'Catches ' + r.catches));
    list.appendChild(node('li', 'Battery used ' + r.batteryUsed));
    mount.appendChild(list);
    var row = actions();
    var last = run.roundNumber === data.jobs.length;
    var next = button(last ? 'See your result' : 'Next round', function () {
      if (apply(rules.nextRound(run, data), row)) {
        track('next-round', { round: run.roundNumber });
        render();
      }
    });
    row.appendChild(next);
    next.focus();
  }

  function drawFinal() {
    var summary = rules.finalSummary(run, data).report;
    begin(summary.jobsDone + ' of ' + data.jobs.length + ' jobs done');
    var row = actions();
    var again = button('Play again', function () {
      if (rules.canMoveTo(run, 'title', data)) {
        run = rules.newRun(data);
        selectedChip = '';
        track('play-again');
        render();
      }
    });
    row.appendChild(again);
    again.focus();
  }

  var DRAW = {
    title: drawTitle,
    howto: drawHowTo,
    pick: drawPick,
    battle: drawBattle,
    result: drawResult,
    final: drawFinal
  };

  function render() {
    var draw = DRAW[run.currentScreen];
    if (!draw) { throw new Error('Unknown screen: ' + run.currentScreen); }
    draw();
  }

  // Space scans on the Battle screen only. A press aimed at a control is left to
  // that control (the Scan button handles its own press once); a held key is ignored.
  function onKey(event) {
    act(function () {
      if (!run || run.currentScreen !== 'battle' || !onScan) { return; }
      if (event.code !== 'Space' && event.key !== ' ') { return; }
      var tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : '';
      if (tag === 'button' || tag === 'input' || tag === 'a' || tag === 'select' || tag === 'textarea') { return; }
      event.preventDefault();
      if (event.repeat) { return; }
      onScan();
    });
  }

  function start() {
    mount = document.getElementById('app');
    try {
      var cq = window.ChipQuest;
      if (!cq || !cq.data) { throw new Error('Missing piece: data.js did not load'); }
      if (!cq.rules) { throw new Error('Missing piece: game.js did not load'); }
      data = cq.data;
      rules = cq.rules;
      run = rules.newRun(data);
      document.addEventListener('keydown', onKey);
      render();
    } catch (error) {
      showFailure(error);
    }
  }

  return { track: track, start: start };
})();

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  ui.start();
} else {
  var root = (typeof window !== 'undefined') ? window : globalThis;
  root.ChipQuest = Object.assign(root.ChipQuest || {}, { ui: ui });
  if (typeof module !== 'undefined') { module.exports = ui; }
}
