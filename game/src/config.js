// Turkey Run — tuning and stage table.
// One job: every number the game balances on, in one place.

var CONFIG = {
  // Canvas the game draws in (scaled to the window by main.js).
  width: 960,
  height: 540,
  groundY: 470,

  // Turkey physics.
  gravity: 2100,
  jumpVelocity: -900,
  doubleJumpVelocity: -750,
  slideTime: 0.55,
  dashTime: 0.5,
  dashCooldown: 3.0,
  dashMultiplier: 1.6,
  turkeyX: 180,

  // The run.
  baseSpeed: 265,
  speedPerStage: 26,
  speedPer100m: 3,
  totalDistance: 1200, // metres to the forest gate
  metersPerPixel: 0.05,

  // The farmer behind you.
  farmerGapStart: 260,
  farmerGapMax: 420,
  gapRegenPerSec: 7, // clean running slowly opens the gap
  gapPerCorn: 26,
  gapPerGoldenCorn: 60,
  gapPerHit: 70, // stumbling lets him close in
  gapPerHide: 120, // hiding in a haystack shakes him off
  gapPerDash: 18,

  // Lives and hits.
  livesStart: 3,
  invincibleTime: 1.4,

  // Spawning.
  spawnGapMin: 210,
  spawnGapMax: 430,
  cornChance: 0.55,
  goldenChance: 0.08,
  knifeChance: 0.3,

  // Scoring.
  cornScore: 50,
  goldenScore: 150,
  stageBonus: 500,
  escapeBonus: 1000,
  distanceScorePer10m: 1,
};

// The three stages of the escape: farmyard, barn, kitchen.
// Each stage names its palette, its obstacles and what the farmer does.
var STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    to: 400,
    sky: ['#ffd9a0', '#ffb36b'],
    ground: '#8a5a2b',
    grass: '#7d8f3f',
    accent: '#c1440e',
    obstacles: ['fence', 'hay', 'bale', 'mud'],
    knifeRate: 0.22,
    spawnGap: [230, 430],
    text: 'Dawn in the farmyard — run!',
  },
  {
    name: 'BARN',
    from: 400,
    to: 800,
    sky: ['#e8b06a', '#c97e3f'],
    ground: '#6b4423',
    grass: '#5d6b2f',
    accent: '#8b4513',
    obstacles: ['crate', 'hay', 'fork', 'bale', 'mud'],
    knifeRate: 0.3,
    spawnGap: [210, 400],
    text: 'Through the barn — he is right behind you!',
  },
  {
    name: 'KITCHEN',
    from: 800,
    to: 1200,
    sky: ['#d98a4a', '#a34d28'],
    ground: '#4a3226',
    grass: '#3f4a2a',
    accent: '#b33926',
    obstacles: ['oven', 'knife-rack', 'pot', 'crate', 'hay'],
    knifeRate: 0.4,
    spawnGap: [190, 370],
    text: 'The kitchen! Dodge the oven and the carving knife!',
  },
];

// Obstacle shapes: width, height, whether you jump it or slide under it,
// and how much it hurts to hit.
var OBSTACLES = {
  fence:      { w: 46, h: 58,  kind: 'jump',  damage: 1 },
  bale:       { w: 64, h: 66,  kind: 'jump',  damage: 1 },
  hay:        { w: 78, h: 104, kind: 'hide',  damage: 1 },
  mud:        { w: 110, h: 12, kind: 'slow',  damage: 0 },
  crate:      { w: 58, h: 62,  kind: 'jump',  damage: 1 },
  fork:       { w: 40, h: 96,  kind: 'slide', damage: 1 },
  oven:       { w: 92, h: 84,  kind: 'jump',  damage: 1 },
  'knife-rack': { w: 70, h: 92, kind: 'slide', damage: 1 },
  pot:        { w: 66, h: 48,  kind: 'jump',  damage: 1 },
};
