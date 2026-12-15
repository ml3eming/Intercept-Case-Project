'use strict';
// Chip Quest game data. Every tunable number and fixed sentence lives here and
// nowhere else. All numbers and chips are illustrative.
// Plain data only: no code, no page access, no network, no storage.

var data = {
  // Accuracy is a whole-number percentage (60 means 60%).
  // Colours are #RRGGBB. Cost is whole dollars. Power is battery used per scan.
  chips: [
    { chipId: 'pebble', name: 'Pebble B1', speed: 3, accuracy: 60, power: 3, cost: 1, colour: '#A78BFA' },
    { chipId: 'halden', name: 'Halden H2', speed: 5, accuracy: 80, power: 2, cost: 3, colour: '#4FD1C5' },
    { chipId: 'blazer', name: 'Blazer X', speed: 9, accuracy: 90, power: 7, cost: 8, colour: '#FF6B4A' }
  ],
  jobs: [
    { jobNumber: 1, name: 'Doorbell camera', battery: 30, budgetPerDevice: 10, devices: 1, threatName: 'Package thief', threatSpeed: 4, catchesToWin: 5 },
    { jobNumber: 2, name: 'Warehouse robot', battery: 80, budgetPerDevice: 10, devices: 1, threatName: 'Falling boxes', threatSpeed: 8, catchesToWin: 6 },
    { jobNumber: 3, name: 'Shelf sensors', battery: 40, budgetPerDevice: 4, devices: 500, threatName: 'Empty shelf', threatSpeed: 2, catchesToWin: 10 }
  ],
  // One settings object. winPoints and pointsPerDollarSaved are used from U2 on.
  settings: {
    startingHearts: 3,
    lowBatteryScans: 2,
    winPoints: 500,
    pointsPerDollarSaved: 50
  },
  text: [
    { textKey: 'loss-hearts', text: 'Too many threats got through' },
    { textKey: 'loss-battery', text: 'Battery died' },
    { textKey: 'win-headline', text: 'YOU WON' },
    { textKey: 'loss-headline', text: 'YOU LOST' },
    { textKey: 'page-failure', text: 'Something went wrong. Reload the page.' }
  ]
};

var root = (typeof window !== 'undefined') ? window : globalThis;
root.ChipQuest = Object.assign(root.ChipQuest || {}, { data: data });
if (typeof module !== 'undefined') { module.exports = data; }
