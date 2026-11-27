// Turkey Run — everything the player sees.
// One job: draw the title, the run with its HUD, and the end screens.

var Render = (function () {
  var W = CONFIG.width;
  var H = CONFIG.height;
  var GROUND = CONFIG.groundY;

  function panel(c, x, y, w, h, fill, stroke) {
    c.fillStyle = fill || 'rgba(30, 20, 10, 0.72)';
    c.beginPath();
    c.roundRect(x, y, w, h, 14);
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 3;
      c.stroke();
    }
  }

  function text(c, str, x, y, size, color, align, weight) {
    c.fillStyle = color || '#fff';
    c.font = (weight || 'bold') + ' ' + size + 'px sans-serif';
    c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
  }

  function drawObstacle(c, o, t) {
    var def = OBSTACLES[o.type];
    var x = o.x;
    var y = GROUND;
    switch (o.type) {
      case 'fence': Art.drawFence(c, x, y, def.w, def.h); break;
      case 'bale': Art.drawBale(c, x, y, def.w, def.h); break;
      case 'hay': Art.drawHay(c, x, y, def.w, def.h); break;
      case 'crate': Art.drawCrate(c, x, y, def.w, def.h); break;
      case 'fork': Art.drawFork(c, x, y, def.w, def.h); break;
      case 'oven': Art.drawOven(c, x, y, def.w, def.h); break;
      case 'knife-rack': Art.drawKnifeRack(c, x, y, def.w, def.h); break;
      case 'pot': Art.drawPot(c, x, y, def.w, def.h); break;
    }
    if (o.hit) {
      c.fillStyle = 'rgba(193, 39, 45, 0.35)';
      c.fillRect(x - 4, y - def.h - 6, def.w + 8, def.h + 6);
    }
  }

  function drawHUD(c, g) {
    var w = g.world;
    // Top bar.
    panel(c, 12, 10, W - 24, 54, 'rgba(30, 20, 10, 0.6)');
    text(c, 'SCORE ' + Math.floor(g.score), 30, 37, 22, '#ffd166', 'left');
    text(c, STAGES[w.stageIndex].name, W / 2, 26, 18, '#ffb36b');
    // Distance progress: farm -> forest.
    var prog = Math.min(1, w.distance / CONFIG.totalDistance);
    c.fillStyle = '#3a2a18';
    c.fillRect(W / 2 - 130, 40, 260, 10);
    c.fillStyle = '#7d8f3f';
    c.fillRect(W / 2 - 130, 40, 260 * prog, 10);
    text(c, Math.floor(w.distance) + 'm / ' + CONFIG.totalDistance + 'm', W / 2, 58, 11, '#ffe8c2');
    // Lives as hearts.
    for (var i = 0; i < CONFIG.livesStart; i++) {
      var hx = W - 40 - i * 30;
      c.fillStyle = i < g.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
      c.beginPath();
      c.arc(hx - 5, 32, 8, 0, Math.PI * 2);
      c.arc(hx + 5, 32, 8, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(hx - 12, 35); c.lineTo(hx + 12, 35); c.lineTo(hx, 48);
      c.closePath(); c.fill();
    }
    // Farmer gap bar: how close is he?
    var gapFrac = w.farmerGap / CONFIG.farmerGapMax;
    c.fillStyle = 'rgba(0,0,0,0.45)';
    c.fillRect(12, H - 34, 220, 16);
    c.fillStyle = gapFrac > 0.5 ? '#7d8f3f' : gapFrac > 0.25 ? '#e8a33d' : '#c1272d';
    c.fillRect(12, H - 34, 220 * gapFrac, 16);
    text(c, 'FARMER', 122, H - 26, 11, '#fff');
    if (gapFrac <= 0.25) text(c, 'HE IS RIGHT BEHIND YOU!', 240, H - 26, 13, '#ff6b6b', 'left');
    // Dash cooldown.
    var t = g.turkey;
    text(c, t.dashCd > 0 ? 'DASH ' + t.dashCd.toFixed(1) + 's' : 'DASH READY  [SHIFT]',
      W - 30, H - 26, 12, t.dashCd > 0 ? '#aaa' : '#ffd166', 'right');
    // Center flash (RUN! / stage banners).
    if (g.flashT > 0) {
      c.globalAlpha = Math.min(1, g.flashT);
      text(c, g.flash, W / 2, 150, 30, '#fff');
      c.globalAlpha = 1;
    }
    if (g.paused) {
      panel(c, W / 2 - 130, H / 2 - 40, 260, 80);
      text(c, 'PAUSED', W / 2, H / 2 - 12, 30, '#ffd166');
      text(c, 'P to resume', W / 2, H / 2 + 20, 14, '#fff');
    }
  }

  function drawPlay(c, g) {
    var w = g.world;
    var stage = STAGES[w.stageIndex];
    var shakeX = w.shake > 0 ? (Math.random() - 0.5) * 8 : 0;
    var shakeY = w.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    c.save();
    c.translate(shakeX, shakeY);
    Art.drawBackground(c, stage, g.offset, W, H, GROUND);

    // Forest gate near the finish.
    var gateX = CONFIG.turkeyX + (CONFIG.totalDistance - w.distance) / CONFIG.metersPerPixel;
    if (gateX < W + 200) Art.drawForestGate(c, gateX, GROUND);

    // Corn.
    for (var i = 0; i < w.corns.length; i++) {
      var cn = w.corns[i];
      if (!cn.taken) Art.drawCorn(c, cn.x, cn.y, cn.golden, g.time);
    }
    // Falling knives: shadow telegraph, then the blade.
    for (var j = 0; j < w.knives.length; j++) {
      var k = w.knives[j];
      if (k.state === 'falling') {
        c.fillStyle = 'rgba(0,0,0,0.3)';
        c.beginPath();
        c.ellipse(k.x, GROUND + 4, 18, 5, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#c1272d';
        c.font = 'bold 20px sans-serif';
        c.textAlign = 'center';
        c.fillText('!', k.x, k.y - 34);
      }
      if (k.state === 'falling' || k.state === 'stuck') {
        Art.drawKnifeFalling(c, k.x, k.y, 0.45);
      }
    }
    // Obstacles.
    for (var m = 0; m < w.obstacles.length; m++) drawObstacle(c, w.obstacles[m], g.time);

    // The farmer, chasing from the left.
    var farmerX = CONFIG.turkeyX - 60 - w.farmerGap;
    Art.drawFarmer(c, farmerX, GROUND, g.time, w.farmerLunge > 0);

    // The turkey (blink while invincible).
    var t = g.turkey;
    if (!(t.invincible > 0 && Math.floor(g.time * 12) % 2 === 0)) {
      Art.drawTurkey(c, CONFIG.turkeyX, t.y - 30, g.time, {
        running: t.onGround && !t.sliding,
        sliding: !!t.sliding,
        hiding: t.hiding,
      });
    }
    c.restore();
    drawHUD(c, g);
  }

  function drawTitle(c, g) {
    var stage = STAGES[0];
    Art.drawBackground(c, stage, g.time * 30, W, H, GROUND);
    Art.drawTurkey(c, W / 2 - 130, GROUND - 30, g.time, { running: false });
    Art.drawFarmer(c, W / 2 + 190, GROUND, g.time, false);
    text(c, 'TURKEY RUN', W / 2, 92, 64, '#fff');
    text(c, 'Escape the farm — do not become Thanksgiving dinner!', W / 2, 140, 20, '#ffe8c2');
    panel(c, W / 2 - 250, 180, 500, 150, 'rgba(30, 20, 10, 0.72)', '#c1440e');
    text(c, 'SPACE / CLICK — jump (twice for a double jump)', W / 2, 205, 16, '#fff');
    text(c, 'DOWN — slide under, or hide in a haystack', W / 2, 233, 16, '#fff');
    text(c, 'SHIFT — dash away from the farmer', W / 2, 261, 16, '#fff');
    text(c, 'Dodge fences, ovens and falling carving knives.', W / 2, 289, 16, '#ffd166');
    text(c, 'Grab corn. Reach the woods at 1200m to escape!', W / 2, 312, 16, '#ffd166');
    var blink = Math.floor(g.time * 2) % 2 === 0;
    if (blink) text(c, 'PRESS SPACE OR CLICK TO START', W / 2, 380, 24, '#ffd166');
    text(c, 'P pause   ·   M mute', W / 2, 420, 14, '#ffe8c2');
    if (g.best > 0) text(c, 'Best score: ' + Math.floor(g.best), W / 2, 448, 14, '#fff');
  }

  function drawEnd(c, g, escaped) {
    var stage = STAGES[escaped ? 2 : g.world.stageIndex];
    Art.drawBackground(c, stage, 0, W, H, GROUND);
    if (escaped) {
      Art.drawForestGate(c, W / 2, GROUND);
      Art.drawTurkey(c, W / 2, GROUND - 30, g.time, { running: false });
      text(c, 'ESCAPED!', W / 2, 92, 60, '#7d8f3f');
      text(c, 'You made it to the woods. No Thanksgiving dinner today!', W / 2, 140, 20, '#fff');
    } else {
      Art.drawFarmer(c, W / 2 + 60, GROUND, g.time, true);
      Art.drawTurkey(c, W / 2 - 60, GROUND - 30, g.time, { running: false });
      text(c, 'CAUGHT!', W / 2, 92, 60, '#c1272d');
      text(c, 'The farmer got you... you are Thanksgiving dinner.', W / 2, 140, 20, '#fff');
    }
    panel(c, W / 2 - 200, 180, 400, 130, 'rgba(30, 20, 10, 0.72)', '#c1440e');
    text(c, 'SCORE  ' + Math.floor(g.score), W / 2, 210, 24, '#ffd166');
    text(c, 'Distance  ' + Math.floor(g.world.distance) + 'm  ·  Best  ' + Math.floor(g.best),
      W / 2, 246, 16, '#fff');
    text(c, escaped ? 'The flock will sing of this run.' : 'The oven was preheated. So close!',
      W / 2, 276, 15, '#ffe8c2');
    var blink = Math.floor(g.time * 2) % 2 === 0;
    if (blink) text(c, 'PRESS R OR CLICK TO RUN AGAIN', W / 2, 360, 22, '#ffd166');
  }

  function draw(c, g) {
    c.clearRect(0, 0, W, H);
    if (g.state === Game.STATE.TITLE) drawTitle(c, g);
    else if (g.state === Game.STATE.CAUGHT) drawEnd(c, g, false);
    else if (g.state === Game.STATE.ESCAPED) drawEnd(c, g, true);
    else drawPlay(c, g);
  }

  return { draw: draw };
})();
