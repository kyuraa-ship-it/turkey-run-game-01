// Turkey Run — keyboard and mouse, with edge detection.
// One job: tell the game what the player just pressed.

var Input = (function () {
  var keys = {};
  var pressed = {}; // keys pressed since last poll
  var mouse = { x: 0, y: 0, clicked: false, down: false };
  var attached = false;

  var JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
  var DOWN_KEYS = ['ArrowDown', 'KeyS'];
  var DASH_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyX'];
  var RESTART_KEYS = ['KeyR', 'Enter'];

  function isJump(code) { return JUMP_KEYS.indexOf(code) >= 0; }
  function isDown(code) { return DOWN_KEYS.indexOf(code) >= 0; }
  function isDash(code) { return DASH_KEYS.indexOf(code) >= 0; }
  function isRestart(code) { return RESTART_KEYS.indexOf(code) >= 0; }

  function attach(canvas) {
    if (attached) return;
    attached = true;
    window.addEventListener('keydown', function (e) {
      if (isJump(e.code) || isDown(e.code) || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
      }
      if (!keys[e.code]) pressed[e.code] = true;
      keys[e.code] = true;
      if (e.code === 'KeyM') pressed.M = true;
      if (e.code === 'KeyP') pressed.P = true;
    });
    window.addEventListener('keyup', function (e) { keys[e.code] = false; });
    window.addEventListener('blur', function () { keys = {}; });
    canvas.addEventListener('pointerdown', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
      mouse.down = true;
      mouse.clicked = true;
    });
    window.addEventListener('pointerup', function () { mouse.down = false; });
    canvas.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
  }

  // Poll and clear one-shot presses. Returns a snapshot for this frame.
  function poll() {
    var snap = {
      jump: false,
      down: false,
      dash: false,
      restart: false,
      mute: false,
      pause: false,
      click: false,
      mouseX: mouse.x,
      mouseY: mouse.y,
      holdingDown: false,
    };
    for (var code in pressed) {
      if (!pressed[code]) continue;
      if (isJump(code)) snap.jump = true;
      if (isDown(code)) snap.down = true;
      if (isDash(code)) snap.dash = true;
      if (isRestart(code)) snap.restart = true;
      if (code === 'KeyM') snap.mute = true;
      if (code === 'KeyP') snap.pause = true;
    }
    pressed = {};
    snap.holdingDown = DOWN_KEYS.some(function (k) { return keys[k]; });
    if (mouse.clicked) { snap.click = true; mouse.clicked = false; }
    return snap;
  }

  return { attach: attach, poll: poll };
})();
