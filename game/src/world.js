// Turkey Run — the world: obstacles, corn, the farmer, the distance.
// One job: spawn things, move them, and say what the turkey hit.

var World = (function () {
  // Deterministic RNG (mulberry32) so screenshots can be reproduced.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createWorld(seed) {
    return {
      rand: mulberry32(seed || (Date.now() % 2147483647)),
      distance: 0, // metres run
      speed: CONFIG.baseSpeed,
      obstacles: [], // {type, x, passed, hit}
      corns: [], // {x, y, golden, taken}
      knives: [], // falling knives {x, y, vy, state}
      nextSpawnX: 700,
      farmerGap: CONFIG.farmerGapStart,
      farmerLunge: 0,
      stageIndex: 0,
      stageFlash: 0,
      stageFlashText: '',
      stageChanged: false, // set for one update when a stage begins
      shake: 0,
    };
  }

  function stageFor(distance) {
    for (var i = STAGES.length - 1; i >= 0; i--) {
      if (distance >= STAGES[i].from) return i;
    }
    return 0;
  }

  function spawnPattern(w) {
    var stage = STAGES[w.stageIndex];
    var r = w.rand;
    var x = w.nextSpawnX;
    var roll = r();
    var type;
    if (roll < 0.62) {
      type = stage.obstacles[Math.floor(r() * stage.obstacles.length)];
    } else if (roll < 0.8) {
      // A pair: two small obstacles with a gap to land between. A low
      // slide-hazard as the second one gets extra room, so the player
      // lands from the first jump before they must slide.
      type = stage.obstacles[Math.floor(r() * stage.obstacles.length)];
      w.obstacles.push({ type: type, x: x, passed: false, hit: false });
      x += 230 + r() * 80;
      type = stage.obstacles[Math.floor(r() * stage.obstacles.length)];
      if (OBSTACLES[type].kind === 'slide') x += 130;
    } else {
      // A corn line with no obstacle: a breather.
      var n = 3 + Math.floor(r() * 3);
      for (var i = 0; i < n; i++) {
        w.corns.push({
          x: x + i * 46,
          y: CONFIG.groundY - 60 - (i % 2) * 40,
          golden: r() < CONFIG.goldenChance,
          taken: false,
        });
      }
      w.nextSpawnX = x + 320 + r() * 160;
      return;
    }
    w.obstacles.push({ type: type, x: x, passed: false, hit: false });

    // Corn often trails an obstacle: risk a jump, get the reward.
    if (r() < CONFIG.cornChance) {
      var cy = type === 'fork' || type === 'knife-rack'
        ? CONFIG.groundY - 24
        : CONFIG.groundY - 130;
      w.corns.push({ x: x + 30, y: cy, golden: r() < CONFIG.goldenChance, taken: false });
      if (r() < 0.4) {
        w.corns.push({ x: x + 76, y: cy, golden: false, taken: false });
      }
    }
    // A falling knife is telegraphed ahead of the next obstacle.
    if (r() < stage.knifeRate) {
      w.knives.push({ x: x + 260 + r() * 200, y: -40, vy: 0, state: 'falling' });
    }
    var gap = stage.spawnGap[0] + r() * (stage.spawnGap[1] - stage.spawnGap[0]);
    w.nextSpawnX = x + gap;
  }

  function update(w, dt, turkey) {
    var stage = STAGES[w.stageIndex];
    w.stageChanged = false;
    w.speed = (CONFIG.baseSpeed + w.stageIndex * CONFIG.speedPerStage +
      Math.floor(w.distance / 100) * CONFIG.speedPer100m) *
      (turkey.dashing ? CONFIG.dashMultiplier : 1);
    var dx = w.speed * dt;
    w.distance += dx * CONFIG.metersPerPixel;

    // Stage changes: the farmer stops to search, you get a breather.
    var si = stageFor(w.distance);
    if (si !== w.stageIndex) {
      w.stageIndex = si;
      w.stageChanged = true;
      w.stageFlash = 2.4;
      w.stageFlashText = STAGES[si].text;
      w.farmerGap = Math.min(CONFIG.farmerGapMax, w.farmerGap + 90);
      for (var i = 0; i < 4; i++) {
        w.corns.push({ x: 620 + i * 52, y: CONFIG.groundY - 70, golden: i === 2, taken: false });
      }
    }
    if (w.stageFlash > 0) w.stageFlash -= dt;
    if (w.shake > 0) w.shake -= dt;

    // The farmer: closes in when you stumble, falls back when you run clean.
    var target = w.farmerGap;
    if (turkey.hiding) {
      target = Math.min(CONFIG.farmerGapMax, target + CONFIG.gapPerHide * dt);
    } else {
      target = Math.min(CONFIG.farmerGapMax, target + CONFIG.gapRegenPerSec * dt);
    }
    if (w.farmerLunge > 0) {
      w.farmerLunge -= dt;
      target -= 90 * dt; // he lunges after a stumble
    }
    w.farmerGap = Math.max(0, target);

    // Move everything left; spawn ahead.
    var i;
    for (i = 0; i < w.obstacles.length; i++) w.obstacles[i].x -= dx;
    for (i = 0; i < w.corns.length; i++) w.corns[i].x -= dx;
    for (i = 0; i < w.knives.length; i++) {
      var k = w.knives[i];
      k.x -= dx * 0.6;
      if (k.state === 'falling') {
        k.vy += 2600 * dt;
        k.y += k.vy * dt;
        if (k.y >= CONFIG.groundY - 30) { k.y = CONFIG.groundY - 30; k.state = 'stuck'; k.stuckT = 1.6; }
      } else if (k.state === 'stuck') {
        k.stuckT -= dt;
        if (k.stuckT <= 0) k.state = 'gone';
      }
    }
    w.obstacles = w.obstacles.filter(function (o) { return o.x > -160; });
    w.corns = w.corns.filter(function (c) { return c.x > -60 && !c.taken; });
    w.knives = w.knives.filter(function (k) { return k.x > -80 && k.state !== 'gone'; });
    while (w.nextSpawnX < 1100) spawnPattern(w);
    w.nextSpawnX -= dx;
  }

  // Turkey hitbox (smaller than the art, so near-misses feel fair).
  function turkeyBox(turkey) {
    if (turkey.sliding) return { x: CONFIG.turkeyX - 22, y: CONFIG.groundY - 26, w: 52, h: 26 };
    return { x: CONFIG.turkeyX - 20, y: turkey.y - 34, w: 42, h: 56 };
  }

  function obstacleBox(o) {
    var def = OBSTACLES[o.type];
    return { x: o.x, y: CONFIG.groundY - def.h, w: def.w, h: def.h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Returns 'hit' | 'corn' | 'golden' | 'none'. Mutates the world.
  function collide(w, turkey) {
    if (turkey.invincible > 0 || turkey.hiding) return 'none';
    var tb = turkeyBox(turkey);
    var i, o, ob;
    for (i = 0; i < w.obstacles.length; i++) {
      o = w.obstacles[i];
      if (o.hit || o.passed) continue;
      ob = obstacleBox(o);
      var def = OBSTACLES[o.type];
      if (def.kind === 'slow') {
        if (overlaps(tb, ob)) { o.passed = true; return 'mud'; }
        continue;
      }
      if (def.kind === 'slide') {
        // Slide-under hazards only hurt a standing turkey.
        if (!turkey.sliding && overlaps(tb, ob)) { o.hit = true; return 'hit'; }
        continue;
      }
      if (def.kind === 'hide') {
        if (overlaps(tb, ob)) {
          if (turkey.hiding) { o.passed = true; continue; }
          o.hit = true; return 'hit';
        }
        continue;
      }
      if (overlaps(tb, ob)) { o.hit = true; return 'hit'; }
    }
    for (i = 0; i < w.knives.length; i++) {
      var k = w.knives[i];
      if (k.state !== 'stuck' && k.state !== 'falling') continue;
      var kb = { x: k.x - 8, y: k.y - 26, w: 16, h: 40 };
      if (overlaps(tb, kb)) { k.state = 'gone'; return 'hit'; }
    }
    for (i = 0; i < w.corns.length; i++) {
      var c = w.corns[i];
      if (c.taken) continue;
      var cb = { x: c.x - 14, y: c.y - 18, w: 28, h: 36 };
      if (overlaps(tb, cb)) { c.taken = true; return c.golden ? 'golden' : 'corn'; }
    }
    return 'none';
  }

  return {
    createWorld: createWorld,
    stageFor: stageFor,
    update: update,
    collide: collide,
    turkeyBox: turkeyBox,
    obstacleBox: obstacleBox,
  };
})();
