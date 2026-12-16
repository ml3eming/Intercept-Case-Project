'use strict';
// Chip Quest screen layer. Holds the one live Run, draws the six screens and hands every
// action to the rules. It never decides a rule. Pick, Battle and Result are the real
// screens (unit 4) and so is Final (unit 6); Title and How to play are the plain shells
// from unit 1. All text is written with textContent only. No network, no storage; the
// one thing that leaves the page is the share text, copied when the player presses Share.
// Every number and chip shown is illustrative.

var ui = (function () {
  var FAILURE_FALLBACK = 'Something went wrong. Reload the page.';
  var PAUSE_MS = 1000;
  var HEART_FULL = '♥';
  var HEART_EMPTY = '♡';
  var TICK = '✓';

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
  var battleParts = null;
  // Counts screens drawn, so a late copy result or timer for an old screen is ignored.
  var drawNumber = 0;
  var copiedTimer = null;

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

  // Whole number text with a comma between each group of three digits. The same fixed rule
  // as the rules' own number text; it never reads the browser's language setting.
  function commas(n) {
    var digits = String(n);
    var out = '';
    while (digits.length > 3) {
      out = ',' + digits.slice(-3) + out;
      digits = digits.slice(0, -3);
    }
    return digits + out;
  }

  // The width of a bar as percentage text: value out of max, held between empty and full.
  // The language is fixed, so the text is the same on every device.
  function percent(value, max) {
    var ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
    return ratio.toLocaleString('en', { style: 'percent' });
  }

  // ----- the element helper: words only ever reach the page through textContent -----

  function node(tag, text, className) {
    var n = document.createElement(tag);
    if (text !== undefined && text !== null) { n.textContent = text; }
    if (className) { n.className = className; }
    return n;
  }

  function button(label, onPress, secondary) {
    var b = node('button', label, secondary ? 'secondary' : '');
    b.setAttribute('type', 'button');
    b.addEventListener('click', function () { act(onPress); });
    // A held Enter would repeat the click, possibly on the next screen; a held key counts once.
    b.addEventListener('keydown', function (event) { if (event.repeat) { event.preventDefault(); } });
    return b;
  }

  // The three chip creatures, drawn here so nothing is loaded. Each is a body outline and
  // where its eyes and mouth sit; data.js says which creature a chip is.
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SPRITES = {
    flame: {
      body: 'M24 3C27 13 40 18 40 31C40 40 33 45 24 45C15 45 8 40 8 31C8 23 13 20 15 15C18 19 19 21 21 22C19 15 21 8 24 3Z',
      eyes: [['18', '30'], ['30', '30']],
      mouth: 'M20 37Q24 41 28 37'
    },
    drop: {
      body: 'M24 3C24 3 40 22 40 31C40 39.5 33 45 24 45C15 45 8 39.5 8 31C8 22 24 3 24 3Z',
      eyes: [['18', '30'], ['30', '30']],
      mouth: 'M20 37Q24 40 28 37'
    },
    bolt: {
      body: 'M30 2L7 28H19L15 46L42 19H29L36 2Z',
      eyes: [['19', '22'], ['30', '21']],
      mouth: 'M21 29Q26 31 30 27'
    },
    // The threats. "detail" is a dark marking drawn under the eyes.
    thief: {
      body: 'M24 4C33 4 38 11 38 19C38 24 36 27 34 29C41 32 44 38 44 45H4C4 38 7 32 14 29C12 27 10 24 10 19C10 11 15 4 24 4Z',
      detail: 'M10 14H38V24H10Z',
      eyes: [['18', '19'], ['30', '19']],
      mouth: 'M20 29Q26 31 30 27'
    },
    box: {
      body: 'M6 10L42 7L44 42L8 45Z',
      detail: 'M20 9L28 8.4L28.4 17L20.4 17.6ZM12 19L22 23L21 25.5L11 21.5ZM38 18L28 23L29 25.5L39 20.5Z',
      eyes: [['17', '29'], ['33', '28']],
      mouth: 'M19 39Q25 34 32 38'
    },
    // A knight: crowned helm over armoured shoulders, eyes looking out of the visor slit.
    knight: {
      body: 'M11 22C11 15 16 11 24 11C32 11 37 15 37 22V30L45 35V46H3V35L11 30Z',
      crown: 'M13 14L11 1L18 7L24 0L30 7L37 1L35 14Z',
      detail: 'M14 16H34V26H14ZM22.5 26H25.5V34H22.5ZM11 34L24 39L37 34V37L24 42L11 37Z',
      eyes: [['19', '21'], ['29', '21']],
      mouth: 'M18 31H21M27 31H30'
    }
  };

  function shape(tag, attributes) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attributes).forEach(function (name) { el.setAttribute(name, attributes[name]); });
    return el;
  }

  function sprite(kind) {
    var art = SPRITES[kind];
    var svg = shape('svg', { viewBox: '0 0 48 48', 'class': 'sprite sprite-' + kind, focusable: 'false' });
    svg.appendChild(shape('path', { d: art.body, 'class': 'sprite-body' }));
    if (art.detail) { svg.appendChild(shape('path', { d: art.detail, 'class': 'sprite-detail' })); }
    if (art.crown) { svg.appendChild(shape('path', { d: art.crown, 'class': 'sprite-crown' })); }
    var eyes = shape('g', { 'class': 'sprite-eyes' });
    art.eyes.forEach(function (at) {
      eyes.appendChild(shape('circle', { cx: at[0], cy: at[1], r: '4.5', 'class': 'sprite-white' }));
      eyes.appendChild(shape('circle', { cx: at[0], cy: at[1], r: '2.2', 'class': 'sprite-pupil' }));
    });
    svg.appendChild(eyes);
    svg.appendChild(shape('path', { d: art.mouth, 'class': 'sprite-mouth' }));
    return svg;
  }

  function chipBlock(chip, small) {
    var b = node('span', null, small ? 'chip-block small' : 'chip-block');
    b.setAttribute('aria-hidden', 'true');
    b.style.color = chip.colour;
    if (SPRITES[chip.icon]) { b.appendChild(sprite(chip.icon)); }
    return b;
  }

  // ----- the bar builder: label, number written beside the bar, width through style -----

  // kind is 'good' (accent colour) or 'low' (warning orange, "keep low"). The words are
  // always written, so colour is never the only signal. The bar itself is decoration.
  // shortLabel is optional: the style sheet shows it in place of the label in the compact
  // layout. It is hidden from screen readers, which keep reading the full label.
  function bar(label, valueText, fillText, kind, shortLabel) {
    var root = node('span', null, 'stat');
    var labelEl = node('span', label, 'stat-label');
    var shortEl = null;
    if (shortLabel) {
      shortEl = node('span', shortLabel, 'stat-short');
      shortEl.setAttribute('aria-hidden', 'true');
    }
    var valueEl = node('span', valueText, 'stat-value');
    var well = node('span', null, 'bar');
    well.setAttribute('aria-hidden', 'true');
    var fill = node('span', null, 'bar-fill ' + kind);
    fill.style.width = fillText;
    well.appendChild(fill);
    root.appendChild(labelEl);
    if (shortEl) { root.appendChild(shortEl); }
    root.appendChild(valueEl);
    root.appendChild(well);
    return { root: root, label: labelEl, value: valueEl, fill: fill };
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

  function clearCopied() {
    if (copiedTimer !== null) { clearTimeout(copiedTimer); }
    copiedTimer = null;
  }

  // Drops the timers, the Scan action and the Battle record on any screen change.
  function clearPause() {
    clearCopied();
    drawNumber += 1;
    if (pauseTimer !== null) { clearTimeout(pauseTimer); }
    pauseTimer = null;
    pausing = false;
    scanButton = null;
    onScan = null;
    battleParts = null;
  }

  function begin(h1Text) {
    clearPause();
    mount.replaceChildren();
    mount.className = '';
    var h1 = node('h1', h1Text);
    h1.tabIndex = -1;
    mount.appendChild(h1);
    return h1;
  }

  // The bottom action bar. A screen adds it last, so the style sheet can stick it to the
  // bottom of the window without changing the reading or tab order.
  function actionBar() {
    var row = node('div', null, 'action-bar');
    mount.appendChild(row);
    return row;
  }

  // Places focus without moving the page; a new screen is scrolled to the top by render().
  function focusOn(el) {
    if (el && typeof el.focus === 'function') { el.focus({ preventScroll: true }); }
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
    mount.className = 'title-screen';
    mount.appendChild(node('p', 'A thief at the porch. Boxes falling. Shelves running empty. Which chip do you deploy?'));
    var blocks = node('div', null, 'chip-blocks');
    data.chips.forEach(function (chip) { blocks.appendChild(chipBlock(chip, false)); });
    mount.appendChild(blocks);
    var row = actionBar();
    var play = button('Play', function () {
      if (apply(rules.moveTo(run, 'howto', data), row)) {
        track('play');
        render();
      }
    });
    row.appendChild(play);
    focusOn(play);
  }

  function drawHowTo() {
    begin('How to play');
    mount.className = 'howto-screen';
    var steps = node('ol');
    [
      'Read the job: its battery, budget and threat speed.',
      'Pick a chip. Over budget? It is greyed out.',
      'Scan until you catch the threat.'
    ].forEach(function (s) { steps.appendChild(node('li', s)); });
    var card = node('section', null, 'howto-card');
    mount.appendChild(card);
    card.appendChild(steps);
    var rulesRow = node('div', null, 'howto-rules');
    card.appendChild(rulesRow);
    [
      ['❤️', 'Hearts: you start with ' + data.settings.startingHearts + '. If the threat is faster than your chip, ' +
        'you lose one on every scan, even when you catch it. Lose them all and you lose the round.'],
      ['🏆', 'Score: win a round = ' + data.settings.winPoints + ' points, plus ' +
        data.settings.pointsPerDollarSaved + ' points for every $1 you save in total. Lose a round = 0.']
    ].forEach(function (rule) {
      var tile = node('div', null, 'howto-tile');
      var icon = node('span', rule[0], 'howto-icon');
      icon.setAttribute('aria-hidden', 'true');
      tile.appendChild(icon);
      tile.appendChild(node('p', rule[1]));
      rulesRow.appendChild(tile);
    });
    card.appendChild(node('h2', 'Four things to watch'));
    var stats = node('ul', null, 'howto-stats');
    [
      'Speed: who acts first',
      'Accuracy: how often a scan catches the threat',
      'Battery per scan: what every scan takes off your battery',
      'Cost: what it costs per device'
    ].forEach(function (s) { stats.appendChild(node('li', s)); });
    card.appendChild(stats);
    var row = actionBar();
    function start() {
      if (apply(rules.moveTo(run, 'pick', data), row)) { render(); }
    }
    var skip = button('Skip', start, true);
    row.appendChild(skip);
    row.appendChild(button('Start round 1', start));
    focusOn(skip);
  }

  // ----- Pick -----

  function devicesText(job) {
    return job.devices + (job.devices === 1 ? ' device' : ' devices');
  }

  // The job card: every value comes from the data file for the current round.
  // The round's threat as a creature. Its name is always written beside it, so it is
  // hidden from screen readers. Its colour is set in the style sheet.
  function threatBlock(job) {
    var b = node('span', null, 'chip-block threat-block threat-' + job.threatIcon);
    b.setAttribute('aria-hidden', 'true');
    if (SPRITES[job.threatIcon]) { b.appendChild(sprite(job.threatIcon)); }
    return b;
  }

  function jobCard(job) {
    var panel = node('section', null, 'panel job-card');
    var budget = 'Budget $' + job.budgetPerDevice + ' per device';
    if (job.devices > 1) {
      budget += ' ($' + commas(job.budgetPerDevice * job.devices) + ' for ' + job.devices + ' devices)';
    }
    panel.appendChild(threatBlock(job));
    panel.appendChild(node('p', 'Battery ' + job.battery + ' | ' + budget + ' | ' + devicesText(job)));
    panel.appendChild(node('p', 'Threat: ' + job.threatName + ', speed ' + job.threatSpeed +
      ' | Catch ' + job.catchesToWin + ' to win'));
    panel.appendChild(node('p', 'Bonus: ' + data.settings.pointsPerDollarSaved +
      ' points per $1 saved in total, only if you win'));
    return panel;
  }

  // The four stat bars of a chip card. "Battery per scan" and "Costs" are things to keep low.
  function chipStatBars(chip) {
    var s = data.settings;
    return [
      bar('Speed', String(chip.speed), percent(chip.speed, s.barScaleSpeed), 'good', 'Spd'),
      // Accuracy is already a whole-number percentage, so it is its own bar width.
      bar('Accuracy', chip.accuracy + '%', chip.accuracy + '%', 'good', 'Acc'),
      bar('Battery per scan', String(chip.power), percent(chip.power, s.barScalePower), 'low', 'Batt'),
      bar('Costs', '$' + chip.cost, percent(chip.cost, s.barScaleCost), 'low', 'Cost')
    ];
  }

  // What this round's whole budget buys with this chip: devices covered when there are
  // several, money spent when there is one. Words say it too, never the bar alone.
  function budgetBar(chip, job) {
    var total = job.budgetPerDevice * job.devices;
    var cost = chip.cost * job.devices;
    var fits = cost <= total;
    var covered = Math.min(job.devices, Math.floor(total / chip.cost));
    var text;
    var width;
    if (job.devices > 1) {
      text = fits ?
        'All ' + commas(job.devices) + ' covered, $' + commas(total - cost) + ' left over' :
        'Only ' + commas(covered) + ' of ' + commas(job.devices) + ' covered: all need $' + commas(cost);
      width = percent(covered, job.devices);
    } else {
      text = fits ?
        '$' + commas(cost) + ' of $' + commas(total) + ' spent, $' + commas(total - cost) + ' left over' :
        'Needs $' + commas(cost) + ', you have $' + commas(total);
      width = percent(cost, total);
    }
    var b = bar(job.devices > 1 ? 'Coverage' : 'Budget', text, width, fits ? 'good' : 'low');
    b.root.className = 'stat coverage';
    return b;
  }

  function drawPick() {
    var job = currentJob();
    begin('Round ' + run.roundNumber + ' of ' + data.jobs.length + ': ' + job.name);
    mount.className = 'pick-screen';
    mount.appendChild(jobCard(job));

    var group = node('fieldset', null, 'chip-choices');
    group.appendChild(node('legend', 'Choose a chip'));
    var cards = [];
    var firstEnabled = null;
    var deploy = null;
    var deployReason = node('span', 'Pick a chip first', 'reason');

    // Sets every card's look and Deploy from the one chosen chip held by this screen.
    function refreshPick() {
      var ready = false;
      cards.forEach(function (c) {
        var chosen = c.gate.ok && selectedChip === c.chip.chipId;
        if (chosen) { ready = true; }
        c.row.className = 'chip-card' + (c.gate.ok ? '' : ' disabled') + (chosen ? ' selected' : '');
        if (c.gate.ok) { c.status.textContent = chosen ? TICK + ' Selected' : 'Select'; }
      });
      deploy.disabled = !ready;
      deployReason.textContent = ready ? '' : 'Pick a chip first';
    }

    data.chips.forEach(function (chip) {
      var gate = rules.canPick(data, run.roundNumber, chip.chipId);
      var row = node('div', null, 'chip-card');
      row.style.setProperty('--chip', chip.colour);
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'chip';
      input.id = 'chip-' + chip.chipId;
      input.value = chip.chipId;
      input.disabled = !gate.ok;
      input.checked = gate.ok && selectedChip === chip.chipId;
      function choose() {
        selectedChip = chip.chipId;
        refreshPick();
      }
      input.addEventListener('change', choose);
      // Enter selects too (Space already does). Setting checked from script fires no
      // change event, so the screen is refreshed here.
      input.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter') { return; }
        event.preventDefault();
        if (event.repeat) { return; }
        act(function () {
          input.checked = true;
          choose();
        });
      });
      var label = document.createElement('label');
      label.htmlFor = input.id;
      var head = node('span', null, 'chip-head');
      head.appendChild(chipBlock(chip, true));
      head.appendChild(node('span', chip.name, 'chip-name'));
      label.appendChild(head);
      chipStatBars(chip).forEach(function (b) { label.appendChild(b.root); });
      label.appendChild(budgetBar(chip, job).root);
      var status = node('span', gate.ok ? 'Select' : gate.reason, gate.ok ? 'card-status' : 'card-status refusal');
      label.appendChild(status);
      // A heading for screen readers, outside the label so the whole card still selects.
      row.appendChild(node('h2', chip.name, 'visually-hidden'));
      row.appendChild(input);
      row.appendChild(label);
      group.appendChild(row);
      cards.push({ chip: chip, gate: gate, row: row, input: input, status: status });
      if (gate.ok && !firstEnabled) { firstEnabled = input; }
    });
    mount.appendChild(group);

    var row = actionBar();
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
    refreshPick();
    focusOn(firstEnabled);
    // Attached after the first focus, so only the player's own moves scroll a card into view.
    cards.forEach(function (c) {
      c.input.addEventListener('focus', function () {
        if (typeof c.row.scrollIntoView === 'function') { c.row.scrollIntoView({ block: 'nearest' }); }
      });
    });
  }

  // ----- Battle -----

  // Builds the Battle screen once. Its changing parts live in one record; update() reads the
  // live run and changes only what moved. The points panel is set here and never touched again.
  function drawBattle() {
    var job = currentJob();
    var chip = chipById(run.picks[run.picks.length - 1]);
    begin(job.name);
    var parts = {};
    battleParts = parts;

    var layout = node('div', null, 'battle');
    mount.appendChild(layout);

    var threat = node('section', null, 'panel threat');
    threat.appendChild(node('h2', 'Threat: ' + job.threatName));
    threat.appendChild(threatBlock(job));
    parts.caught = bar('Caught:', '', '', 'good');
    threat.appendChild(parts.caught.root);
    var speedLine = chip.speed > job.threatSpeed ?
      'You act first: speed ' + chip.speed + ' vs ' + job.threatSpeed :
      'The threat acts first: speed ' + chip.speed + ' vs ' + job.threatSpeed + ' (a heart is lost each scan)';
    threat.appendChild(node('p', speedLine, 'first-line'));
    layout.appendChild(threat);

    var you = node('section', null, 'panel you');
    var youHead = node('h2');
    youHead.appendChild(chipBlock(chip, true));
    youHead.appendChild(document.createTextNode('Your chip: ' + chip.name));
    you.appendChild(youHead);
    var heartsLine = node('p', null, 'hearts-line');
    parts.heartsText = node('span', '', 'hearts-text');
    var heartsRow = node('span', null, 'hearts');
    heartsRow.setAttribute('aria-hidden', 'true');
    parts.hearts = [];
    for (var i = 0; i < data.settings.startingHearts; i += 1) {
      var heart = node('span', HEART_FULL, 'heart');
      parts.hearts.push(heart);
      heartsRow.appendChild(heart);
    }
    heartsLine.appendChild(parts.heartsText);
    heartsLine.appendChild(heartsRow);
    you.appendChild(heartsLine);
    parts.battery = bar('Battery:', '', '', 'good');
    parts.lowWord = node('span', '', 'low-word');
    parts.battery.root.appendChild(parts.lowWord);
    you.appendChild(parts.battery.root);
    layout.appendChild(you);

    var log = node('section', null, 'panel log laptop-only');
    log.appendChild(node('h2', 'Log'));
    parts.log = node('ol', null, 'log-list');
    log.appendChild(parts.log);
    layout.appendChild(log);

    var preview = rules.previewScore(run, data);
    if (!preview.ok) { throw new Error(preview.reason); }
    var p = preview.report;
    var points = node('section', null, 'panel points laptop-only');
    points.appendChild(node('h2', 'If you win this round'));
    points.appendChild(node('p', 'Win: ' + p.basePointsText + ' points'));
    points.appendChild(node('p', 'Bonus: $' + p.dollarsSavedText + ' saved x ' +
      data.settings.pointsPerDollarSaved + ' = ' + p.bonusText));
    points.appendChild(node('p', 'Total: ' + p.totalText + ' points', 'points-total'));
    layout.appendChild(points);

    // A small polite line that reads out the latest scan.
    parts.announce = node('p', '', 'note');
    parts.announce.setAttribute('aria-live', 'polite');
    mount.appendChild(parts.announce);

    var row = actionBar();
    var scan = button('Scan (uses ' + chip.power + ' battery)', function () { doScan(); });
    row.appendChild(scan);
    row.appendChild(node('span', 'Press Space to scan', 'reason'));
    parts.refusalSlot = node('div', null, 'refusal-slot');
    row.appendChild(parts.refusalSlot);
    parts.scan = scan;
    scanButton = scan;

    // The one place the screen changes after a scan.
    function update() {
      var b = run.battle;
      parts.caught.value.textContent = b.catches + ' of ' + job.catchesToWin;
      parts.caught.fill.style.width = percent(b.catches, job.catchesToWin);
      parts.heartsText.textContent = 'Hearts: ' + b.hearts + ' of ' + data.settings.startingHearts;
      parts.hearts.forEach(function (h, index) {
        h.textContent = index < b.hearts ? HEART_FULL : HEART_EMPTY;
      });
      parts.battery.value.textContent = b.battery + ' of ' + job.battery;
      parts.battery.fill.style.width = percent(b.battery, job.battery);
      var low = b.battery <= data.settings.lowBatteryScans * chip.power;
      parts.battery.fill.className = low ? 'bar-fill low' : 'bar-fill good';
      parts.lowWord.textContent = low ? 'Battery low' : '';
      var recent = b.log.slice(-data.settings.logLines).reverse();
      parts.log.replaceChildren.apply(parts.log, recent.map(function (line) { return node('li', line); }));
      parts.announce.textContent = b.log.length > 0 ? b.log[b.log.length - 1] : '';
    }

    function doScan() {
      if (pausing) { return; }
      var result = rules.scan(run, data, Math.random);
      if (!apply(result, parts.refusalSlot)) { return; }
      parts.refusalSlot.replaceChildren();
      track('scan', { scan: result.report.scanNumber, hit: result.report.hit });
      update();
      if (run.battle.outcome !== 'playing') {
        track('round-end', { round: run.roundNumber, outcome: run.battle.outcome });
        // Marked disabled but keeps keyboard focus, so focus is never lost.
        pausing = true;
        scan.setAttribute('aria-disabled', 'true');
        focusOn(scan);
        pauseTimer = setTimeout(function () {
          pauseTimer = null;
          act(function () {
            if (apply(rules.moveTo(run, 'result', data), parts.refusalSlot)) { render(); }
          });
        }, PAUSE_MS);
      }
    }
    onScan = doScan;
    update();
    focusOn(scan);
  }

  // ----- Result -----

  // One comparison row: what the job needed against what the player brought, as two bars.
  function compareRow(name, needed, brought, broughtKind) {
    var row = node('div', null, 'compare-row');
    row.appendChild(node('h3', name, 'compare-name'));
    var left = bar(needed.label, needed.text, needed.fill, 'good');
    var right = bar(brought.label, brought.text, brought.fill, broughtKind || 'low');
    row.appendChild(left.root);
    row.appendChild(right.root);
    return row;
  }

  function drawResult() {
    var info = rules.roundResult(run, data);
    if (!info.ok) { throw new Error(info.reason); }
    var r = info.report;
    var won = r.outcome === 'won';
    var job = currentJob();
    var chip = chipById(r.chipId);
    var s = data.settings;
    begin('Round ' + r.roundNumber + ': ' + textFor(won ? 'win-headline' : 'loss-headline'));
    if (!won) { mount.appendChild(node('p', textFor(r.reason))); }
    var list = node('ul', null, 'state-lines');
    list.appendChild(node('li', 'Scans ' + r.scans));
    list.appendChild(node('li', 'Catches ' + r.catches));
    list.appendChild(node('li', 'Battery used ' + r.batteryUsed));
    mount.appendChild(list);

    var compare = node('section', null, 'panel compare');
    compare.appendChild(node('h2', 'What the job needed against what you brought'));
    compare.appendChild(compareRow('Battery',
      { label: 'Needed', text: String(job.battery), fill: percent(job.battery, job.battery) },
      { label: 'You used', text: String(r.batteryUsed), fill: percent(r.batteryUsed, job.battery) }));
    compare.appendChild(compareRow('Speed',
      { label: 'Needed above', text: String(job.threatSpeed), fill: percent(job.threatSpeed, s.barScaleSpeed) },
      { label: 'You had', text: String(chip.speed), fill: percent(chip.speed, s.barScaleSpeed) }, 'good'));
    compare.appendChild(compareRow('Budget',
      { label: 'Budget', text: '$' + job.budgetPerDevice, fill: percent(job.budgetPerDevice, job.budgetPerDevice) },
      { label: 'You spent', text: '$' + chip.cost, fill: percent(chip.cost, job.budgetPerDevice) }));
    compare.appendChild(node('p', 'Needed battery ' + job.battery + ', you used ' + r.batteryUsed +
      '. Needed speed above ' + job.threatSpeed + ', you had ' + chip.speed +
      '. Budget $' + job.budgetPerDevice + ', you spent $' + chip.cost + '.'));
    if (job.devices > 1) {
      compare.appendChild(node('p', job.devices + ' devices: budget $' + commas(job.budgetPerDevice * job.devices) +
        ', spent $' + commas(chip.cost * job.devices) + ', saved $' + commas(r.dollarsSaved)));
    }
    mount.appendChild(compare);

    var scoreLine = 'Round score: 0 points';
    if (won) {
      var preview = rules.previewScore(run, data);
      if (!preview.ok) { throw new Error(preview.reason); }
      var p = preview.report;
      scoreLine = 'Round score: ' + p.basePointsText + ' + ' + p.bonusText + ' = ' + p.totalText + ' points';
    }
    mount.appendChild(node('p', scoreLine, 'score-line'));
    mount.appendChild(node('p', 'Hint: ' + r.hint, 'hint-line'));

    var row = actionBar();
    var last = run.roundNumber === data.jobs.length;
    var next = button(last ? 'See your result' : 'Next round', function () {
      if (apply(rules.nextRound(run, data), row)) {
        track('next-round', { round: run.roundNumber });
        render();
      }
    });
    row.appendChild(next);
    focusOn(next);
  }

  // ----- Final -----

  // Score and tier name, from the summary.
  function scoreBlock(summary) {
    var block = node('p', null, 'final-score');
    block.appendChild(node('span', summary.scoreText + ' points', 'score-line'));
    var rank = summary.tier.rankText;
    block.appendChild(node('span', summary.tier.name + (rank ? ' · ' + rank : ''), 'tier-badge'));
    return block;
  }

  // The named parts of the tier bar, lowest first. The player's part says so in words.
  function tierBar(tier) {
    var list = node('ol', null, 'tier-bar');
    list.setAttribute('aria-label', 'Tiers, lowest to highest');
    data.tiers.slice().sort(function (a, b) { return a.lowestScore - b.lowestScore; }).forEach(function (band) {
      var current = band.tierNumber === tier.tierNumber;
      var part = node('li', null, current ? 'tier-part current' : 'tier-part');
      part.appendChild(node('span', band.name, 'tier-name'));
      if (band.rankText) { part.appendChild(node('span', band.rankText, 'tier-rank')); }
      if (current) {
        part.setAttribute('aria-current', 'true');
        part.appendChild(node('span', 'you are here', 'tier-here'));
      }
      list.appendChild(part);
    });
    return list;
  }

  // The Share button, its status line and, when copying fails, the text to copy by hand.
  // The text block is not a form field. Returns the holder and the button.
  function shareControl(text) {
    var shown = drawNumber;
    var presses = 0;
    var box = null;
    var holder = node('div', null, 'share');
    var status = node('p', '', 'share-status');
    status.setAttribute('role', 'status');

    function showCopied() {
      clearCopied();
      if (box) {
        box.remove();
        box = null;
      }
      share.textContent = 'Copied';
      status.textContent = 'Copied to the clipboard';
      copiedTimer = setTimeout(function () {
        copiedTimer = null;
        if (shown !== drawNumber) { return; }
        share.textContent = 'Share score';
        status.textContent = '';
      }, data.settings.copiedMillis);
    }

    function showFallback() {
      if (!box) {
        box = node('pre', text, 'share-text');
        box.tabIndex = 0;
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', 'Share text');
        holder.appendChild(box);
      }
      status.textContent = 'Copy did not work. Select the text below and copy it.';
      box.focus();
      var selection = window.getSelection ? window.getSelection() : null;
      if (selection) {
        var range = document.createRange();
        range.selectNodeContents(box);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }

    var share = button('Share score', function () {
      clearCopied();
      share.textContent = 'Share score';
      status.textContent = '';
      presses += 1;
      var press = presses;
      // Only the latest press on the screen still showing may change anything.
      function latest(show) {
        return function () {
          if (shown === drawNumber && press === presses) { act(show); }
        };
      }
      var pending;
      try {
        var clipboard = navigator.clipboard;
        pending = clipboard.writeText(text);
      } catch (error) {
        // No clipboard, no function, or refused at once: show the text instead.
        showFallback();
        return;
      }
      Promise.resolve(pending).then(latest(showCopied), latest(showFallback));
    });
    share.className = 'secondary final-control';
    holder.appendChild(share);
    holder.appendChild(status);
    return { root: holder, button: share };
  }

  // One row per round. On narrow or short windows the style sheet stacks the cells and shows
  // the written labels; the roles keep the table readable to screen readers either way.
  // Each round as a face-off: the chip picked against that round's threat, with the result
  // written out.
  function matchups(rounds) {
    var list = node('ul', null, 'matchups');
    rounds.forEach(function (r) {
      var job = data.jobs.find(function (j) { return j.jobNumber === r.roundNumber; });
      var chip = chipById(r.chipId);
      var won = r.outcome === 'won';
      var item = node('li', null, won ? 'matchup won' : 'matchup lost');
      var faces = node('div', null, 'matchup-faces');
      faces.appendChild(chipBlock(chip, true));
      faces.appendChild(node('span', 'vs', 'versus'));
      faces.appendChild(threatBlock(job));
      item.appendChild(faces);
      item.appendChild(node('span', job.name, 'matchup-job'));
      item.appendChild(node('span', chip.name + ' vs ' + job.threatName, 'matchup-names'));
      item.appendChild(node('span', (won ? 'Won · ' : 'Lost · ') + commas(r.score) + ' points', 'matchup-result'));
      list.appendChild(item);
    });
    return list;
  }
  // The pay-off after the score: which chip was Halden's, then what the game was teaching.
  function revealPanel() {
    var panel = node('section', null, 'panel reveal-panel');
    data.chips.forEach(function (chip) {
      if (chip.realName) { panel.appendChild(chipBlock(chip, false)); }
    });
    panel.appendChild(node('p', textFor('halden-reveal'), 'reveal'));
    panel.appendChild(node('p', textFor('lesson'), 'lesson'));
    var more = button('Learn more', drawChipPage);
    more.className = 'learn-more final-control';
    panel.appendChild(more);
    return panel;
  }

  // The page behind "Learn more": what the Halden chip is and which real-world
  // uses it suits. It is part of the final screen, so the run is left as it is.
  function drawChipPage() {
    var back;
    data.chips.forEach(function (chip) {
      if (!chip.realName) { return; }
      var h1 = begin('Meet the ' + chip.realName);
      mount.className = 'final-screen';
      mount.appendChild(chipBlock(chip, false));
      mount.appendChild(node('p', textFor('halden-about'), 'about'));

      mount.appendChild(node('h2', 'Where it fits'));
      var fits = node('ul', null, 'fit-list');
      data.jobs.forEach(function (job) {
        var item = node('li', null, 'panel');
        item.appendChild(node('h3', textFor('halden-case-' + job.jobNumber)));
        item.appendChild(node('p', textFor('halden-fit-' + job.jobNumber)));
        fits.appendChild(item);
      });
      mount.appendChild(fits);

      var row = actionBar();
      back = button('Back to results', render);
      row.appendChild(back);
      focusOn(h1);
    });
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') { window.scrollTo(0, 0); }
  }

  function drawFinal() {
    var info = rules.finalSummary(run, data);
    if (!info.ok) { throw new Error(info.reason); }
    var summary = info.report;
    if (!summary.tier) { throw new Error('The data has no score tiers'); }
    begin(summary.jobsDone + ' of ' + data.jobs.length + ' jobs completed');
    mount.className = 'final-screen';
    var trophy = node('section', null, 'trophy-card');
    var cup = node('span', '🏆', 'trophy');
    cup.setAttribute('aria-hidden', 'true');
    trophy.appendChild(cup);
    trophy.appendChild(scoreBlock(summary));
    trophy.appendChild(tierBar(summary.tier));
    trophy.appendChild(matchups(summary.rounds));
    mount.appendChild(trophy);
    mount.appendChild(revealPanel());
    var share = shareControl(summary.shareText);
    mount.appendChild(share.root);
    var row = actionBar();
    var again = button('Play again', function () {
      if (rules.canMoveTo(run, 'title', data)) {
        run = rules.newRun(data);
        selectedChip = '';
        track('play-again');
        render();
      }
    });
    row.appendChild(again);
    // "See your result" sits where Play again appears, so the second click of a double click
    // or double tap must not start a new run and wipe the score.
    row.addEventListener('click', function (event) {
      if (event.detail > 1) { event.stopPropagation(); }
    }, true);
    focusOn(share.button);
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
    // The chosen chip belongs to the Pick screen only; it is dropped when any other screen opens.
    if (run.currentScreen !== 'pick') { selectedChip = ''; }
    draw();
    // Every new screen starts at the top; focus was placed without scrolling.
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') { window.scrollTo(0, 0); }
  }

  // Space scans on the Battle screen only. A press aimed at a control is left to that
  // control (the Scan button handles its own press once); a held key is ignored.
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
