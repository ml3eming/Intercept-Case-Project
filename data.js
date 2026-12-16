'use strict';
// Chip Quest game data. Every tunable number and fixed sentence lives here and
// nowhere else. All numbers and chips are illustrative.
// Plain data only: no code, no page access, no network, no storage.

var data = {
  // Accuracy is a whole-number percentage (60 means 60%).
  // Colours are #RRGGBB. Cost is whole dollars. Power is battery used per scan.
  chips: [
    { chipId: 'pebble', name: 'Ember', icon: 'flame',speed: 3, accuracy: 60, power: 3, cost: 1, colour: '#A78BFA' },
    // realName is shown only on the Final screen.
    { chipId: 'halden', name: 'Tide', icon: 'drop',realName: 'Halden H-Series',speed: 5, accuracy: 80, power: 2, cost: 3, colour: '#4FD1C5' },
    { chipId: 'blazer', name: 'Bolt', icon: 'bolt', speed: 9, accuracy: 90, power: 7, cost: 8, colour: '#FF6B4A' }
  ],
  jobs: [
    // needText says in a word or two what the job needed most (Final screen).
    { jobNumber: 1, name: 'Porch Sentinel', battery: 30, budgetPerDevice: 10, devices: 1, threatName: 'Package thief', threatIcon: 'thief', threatSpeed: 4, catchesToWin: 5, needText: 'low power' },
    { jobNumber: 2, name: 'Forklift Phantom', battery: 80, budgetPerDevice: 10, devices: 1, threatName: 'Falling boxes', threatIcon: 'box', threatSpeed: 8, catchesToWin: 6, needText: 'speed' },
    { jobNumber: 3, name: 'Aisle Guardian', battery: 40, budgetPerDevice: 4, devices: 500, threatName: 'Empty shelf', threatIcon: 'knight', threatSpeed: 2, catchesToWin: 10, needText: 'low cost' }
  ],
  // The score tiers, lowest first. Chosen by score only; the top tier has no highest score.
  tiers: [
    { tierNumber: 1, name: 'Chip Rookie', lowestScore: 0, highestScore: 25499 },
    { tierNumber: 2, name: 'Chip Picker', rankText: 'Top 50%', lowestScore: 25500, highestScore: 26349 },
    { tierNumber: 3, name: 'Systems Thinker', rankText: 'Top 20%', lowestScore: 26350, highestScore: 26949 },
    { tierNumber: 4, name: 'Chip Architect', rankText: 'Top 1%', lowestScore: 26950 }
  ],
  // One settings object. winPoints and pointsPerDollarSaved are used from U2 on.
  settings: {
    startingHearts: 3,
    lowBatteryScans: 2,
    winPoints: 500,
    pointsPerDollarSaved: 50,
    // Bar scales for the screens (unit 4): a bar is full at this number. Display only.
    // There is no accuracy scale: accuracy is already a percentage, so its bar is that
    // percentage of the full width (a scale of 100 cannot be added here because the
    // existing check forbids the data number 100 as a literal in game.js).
    barScaleSpeed: 10,
    barScalePower: 10,
    barScaleCost: 10,
    // How many scan lines the Battle log keeps on screen (unit 4). Display only.
    logLines: 5,
    // How long the Share button reads "Copied", in milliseconds.
    copiedMillis: 2000
  },
  // One hand-written line per job and chip pair that can be played (unit 4).
  // Blazer X in job 3 is over budget and can never be played, so it has no line.
  hints: [
    { hintKey: '1-pebble', jobNumber: 1, chipId: 'pebble', text: 'Ember was slower than the threat (3 against 4), so it lost a heart on every scan and ran out of hearts after 3 scans.' },
    { hintKey: '1-halden', jobNumber: 1, chipId: 'halden', text: 'Tide acts first and uses only 2 battery a scan, enough for about 15 scans.' },
    { hintKey: '1-blazer', jobNumber: 1, chipId: 'blazer', text: 'Bolt is fast, but it uses 7 battery a scan, so a battery of 30 runs out after 4 scans.' },
    { hintKey: '2-pebble', jobNumber: 2, chipId: 'pebble', text: 'The falling boxes are faster than Ember (8 against 3), so it lost a heart on every scan.' },
    { hintKey: '2-halden', jobNumber: 2, chipId: 'halden', text: 'The falling boxes are faster than Tide (8 against 5), so it lost a heart on every scan.' },
    { hintKey: '2-blazer', jobNumber: 2, chipId: 'blazer', text: 'Here speed was the need: Bolt acts first (9 against 8) and its battery of 80 lasts about 11 scans.' },
    { hintKey: '3-pebble', jobNumber: 3, chipId: 'pebble', text: 'Ember is cheap but misses 4 in 10 scans, so 10 catches need about 17 scans and its battery lasts 13.' },
    { hintKey: '3-halden', jobNumber: 3, chipId: 'halden', text: 'Tide catches 8 in 10 scans and its battery lasts 20 scans, with $500 saved across 500 devices.' }
  ],
  text: [
    { textKey: 'loss-hearts', text: 'Too many threats got through' },
    { textKey: 'loss-battery', text: 'Battery died' },
    { textKey: 'win-headline', text: 'YOU WON' },
    { textKey: 'loss-headline', text: 'YOU LOST' },
    { textKey: 'page-failure', text: 'Something went wrong. Reload the page.' },
    { textKey: 'hint-fallback', text: 'Not what the numbers usually give: compare what the job needed with what this chip uses.' },
    { textKey: 'leaned-speed', text: 'Your picks leaned toward speed.' },
    { textKey: 'leaned-accuracy', text: 'Your picks leaned toward accuracy.' },
    { textKey: 'leaned-power', text: 'Your picks leaned toward low power.' },
    { textKey: 'leaned-cost', text: 'Your picks leaned toward low cost.' },
    { textKey: 'leaned-balanced', text: 'Your picks leaned toward no single stat.' },
    { textKey: 'halden-reveal', text: 'Reveal: Tide was a Halden H-Series chip.' },
    { textKey: 'lesson', text: 'The fastest chip isn\'t the best chip. The right chip is the one that fits the job.' },
    { textKey: 'halden-about', text: 'Halden Microsystems makes the H-Series: low-power chips that run AI on the device itself, in things like factory cameras and retail sensors. Tide, which you have been playing with, is one of them. It is not the fastest chip. It is built to do a steady job on little battery, at a low price.' },
    { textKey: 'halden-case-1', text: 'Doorbell cameras' },
    { textKey: 'halden-fit-1', text: 'A good fit. A wireless doorbell runs on a small battery, so a chip that sips power keeps it watching for packages and visitors for longer between charges.' },
    { textKey: 'halden-case-2', text: 'Warehouse robots' },
    { textKey: 'halden-fit-2', text: 'Not the fit here. A robot moving among people and falling stock has to react at once, so a faster chip is worth the extra power and cost.' },
    { textKey: 'halden-case-3', text: 'Retail shelf sensors' },
    { textKey: 'halden-fit-3', text: 'A good fit. A store needs hundreds of sensors spotting empty shelves, so a low price per device and reliable accuracy matter most.' }
  ]
};

var root = (typeof window !== 'undefined') ? window : globalThis;
root.ChipQuest = Object.assign(root.ChipQuest || {}, { data: data });
if (typeof module !== 'undefined') { module.exports = data; }
