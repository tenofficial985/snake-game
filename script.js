(() => {
  'use strict';

  // ---------- Setup ----------
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const GRID_SIZE = 20; // 20x20 cells
  let cellPx = canvas.width / GRID_SIZE;

  const scoreEl = document.getElementById('score');
  const bestScoreEl = document.getElementById('best-score');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayMessage = document.getElementById('overlay-message');
  const startBtn = document.getElementById('start-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const restartBtn = document.getElementById('restart-btn');
  const speedSelect = document.getElementById('speed-select');
  const dpad = document.getElementById('dpad');

  const BEST_KEY = 'snake_best_score';

  // ---------- State ----------
  let snake, direction, nextDirection, food, score, best;
  let speedMs = Number(speedSelect.value);
  let loopHandle = null;
  let running = false;
  let paused = false;

  function loadBest() {
    const stored = Number(localStorage.getItem(BEST_KEY) || 0);
    best = Number.isFinite(stored) ? stored : 0;
    bestScoreEl.textContent = best;
  }

  function saveBest() {
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
      bestScoreEl.textContent = best;
    }
  }

  function resetState() {
    const start = Math.floor(GRID_SIZE / 2);
    snake = [
      { x: start - 1, y: start },
      { x: start - 2, y: start },
      { x: start - 3, y: start },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    scoreEl.textContent = '0';
    placeFood();
  }

  function placeFood() {
    let valid = false;
    let pos;
    while (!valid) {
      pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      valid = !snake.some((seg) => seg.x === pos.x && seg.y === pos.y);
    }
    food = pos;
  }

  // ---------- Drawing ----------
  function draw() {
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // grid
    ctx.strokeStyle = '#16213a';
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellPx, 0);
      ctx.lineTo(i * cellPx, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellPx);
      ctx.lineTo(canvas.width, i * cellPx);
      ctx.stroke();
    }

    // food
    const fx = food.x * cellPx + cellPx / 2;
    const fy = food.y * cellPx + cellPx / 2;
    const r = cellPx * 0.36;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(fx - r * 0.3, fy - r * 0.3, r * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // snake
    snake.forEach((seg, idx) => {
      const px = seg.x * cellPx;
      const py = seg.y * cellPx;
      const pad = 2;
      const isHead = idx === 0;
      ctx.fillStyle = isHead ? '#22c55e' : '#16a34a';
      roundRect(ctx, px + pad, py + pad, cellPx - pad * 2, cellPx - pad * 2, 5);
      ctx.fill();

      if (isHead) {
        drawEyes(px, py);
      }
    });
  }

  function drawEyes(px, py) {
    const eyeR = cellPx * 0.08;
    let e1x, e1y, e2x, e2y;
    const c = cellPx;
    if (direction.x === 1) {
      e1x = px + c * 0.65; e1y = py + c * 0.3;
      e2x = px + c * 0.65; e2y = py + c * 0.7;
    } else if (direction.x === -1) {
      e1x = px + c * 0.35; e1y = py + c * 0.3;
      e2x = px + c * 0.35; e2y = py + c * 0.7;
    } else if (direction.y === 1) {
      e1x = px + c * 0.3; e1y = py + c * 0.65;
      e2x = px + c * 0.7; e2y = py + c * 0.65;
    } else {
      e1x = px + c * 0.3; e1y = py + c * 0.35;
      e2x = px + c * 0.7; e2y = py + c * 0.35;
    }
    ctx.fillStyle = '#06210f';
    ctx.beginPath();
    ctx.arc(e1x, e1y, eyeR, 0, Math.PI * 2);
    ctx.arc(e2x, e2y, eyeR, 0, Math.PI * 2);
    ctx.fill();
  }

  function roundRect(c, x, y, w, h, radius) {
    c.beginPath();
    c.moveTo(x + radius, y);
    c.arcTo(x + w, y, x + w, y + h, radius);
    c.arcTo(x + w, y + h, x, y + h, radius);
    c.arcTo(x, y + h, x, y, radius);
    c.arcTo(x, y, x + w, y, radius);
    c.closePath();
  }

  // ---------- Game loop ----------
  function tick() {
    direction = nextDirection;
    const head = snake[0];
    const newHead = { x: head.x + direction.x, y: head.y + direction.y };

    // wall collision
    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
      return gameOver();
    }

    // self collision
    if (snake.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
      return gameOver();
    }

    snake.unshift(newHead);

    if (newHead.x === food.x && newHead.y === food.y) {
      score += 10;
      scoreEl.textContent = String(score);
      placeFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function startLoop() {
    stopLoop();
    loopHandle = setInterval(tick, speedMs);
  }

  function stopLoop() {
    if (loopHandle) {
      clearInterval(loopHandle);
      loopHandle = null;
    }
  }

  function gameOver() {
    stopLoop();
    running = false;
    saveBest();
    overlayTitle.textContent = 'Game Over';
    overlayMessage.textContent = `Your score: ${score}. Press restart to play again.`;
    startBtn.textContent = 'Play Again';
    showOverlay();
  }

  function showOverlay() {
    overlay.classList.remove('hidden');
  }
  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  // ---------- Controls ----------
  function setDirection(dx, dy) {
    // prevent reversing directly into self
    if (snake.length > 1 && dx === -direction.x && dy === -direction.y) return;
    if (dx === -nextDirection.x && dy === -nextDirection.y && (dx !== 0 || dy !== 0)) {
      // also guard against double-tap reverse before tick processes
      if (snake.length > 1) return;
    }
    nextDirection = { x: dx, y: dy };
  }

  document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    const map = {
      arrowup: [0, -1], w: [0, -1],
      arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0],
      arrowright: [1, 0], d: [1, 0],
    };
    if (map[key]) {
      e.preventDefault();
      if (!running) return;
      setDirection(map[key][0], map[key][1]);
    } else if (key === ' ') {
      e.preventDefault();
      togglePause();
    }
  });

  dpad.addEventListener('click', (e) => {
    const btn = e.target.closest('.dpad-btn');
    if (!btn || !running || paused) return;
    const dirMap = {
      up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
    };
    const d = dirMap[btn.dataset.dir];
    setDirection(d[0], d[1]);
  });

  // swipe controls
  let touchStartX = 0, touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    if (!running || paused) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? 1 : -1, 0);
    } else {
      setDirection(0, dy > 0 ? 1 : -1);
    }
  }, { passive: true });

  function togglePause() {
    if (!running) return;
    paused = !paused;
    if (paused) {
      stopLoop();
      overlayTitle.textContent = 'Paused';
      overlayMessage.textContent = 'Press resume to continue playing.';
      startBtn.textContent = 'Resume';
      showOverlay();
    } else {
      hideOverlay();
      startLoop();
    }
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  }

  function startGame() {
    resetState();
    running = true;
    paused = false;
    pauseBtn.textContent = 'Pause';
    hideOverlay();
    draw();
    startLoop();
  }

  startBtn.addEventListener('click', () => {
    if (paused) {
      togglePause();
    } else {
      startGame();
    }
  });

  pauseBtn.addEventListener('click', togglePause);

  restartBtn.addEventListener('click', () => {
    startGame();
  });

  speedSelect.addEventListener('change', () => {
    speedMs = Number(speedSelect.value);
    if (running && !paused) startLoop();
  });

  // ---------- Init ----------
  function init() {
    loadBest();
    resetState();
    draw();
    overlayTitle.textContent = 'Snake';
    overlayMessage.textContent = 'Use arrow keys or swipe to move. Eat the food, avoid the walls and yourself!';
    startBtn.textContent = 'Start Game';
    showOverlay();
  }

  init();
})();
