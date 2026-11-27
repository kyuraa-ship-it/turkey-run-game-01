// Turkey Run — bootstrap: canvas, loop, screenshots, self-test.
// One job: start the game and keep it running at 60 frames a second.

(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var statusEl = document.getElementById('status');
  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot'); // title | play1 | play2 | caught | escaped | selftest
  var game = Game.createGame();
  var last = performance.now();
  var frames = 0;
  var shotDone = false;

  // Fixed internal resolution; the canvas stretches to the window.
  function fit() {
    canvas.width = CONFIG.width;
    canvas.height = CONFIG.height;
  }
  fit();
  window.addEventListener('resize', fit);
  Input.attach(canvas);

  // Show errors in the page title so headless runs can see them.
  window.addEventListener('error', function (e) {
    document.title = 'ERR: ' + e.message;
    if (statusEl) statusEl.textContent = 'ERR: ' + e.message;
  });

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  // Screenshot mode: seed the world, run a fixed number of frames, stop.
  function setupShot() {
    var seed = 1337;
    if (shot === 'title') {
      game.state = Game.STATE.TITLE;
      game.time = 1.2;
      return 0;
    }
    if (shot === 'caught' || shot === 'escaped') {
      Game.resetRun(game, seed);
      game.score = 1840;
      game.best = 1840;
      game.world.distance = shot === 'escaped' ? CONFIG.totalDistance : 640;
      game.world.stageIndex = shot === 'escaped' ? 2 : 1;
      game.state = shot === 'escaped' ? Game.STATE.ESCAPED : Game.STATE.CAUGHT;
      game.time = 1.0;
      return 0;
    }
    // play1 (farmyard) / play2 (kitchen): simulate real play.
    Game.resetRun(game, seed);
    game.state = Game.STATE.PLAY;
    game.world.farmerGap = 30; // farmer close behind, clearly visible chasing
    if (shot === 'play2') {
      game.world.distance = 820; // jump straight to the kitchen
      game.world.stageIndex = 2;
      game.world.nextSpawnX = 700;
    }
    return shot === 'play2' ? 150 : 110; // frames to simulate
  }

  // A bot that plays by looking ahead: jump before jump-hazards, slide
  // under low hazards, and keep running. Tests whether the game is fair
  // when its inputs are right.
  function smartBotInput(g) {
    var t = g.turkey;
    var w = g.world;
    var input = { jump: false, down: false, holdingDown: false, dash: false,
      restart: false, mute: false, pause: false, click: false, mouseX: 0, mouseY: 0 };
    var ahead = null;
    var best = 1e9;
    var slideAhead = null;
    var slideBest = 1e9;
    for (var i = 0; i < w.obstacles.length; i++) {
      var o = w.obstacles[i];
      if (o.hit || o.passed) continue;
      var d = o.x - CONFIG.turkeyX;
      if (d > -20 && d < best) { best = d; ahead = o; }
      if (d > -20 && OBSTACLES[o.type].kind === 'slide' && d < slideBest) {
        slideBest = d; slideAhead = o;
      }
    }
    // A low hazard coming up beats a jump hazard: slide for it first.
    if (slideAhead && slideBest < 120 && t.onGround) {
      input.down = true; input.holdingDown = true;
      return input;
    }
    if (ahead) {
      var def = OBSTACLES[ahead.type];
      if (def.kind === 'slide' && best < 110 && t.onGround) {
        input.down = true; input.holdingDown = true;
      } else if (def.kind === 'jump' && best < 110 && t.onGround) {
        input.jump = true;
      } else if (def.kind === 'hide' && best < 60 && t.onGround) {
        input.down = true; input.holdingDown = true;
      }
    }
    // A stuck knife on the ground is jumped like a fence.
    for (var j = 0; j < w.knives.length; j++) {
      var k = w.knives[j];
      if (k.state !== 'stuck') continue;
      var kd = k.x - CONFIG.turkeyX;
      if (kd > -10 && kd < 120 && t.onGround) input.jump = true;
    }
    return input;
  }

  function runSelftest() {
    Game.resetRun(game, 42);
    game.state = Game.STATE.PLAY;
    var result = { frames: 0, score: 0, lives: 3, distance: 0, state: '', corn: 0, hits: 0 };
    var hitLog = [];
    var trace = [];
    var dt = 1 / 60;
    for (var f = 0; f < 60 * 45; f++) { // 45 seconds of play
      var livesBefore = game.lives;
      var scoreBefore = game.score;
      // Nearest obstacle ahead, for the hit log.
      var near = null; var nearD = 1e9;
      for (var n = 0; n < game.world.obstacles.length; n++) {
        var oo = game.world.obstacles[n];
        var dd = oo.x - CONFIG.turkeyX;
        if (dd > -40 && dd < nearD) { nearD = dd; near = oo.type; }
      }
      var nearKnife = null;
      for (var nk = 0; nk < game.world.knives.length; nk++) {
        var kk = game.world.knives[nk];
        var kd = kk.x - CONFIG.turkeyX;
        if (kd > -20 && kd < 140) nearKnife = kk.state + '@' + Math.round(kk.y);
      }
      var inp = smartBotInput(game);
      if (inp.jump) trace.push({ f: f, jump: 1, near: near, nearD: Math.round(nearD),
        y: Math.round(game.turkey.y), ground: game.turkey.onGround, jumps: game.turkey.jumps });
      Game.update(game, dt, inp);
      if (game.lives < livesBefore) {
        result.hits++;
        hitLog.push({ f: f, dist: Math.floor(game.world.distance), near: near,
          nearD: Math.round(nearD), knife: nearKnife, y: Math.round(game.turkey.y),
          ground: game.turkey.onGround, slide: game.turkey.sliding, hide: game.turkey.hiding,
          gap: Math.round(game.world.farmerGap) });
      }
      if (game.score - scoreBefore > 40) result.corn++; // a corn pickup is +50 in one frame
      result.frames = f + 1;
      result.score = Math.floor(game.score);
      result.lives = game.lives;
      result.distance = Math.floor(game.world.distance);
      result.state = game.state;
      if (game.state !== Game.STATE.PLAY) break;
    }
    var ok = result.frames > 60 * 20 && result.distance > 200;
    document.title = 'SELFTEST ' + (ok ? 'PASS' : 'FAIL') + ' ' + JSON.stringify(result);
    if (statusEl) statusEl.textContent = document.title + ' HITS ' + JSON.stringify(hitLog) +
      ' JUMPS ' + JSON.stringify(trace.slice(0, 40));
    Render.draw(ctx, game);
  }

  var shotFrames = 0;
  var shotTotal = 0;
  if (shot === 'selftest') {
    runSelftest();
    return;
  }
  if (shot) {
    shotTotal = setupShot();
    // In shot mode the world is already set; render one frame after the sim.
    // The sim plays with the look-ahead bot, so the frame shows real play.
    var simFrames = shotTotal;
    var dt = 1 / 60;
    for (var i = 0; i < simFrames; i++) {
      Game.update(game, dt, smartBotInput(game));
      game.time += dt;
      if (game.state !== Game.STATE.PLAY) break;
    }
    Render.draw(ctx, game);
    document.title = 'SHOT ' + shot + ' state=' + game.state +
      ' score=' + Math.floor(game.score) + ' dist=' + Math.floor(game.world.distance);
    if (statusEl) statusEl.textContent = document.title;
    shotDone = true;
  }

  if (shotDone) return;

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var input = Input.poll();
    Game.update(game, dt, input);
    Render.draw(ctx, game);
    frames++;
    if (frames % 30 === 0) {
      setStatus('Turkey Run — ' + game.state + ' — score ' + Math.floor(game.score) +
        ' — ' + Math.floor(game.world.distance) + 'm — lives ' + game.lives);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
