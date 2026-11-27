// Turkey Run — every picture is drawn in code. No image files.
// One job: the turkey, the farmer, the farm, the barn, the kitchen.

var Art = (function () {
  // Small helper: ellipse.
  function ell(c, x, y, rx, ry) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }

  function circle(c, x, y, r) { ell(c, x, y, r, r); }

  // --- The hero: a plump brown turkey, tail fanned, mid-stride. ---
  function drawTurkey(c, x, y, t, opts) {
    opts = opts || {};
    var run = opts.running ? Math.sin(t * 14) * 4 : 0;
    var slide = !!opts.sliding;
    var hide = !!opts.hiding;
    if (hide) return; // tucked inside the haystack
    c.save();
    c.translate(x, y);
    if (slide) { c.translate(0, 14); c.scale(1.25, 0.62); }

    // Tail fan.
    c.fillStyle = '#8b5a2b';
    for (var i = -2; i <= 2; i++) {
      c.save();
      c.rotate(i * 0.32 - 0.5);
      c.beginPath();
      c.ellipse(-26, -6, 7, 22, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#c1440e';
    for (var j = -1; j <= 1; j++) {
      c.save();
      c.rotate(j * 0.32 - 0.5);
      c.beginPath();
      c.ellipse(-26, -6, 4, 17, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    // Body.
    c.fillStyle = '#6b4423';
    ell(c, 0, 0, 26, 20);
    c.fillStyle = '#8b5a2b';
    ell(c, -4, -4, 20, 15);
    // Wing.
    c.fillStyle = '#5d3a1a';
    c.beginPath();
    c.ellipse(-2, 2, 13, 8, -0.4, 0, Math.PI * 2);
    c.fill();
    // Legs (running).
    c.strokeStyle = '#e8a33d';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-6, 16); c.lineTo(-10 + run, 30);
    c.moveTo(6, 16); c.lineTo(10 - run, 30);
    c.stroke();
    // Neck + head.
    c.fillStyle = '#8b5a2b';
    c.beginPath();
    c.ellipse(20, -16, 7, 14, 0.35, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#d9a05b';
    circle(c, 24, -30, 9);
    // Beak.
    c.fillStyle = '#e8a33d';
    c.beginPath();
    c.moveTo(31, -31); c.lineTo(40, -28); c.lineTo(31, -26);
    c.closePath(); c.fill();
    // Wattle.
    c.fillStyle = '#c1272d';
    c.beginPath();
    c.ellipse(29, -22, 3, 6, 0.3, 0, Math.PI * 2);
    c.fill();
    // Eye (wide, worried).
    c.fillStyle = '#fff';
    circle(c, 26, -32, 3.4);
    c.fillStyle = '#111';
    circle(c, 27, -32, 1.8);
    c.restore();
  }

  // --- The villain: a farmer in overalls, pitchfork in hand, mid-chase. ---
  function drawFarmer(c, x, y, t, lunge) {
    c.save();
    c.translate(x, y);
    var run = Math.sin(t * 16) * 5;
    // Legs.
    c.strokeStyle = '#3b4a6b';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-4, -34); c.lineTo(-10 + run, 0);
    c.moveTo(4, -34); c.lineTo(10 - run, 0);
    c.stroke();
    // Overalls.
    c.fillStyle = '#3b4a6b';
    c.fillRect(-13, -62, 26, 30);
    // Shirt.
    c.fillStyle = '#c1272d';
    c.fillRect(-13, -78, 26, 18);
    // Arms reaching forward (or holding the pitchfork).
    c.strokeStyle = '#c1272d';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(10, -72); c.lineTo(26 + (lunge ? 8 : 0), -58);
    c.stroke();
    // Pitchfork.
    c.strokeStyle = '#8a8f98';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(26, -88); c.lineTo(38, -40);
    c.stroke();
    c.beginPath();
    c.moveTo(32, -46); c.lineTo(28, -34);
    c.moveTo(38, -46); c.lineTo(36, -32);
    c.moveTo(44, -46); c.lineTo(44, -32);
    c.stroke();
    // Head + hat.
    c.fillStyle = '#e8b88a';
    circle(c, 0, -86, 11);
    c.fillStyle = '#7d8f3f';
    c.beginPath();
    c.ellipse(0, -94, 16, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillRect(-9, -104, 18, 10);
    // Angry eyes + moustache.
    c.fillStyle = '#111';
    circle(c, -4, -88, 1.6);
    circle(c, 5, -88, 1.6);
    c.strokeStyle = '#5d3a1a';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-6, -79); c.lineTo(6, -79);
    c.stroke();
    c.restore();
  }

  // --- Obstacles. ---
  function drawFence(c, x, y, w, h) {
    c.fillStyle = '#8b5a2b';
    c.fillRect(x, y - h, 6, h);
    c.fillRect(x + w - 6, y - h, 6, h);
    c.fillStyle = '#a06a35';
    c.fillRect(x - 4, y - h + 8, w + 8, 8);
    c.fillRect(x - 4, y - h + 28, w + 8, 8);
  }

  function drawBale(c, x, y, w, h) {
    c.fillStyle = '#d9a441';
    c.beginPath();
    c.arc(x + w / 2, y - h / 2, h / 2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#a67c2e';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x + w / 2, y - h / 2, h / 2 - 6, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.arc(x + w / 2, y - h / 2, h / 4, 0, Math.PI * 2);
    c.stroke();
  }

  function drawHay(c, x, y, w, h) {
    c.fillStyle = '#e8c15a';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w / 2, y - h);
    c.lineTo(x + w, y);
    c.closePath();
    c.fill();
    c.strokeStyle = '#b8933a';
    c.lineWidth = 2;
    for (var i = 0; i < 6; i++) {
      var px = x + 8 + i * (w - 16) / 5;
      c.beginPath();
      c.moveTo(px, y - 6);
      c.lineTo(px + 4, y - h + 14 + (i % 2) * 10);
      c.stroke();
    }
  }

  function drawCrate(c, x, y, w, h) {
    c.fillStyle = '#a06a35';
    c.fillRect(x, y - h, w, h);
    c.strokeStyle = '#6b4423';
    c.lineWidth = 3;
    c.strokeRect(x + 2, y - h + 2, w - 4, h - 4);
    c.beginPath();
    c.moveTo(x, y - h); c.lineTo(x + w, y);
    c.moveTo(x + w, y - h); c.lineTo(x, y);
    c.stroke();
  }

  function drawFork(c, x, y, w, h) {
    // A pitchfork stuck upright: slide under its tines.
    c.strokeStyle = '#8a8f98';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y - h + 18);
    c.stroke();
    c.beginPath();
    c.moveTo(x + 6, y - h + 18); c.lineTo(x + 6, y - h);
    c.moveTo(x + w / 2, y - h + 18); c.lineTo(x + w / 2, y - h);
    c.moveTo(x + w - 6, y - h + 18); c.lineTo(x + w - 6, y - h);
    c.stroke();
    c.fillStyle = '#8b5a2b';
    c.fillRect(x + w / 2 - 4, y - 14, 8, 14);
  }

  function drawOven(c, x, y, w, h) {
    // A glowing kitchen oven, door open, heat shimmering.
    c.fillStyle = '#4a4a55';
    c.fillRect(x, y - h, w, h);
    c.fillStyle = '#2e2e36';
    c.fillRect(x + 8, y - h + 26, w - 16, h - 36);
    c.fillStyle = '#ff7b24';
    c.fillRect(x + 12, y - h + 32, w - 24, h - 48);
    c.fillStyle = '#ffd166';
    c.fillRect(x + 12, y - h + 32, w - 24, 10);
    c.fillStyle = '#c9c9d1';
    c.fillRect(x + w - 18, y - h + 6, 10, 10);
    circle(c, x + w - 13, y - h + 11, 3);
    c.fillStyle = '#c1272d';
    circle(c, x + w - 13, y - h + 11, 1.5);
  }

  function drawKnifeRack(c, x, y, w, h) {
    // A rack of carving knives hanging low: slide under.
    c.fillStyle = '#6b4423';
    c.fillRect(x, y - h, w, 10);
    for (var i = 0; i < 3; i++) {
      var kx = x + 12 + i * 22;
      c.fillStyle = '#d7dbe2';
      c.beginPath();
      c.moveTo(kx, y - h + 10);
      c.lineTo(kx + 8, y - h + 10);
      c.lineTo(kx + 4, y - h + 44);
      c.closePath();
      c.fill();
      c.fillStyle = '#3b2f2f';
      c.fillRect(kx - 1, y - h + 44, 10, 12);
    }
  }

  function drawPot(c, x, y, w, h) {
    c.fillStyle = '#3f4a5a';
    c.beginPath();
    c.ellipse(x + w / 2, y - h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#5a6b80';
    c.beginPath();
    c.ellipse(x + w / 2, y - h + 6, w / 2 - 6, 8, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ff9e3d';
    circle(c, x + w / 2 - 10, y - h + 2, 4);
    circle(c, x + w / 2 + 8, y - h, 3);
  }

  function drawKnifeFalling(c, x, y, angle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle || 0.5);
    c.fillStyle = '#d7dbe2';
    c.beginPath();
    c.moveTo(-5, -26); c.lineTo(5, -26); c.lineTo(0, 12);
    c.closePath(); c.fill();
    c.fillStyle = '#3b2f2f';
    c.fillRect(-4, 12, 8, 14);
    c.restore();
  }

  function drawCorn(c, x, y, golden, t) {
    var bob = Math.sin(t * 4 + x) * 3;
    c.save();
    c.translate(x, y + bob);
    c.fillStyle = golden ? '#ffd700' : '#ffcf3d';
    c.beginPath();
    c.ellipse(0, 0, 9, 16, 0.25, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = golden ? '#b8960a' : '#c9a227';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-5, -10); c.lineTo(-5, 10);
    c.moveTo(0, -13); c.lineTo(0, 13);
    c.moveTo(5, -10); c.lineTo(5, 10);
    c.stroke();
    c.fillStyle = '#7d8f3f';
    c.beginPath();
    c.moveTo(-4, 12); c.lineTo(-12, 20); c.lineTo(-2, 16);
    c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(4, 12); c.lineTo(12, 20); c.lineTo(2, 16);
    c.closePath(); c.fill();
    if (golden) {
      c.strokeStyle = '#fff3a0';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 22, t, t + 1.2);
      c.stroke();
    }
    c.restore();
  }

  // --- Scenery: parallax layers per stage. ---
  function drawBackground(c, stage, offset, W, H, groundY) {
    var g = c.createLinearGradient(0, 0, 0, groundY);
    g.addColorStop(0, stage.sky[0]);
    g.addColorStop(1, stage.sky[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, W, groundY);
    // Sun.
    c.fillStyle = '#fff3c4';
    circle(c, W - 110, 70, 34);
    c.fillStyle = '#ffe08a';
    circle(c, W - 110, 70, 26);
    // Far hills.
    c.fillStyle = 'rgba(125, 143, 63, 0.55)';
    c.beginPath();
    c.moveTo(0, groundY);
    for (var x = 0; x <= W; x += 40) {
      c.lineTo(x, groundY - 46 - Math.sin((x + offset * 0.2) * 0.008) * 22);
    }
    c.lineTo(W, groundY);
    c.closePath();
    c.fill();
    // Fence posts drifting past (near layer).
    c.fillStyle = 'rgba(107, 68, 35, 0.8)';
    for (var i = 0; i < 8; i++) {
      var fx = ((i * 160 - offset * 0.9) % (W + 160) + W + 160) % (W + 160) - 80;
      c.fillRect(fx, groundY - 52, 6, 52);
    }
    // Ground.
    c.fillStyle = stage.ground;
    c.fillRect(0, groundY, W, H - groundY);
    c.fillStyle = stage.grass;
    c.fillRect(0, groundY, W, 10);
    // Scattered leaves.
    c.fillStyle = 'rgba(193, 68, 14, 0.5)';
    for (var j = 0; j < 10; j++) {
      var lx = ((j * 173 - offset * 1.4) % (W + 60) + W + 60) % (W + 60) - 30;
      ell(c, lx, groundY + 24 + (j % 3) * 14, 7, 3);
    }
  }

  function drawForestGate(c, x, groundY) {
    // The forest gate at the end of the run: two pines and a banner.
    c.fillStyle = '#2f5233';
    for (var i = 0; i < 3; i++) {
      var tx = x - 40 + i * 40;
      c.beginPath();
      c.moveTo(tx, groundY - 150);
      c.lineTo(tx - 26, groundY - 70);
      c.lineTo(tx + 26, groundY - 70);
      c.closePath();
      c.fill();
      c.fillRect(tx - 4, groundY - 70, 8, 70);
    }
    c.fillStyle = '#7d8f3f';
    c.fillRect(x - 70, groundY - 170, 140, 26);
    c.fillStyle = '#fff';
    c.font = 'bold 15px sans-serif';
    c.textAlign = 'center';
    c.fillText('THE WOODS', x, groundY - 152);
  }

  return {
    drawTurkey: drawTurkey,
    drawFarmer: drawFarmer,
    drawFence: drawFence,
    drawBale: drawBale,
    drawHay: drawHay,
    drawCrate: drawCrate,
    drawFork: drawFork,
    drawOven: drawOven,
    drawKnifeRack: drawKnifeRack,
    drawPot: drawPot,
    drawKnifeFalling: drawKnifeFalling,
    drawCorn: drawCorn,
    drawBackground: drawBackground,
    drawForestGate: drawForestGate,
  };
})();
