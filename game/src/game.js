// Turkey Run — the game itself: states, the turkey, the HUD, the screens.
// One job: run the loop and draw everything the player sees.

var Game = (function () {
  var STATE = { TITLE: 'title', PLAY: 'play', CAUGHT: 'caught', ESCAPED: 'escaped' };

  function createGame() {
    return {
      state: STATE.TITLE,
      time: 0,
      score: 0,
      lives: CONFIG.livesStart,
      best: 0,
      turkey: {
        y: CONFIG.groundY,
        vy: 0,
        jumps: 0,
        sliding: 0,
        slideT: 0,
        hiding: false,
        hideT: 0,
        dashing: false,
        dashT: 0,
        dashCd: 0,
        invincible: 0,
        onGround: true,
      },
      world: World.createWorld(),
      offset: 0, // background scroll
      paused: false,
      flash: '',
      flashT: 0,
      message: '',
    };
  }

  function resetRun(g, seed) {
    g.score = 0;
    g.lives = CONFIG.livesStart;
    g.turkey = {
      y: CONFIG.groundY, vy: 0, jumps: 0, sliding: 0, slideT: 0,
      hiding: false, hideT: 0, dashing: false, dashT: 0, dashCd: 0,
      invincible: 0, onGround: true,
    };
    g.world = World.createWorld(seed);
    g.offset = 0;
    g.state = STATE.PLAY;
    g.flash = 'RUN!';
    g.flashT = 1.0;
  }

  function hurtTurkey(g, kind) {
    var t = g.turkey;
    if (t.invincible > 0) return;
    if (kind === 'mud') {
      g.world.farmerGap = Math.max(0, g.world.farmerGap - 40);
      return;
    }
    g.lives -= 1;
    t.invincible = CONFIG.invincibleTime;
    g.world.farmerGap = Math.max(0, g.world.farmerGap - CONFIG.gapPerHit);
    g.world.farmerLunge = 0.9;
    g.world.shake = 0.35;
    AudioFX.sfx.hit();
    AudioFX.sfx.squawk();
    if (g.lives <= 0 || g.world.farmerGap <= 0) {
      g.state = STATE.CAUGHT;
      AudioFX.sfx.caught();
      AudioFX.stopMusic();
      if (g.score > g.best) g.best = g.score;
    }
  }

  function updateTurkey(g, dt, input) {
    var t = g.turkey;
    var w = g.world;
    if (t.invincible > 0) t.invincible -= dt;
    if (t.dashCd > 0) t.dashCd -= dt;
    if (t.dashT > 0) { t.dashT -= dt; if (t.dashT <= 0) t.dashing = false; }

    // Hiding in a haystack: hold Down while touching one.
    if (t.hideT > 0) {
      t.hideT -= dt;
      t.hiding = true;
      if (t.hideT <= 0) { t.hiding = false; }
      if (input.jump) { t.hiding = false; t.hideT = 0; }
      return;
    }
    t.hiding = false;

    // Jump (and a double jump mid-air).
    if (input.jump) {
      if (t.onGround) {
        t.vy = CONFIG.jumpVelocity;
        t.onGround = false;
        t.jumps = 1;
        AudioFX.sfx.jump();
      } else if (t.jumps === 1) {
        t.vy = CONFIG.doubleJumpVelocity;
        t.jumps = 2;
        AudioFX.sfx.doubleJump();
      }
      t.sliding = 0;
    }
    // Slide: hold Down to stay low as long as you hold it.
    if (input.down && t.onGround && !t.sliding) {
      t.sliding = 1;
      t.slideT = CONFIG.slideTime;
    }
    if (t.sliding) {
      if (input.holdingDown && t.onGround) {
        t.slideT = Math.max(t.slideT, 0.25); // keep sliding while held
      } else {
        t.slideT -= dt;
        if (t.slideT <= 0) t.sliding = 0;
      }
    }
    // Dash.
    if (input.dash && t.dashCd <= 0 && !t.dashing) {
      t.dashing = true;
      t.dashT = CONFIG.dashTime;
      t.dashCd = CONFIG.dashCooldown;
      w.farmerGap = Math.min(CONFIG.farmerGapMax, w.farmerGap + CONFIG.gapPerDash);
      AudioFX.sfx.dash();
    }
    // Gravity.
    t.vy += CONFIG.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= CONFIG.groundY) {
      if (!t.onGround && t.vy > 300) AudioFX.sfx.land();
      t.y = CONFIG.groundY;
      t.vy = 0;
      t.onGround = true;
      t.jumps = 0;
    }
    // Haystack hide: touching a hay obstacle while holding Down.
    // A little proximity grace: the hide must catch the frame the
    // haystack first touches the turkey, before the collision check.
    if (input.holdingDown && t.onGround) {
      var tb = World.turkeyBox(t);
      for (var i = 0; i < w.obstacles.length; i++) {
        var o = w.obstacles[i];
        if (o.type !== 'hay' || o.hit || o.passed) continue;
        var ob = World.obstacleBox(o);
        if (tb.x + tb.w + 16 > ob.x && tb.x < ob.x + ob.w) {
          t.hiding = true;
          t.hideT = 2.2;
          o.passed = true;
          AudioFX.sfx.hide();
          break;
        }
      }
    }
  }

  function update(g, dt, input) {
    g.time += dt;
    if (input.mute) AudioFX.toggleMute();

    if (g.state === STATE.TITLE) {
      if (input.jump || input.click || input.restart) {
        AudioFX.sfx.unlock();
        AudioFX.sfx.click();
        AudioFX.startMusic();
        resetRun(g);
      }
      return;
    }
    if (g.state === STATE.CAUGHT || g.state === STATE.ESCAPED) {
      if (input.restart || input.jump || input.click) {
        AudioFX.sfx.click();
        AudioFX.startMusic();
        resetRun(g);
      }
      return;
    }
    // PLAY.
    if (input.pause) g.paused = !g.paused;
    if (g.paused) return;

    updateTurkey(g, dt, input);
    World.update(g.world, dt, g.turkey);
    g.offset += g.world.speed * dt;

    var hit = World.collide(g.world, g.turkey);
    if (hit === 'corn') {
      g.score += CONFIG.cornScore;
      g.world.farmerGap = Math.min(CONFIG.farmerGapMax, g.world.farmerGap + CONFIG.gapPerCorn);
      AudioFX.sfx.corn();
    } else if (hit === 'golden') {
      g.score += CONFIG.goldenScore;
      g.world.farmerGap = Math.min(CONFIG.farmerGapMax, g.world.farmerGap + CONFIG.gapPerGoldenCorn);
      AudioFX.sfx.golden();
    } else if (hit === 'hit' || hit === 'mud') {
      hurtTurkey(g, hit);
    }

    // Distance score trickles in.
    g.score += dt * 2;
    if (g.world.stageChanged) {
      g.score += CONFIG.stageBonus;
      AudioFX.sfx.stage();
    }
    if (g.world.stageFlash > 0 && g.world.stageFlashText) {
      g.flash = g.world.stageFlashText;
      g.flashT = g.world.stageFlash;
    }
    if (g.flashT > 0) g.flashT -= dt;

    // The forest gate: escape!
    if (g.world.distance >= CONFIG.totalDistance) {
      g.state = STATE.ESCAPED;
      g.score += CONFIG.escapeBonus;
      if (g.score > g.best) g.best = g.score;
      AudioFX.sfx.escaped();
      AudioFX.stopMusic();
    }
    // The farmer caught up.
    if (g.world.farmerGap <= 0 && g.state === STATE.PLAY) {
      g.lives = 0;
      g.state = STATE.CAUGHT;
      AudioFX.sfx.caught();
      AudioFX.stopMusic();
      if (g.score > g.best) g.best = g.score;
    }
  }

  return {
    STATE: STATE,
    createGame: createGame,
    resetRun: resetRun,
    update: update,
  };
})();
