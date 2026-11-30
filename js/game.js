
/* =========================================
   FREEDOX - THE SPIDER ESCAPE
   UPDATED MAIN GAME ENGINE
   DARK BLACK SPIDER EDITION
========================================= */

const Game = {
  canvas: null,
  ctx: null,

  cellSize: 30,

  player: { row: 0, col: 0 },
  exit: { row: 0, col: 0 },

  keys: [],
  traps: [],

  collectedKeys: 0,
  totalKeys: 3,

  score: 0,
  lives: 3,
  moves: 0,
  elapsedTime: 0,

  difficulty: "medium",

  started: false,
  paused: false,
  gameOver: false,
  won: false,

  timerInterval: null,
  animationFrame: null,

  lastMoveTime: 0,
  moveDelay: 110,

  history: [],
  endAnimationFrames: 0,

  get isPlaying() {
    return this.started && !this.gameOver && !this.won;
  },

  get isPaused() {
    return this.paused;
  },

  init() {
    const startButton = document.getElementById("startBtn");

    if (startButton) {
      startButton.addEventListener("click", () => {
        if (typeof AudioManager !== "undefined") {
          AudioManager.init();
        }

        this.startGame();
      });
    }

    if (typeof Controls !== "undefined") {
      Controls.init(this);
    }

    window.addEventListener("resize", () => {
      if (this.canvas && this.started) {
        this.resizeCanvas();
        this.draw();
      }
    });

    console.log("FREEDOX Game Engine Initialized");
  },

  startGame() {
    this.stopTimer();

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    this.started = true;
    this.paused = false;
    this.gameOver = false;
    this.won = false;

    this.score = 0;
    this.lives = 3;
    this.moves = 0;
    this.elapsedTime = 0;
    this.collectedKeys = 0;
    this.history = [];
    this.endAnimationFrames = 0;
    this.lastMoveTime = 0;

    this.difficulty =
      typeof StorageManager !== "undefined"
        ? StorageManager.getData().selectedDifficulty || "medium"
        : "medium";

    if (typeof Maze === "undefined") {
      console.error("Maze engine is missing!");
      this.started = false;
      return;
    }

    Maze.setDifficulty(this.difficulty);
    Maze.generate();

    const welcome = document.getElementById("welcomeScreen");
    const gameScreen = document.getElementById("gameScreen");

    if (welcome) welcome.style.display = "none";
    if (gameScreen) gameScreen.hidden = false;

    this.createCanvas();
    this.setupLevel();

    if (typeof Effects !== "undefined") {
      Effects.init(this.canvas);
    }

    this.updateHUD();
    this.startTimer();
    this.draw();
    this.gameLoop();
  },

  createCanvas() {
    const gameScreen = document.getElementById("gameScreen");

    if (!gameScreen) {
      console.error("Game screen element is missing!");
      this.started = false;
      return;
    }

    gameScreen.innerHTML = `
      <div class="game-stats">
        <div class="stat-item">
          <h3>SCORE</h3>
          <p id="scoreValue">0</p>
        </div>

        <div class="stat-item">
          <h3>LIVES</h3>
          <p id="livesValue">❤️❤️❤️</p>
        </div>

        <div class="stat-item">
          <h3>KEYS</h3>
          <p id="keysValue">0 / 3</p>
        </div>

        <div class="stat-item">
          <h3>TIME</h3>
          <p id="timeValue">00:00</p>
        </div>
      </div>

      <div class="game-board">
        <canvas id="gameCanvas"></canvas>
      </div>

      <div class="game-controls">
        <button id="pauseBtn">⏸ Pause</button>
        <button id="backBtn">↶ Back</button>
        <button id="restartBtn">↻ Restart</button>
        <button id="homeBtn">⌂ Home</button>
      </div>

      <div class="mobile-controls">
        <button data-direction="up">▲</button>

        <div>
          <button data-direction="left">◀</button>
          <button data-direction="down">▼</button>
          <button data-direction="right">▶</button>
        </div>
      </div>

      <div id="gameMessage" class="game-message">
        Collect all keys and find the exit!
      </div>
    `;

    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    this.canvas.style.background = "#080f22";

    document.getElementById("pauseBtn")
      .addEventListener("click", () => this.togglePause());

    document.getElementById("backBtn")
      .addEventListener("click", () => this.backtrack());

    document.getElementById("restartBtn")
      .addEventListener("click", () => this.restart());

    document.getElementById("homeBtn")
      .addEventListener("click", () => this.goHome());

    if (typeof Controls !== "undefined") {
      Controls.bindGameButtons(this);
    }
  },

  setupLevel() {
    this.player = { row: 0, col: 0 };

    this.exit = {
      row: Maze.rows - 1,
      col: Maze.cols - 1
    };

    this.keys = [];
    this.traps = [];

    this.generateObjects();
    this.resizeCanvas();
  },

  generateObjects() {
    const availableCells = [];

    for (let row = 0; row < Maze.rows; row++) {
      for (let col = 0; col < Maze.cols; col++) {
        if (
          (row === 0 && col === 0) ||
          (row === this.exit.row && col === this.exit.col)
        ) {
          continue;
        }

        availableCells.push({ row, col });
      }
    }

    const shuffle = array => {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }

      return array;
    };

    shuffle(availableCells);

    this.keys = availableCells.splice(0, this.totalKeys);

    const trapCount = this.difficulty === "hard" ? 12 : 7;

    this.traps = availableCells
      .splice(0, trapCount)
      .map(cell => ({
        ...cell,
        active: true
      }));
  },

  resizeCanvas() {
    if (!this.canvas || !Maze.cols || !Maze.rows) return;

    const container = this.canvas.parentElement;

    const availableWidth = container
      ? container.clientWidth - 16
      : window.innerWidth - 70;

    const maxWidth = Math.max(
      1,
      Math.min(900, availableWidth)
    );

    this.cellSize = Math.max(
      18,
      Math.floor(maxWidth / Maze.cols)
    );

    this.canvas.width = Maze.cols * this.cellSize;
    this.canvas.height = Maze.rows * this.cellSize;
  },

  movePlayer(direction) {
    if (
      !this.started ||
      this.paused ||
      this.gameOver ||
      this.won
    ) {
      return;
    }

    const now = performance.now();

    if (now - this.lastMoveTime < this.moveDelay) return;

    this.lastMoveTime = now;

    const directions = {
      up: { row: -1, col: 0, wall: "top" },
      down: { row: 1, col: 0, wall: "bottom" },
      left: { row: 0, col: -1, wall: "left" },
      right: { row: 0, col: 1, wall: "right" }
    };

    const move = directions[direction];

    if (!move) return;

    const current = Maze.grid[this.player.row]?.[this.player.col];

    if (!current || current.walls[move.wall]) return;

    const nextRow = this.player.row + move.row;
    const nextCol = this.player.col + move.col;

    if (!Maze.isValidCell(nextRow, nextCol)) return;

    this.history.push({ ...this.player });

    this.player.row = nextRow;
    this.player.col = nextCol;

    this.moves++;
    this.score += 10;

    if (typeof AudioManager !== "undefined") {
      AudioManager.move();
    }

    this.collectKeys();
    this.checkTrap();

    if (this.started) {
      this.checkWin();
    }

    if (typeof Effects !== "undefined") {
      const pos = this.getPlayerPixelPosition();
      Effects.spiderTrail(pos.x, pos.y);
    }

    this.updateHUD();
    this.draw();
  },

  collectKeys() {
    const index = this.keys.findIndex(key =>
      key.row === this.player.row &&
      key.col === this.player.col
    );

    if (index === -1) return;

    this.keys.splice(index, 1);
    this.collectedKeys++;

    this.score += 100;

    const pos = this.getCellCenter(
      this.player.row,
      this.player.col
    );

    if (typeof Effects !== "undefined") {
      Effects.keyCollect(pos.x, pos.y);
    }

    if (typeof AudioManager !== "undefined") {
      AudioManager.collect();
    }

    this.showMessage("🔑 KEY COLLECTED!");
  },

  checkTrap() {
    const trap = this.traps.find(item =>
      item.active &&
      item.row === this.player.row &&
      item.col === this.player.col
    );

    if (!trap) return;

    trap.active = false;
    this.lives--;

    this.score = Math.max(0, this.score - 50);

    const pos = this.getCellCenter(
      this.player.row,
      this.player.col
    );

    if (typeof Effects !== "undefined") {
      Effects.trapExplosion(pos.x, pos.y);
    }

    if (typeof AudioManager !== "undefined") {
      AudioManager.trap();
    }

    this.showMessage("⚠️ TRAP! LIFE LOST!");

    if (this.lives <= 0) {
      this.endGame(false);
    }

    this.updateHUD();
  },

  checkWin() {
    const atExit =
      this.player.row === this.exit.row &&
      this.player.col === this.exit.col;

    if (!atExit) return;

    if (this.collectedKeys < this.totalKeys) {
      this.showMessage(
        "🔒 Collect all 3 keys to unlock the exit!"
      );

      return;
    }

    this.endGame(true);
  },

  backtrack() {
    if (
      !this.started ||
      this.paused ||
      this.gameOver ||
      this.won
    ) {
      return;
    }

    if (this.history.length === 0) return;

    this.player = this.history.pop();

    this.moves++;
    this.score = Math.max(0, this.score - 10);

    this.updateHUD();
    this.draw();
  },

  togglePause() {
    if (!this.started || this.gameOver || this.won) return;

    this.paused = !this.paused;

    if (this.paused) {
      this.stopTimer();
      this.showMessage("⏸ GAME PAUSED");
    } else {
      this.startTimer();
      this.showMessage("▶ GAME RESUMED");
    }

    this.updateHUD();
    this.draw();
  },

  restart() {
    if (typeof Effects !== "undefined") {
      Effects.clear();
    }

    this.startGame();
  },

  goHome() {
    this.stopTimer();

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    this.started = false;
    this.paused = false;
    this.gameOver = false;
    this.won = false;

    if (typeof Effects !== "undefined") {
      Effects.destroy();
    }

    const welcome = document.getElementById("welcomeScreen");
    const gameScreen = document.getElementById("gameScreen");

    if (gameScreen) gameScreen.hidden = true;
    if (welcome) welcome.style.display = "flex";
  },

  endGame(won) {
    if (this.gameOver || this.won) return;

    this.stopTimer();

    this.gameOver = !won;
    this.won = won;
    this.started = false;
    this.paused = false;

    if (won) {
      this.score += 500;

      if (typeof Effects !== "undefined") {
        const pos = this.getPlayerPixelPosition();
        Effects.victory(pos.x, pos.y);
      }

      if (typeof AudioManager !== "undefined") {
        AudioManager.victory();
      }

      if (typeof StorageManager !== "undefined") {
        StorageManager.addVictory();
        StorageManager.saveHighScore(this.score);
      }

      this.showMessage("🏆 VICTORY! YOU ESCAPED!");

    } else {
      if (typeof AudioManager !== "undefined") {
        AudioManager.gameOver();
      }

      if (typeof StorageManager !== "undefined") {
        StorageManager.addGamePlayed();
      }

      this.showMessage("💀 GAME OVER! TRY AGAIN!");
    }

    this.updateHUD();

    const controlsElement = document.querySelector(".game-controls");

    if (
      controlsElement &&
      !document.getElementById("playAgainBtn")
    ) {
      controlsElement.insertAdjacentHTML(
        "beforeend",
        '<button id="playAgainBtn">▶ Play Again</button>'
      );

      document.getElementById("playAgainBtn")
        .addEventListener("click", () => this.restart());
    }

    this.draw();

    this.endAnimationFrames = 90;
    this.gameLoop();
  },

  startTimer() {
    this.stopTimer();

    this.timerInterval = setInterval(() => {
      if (!this.started || this.paused) return;

      this.elapsedTime++;
      this.updateHUD();
    }, 1000);
  },

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remaining).padStart(2, "0")
    );
  },

  updateHUD() {
    const score = document.getElementById("scoreValue");
    const lives = document.getElementById("livesValue");
    const keys = document.getElementById("keysValue");
    const time = document.getElementById("timeValue");
    const pauseButton = document.getElementById("pauseBtn");

    if (score) score.textContent = this.score;

    if (lives) {
      lives.textContent =
        "❤️".repeat(Math.max(0, this.lives)) +
        "🖤".repeat(Math.max(0, 3 - this.lives));
    }

    if (keys) {
      keys.textContent =
        `${this.collectedKeys} / ${this.totalKeys}`;
    }

    if (time) {
      time.textContent = this.formatTime(this.elapsedTime);
    }

    if (pauseButton) {
      pauseButton.textContent = this.paused
        ? "▶ Resume"
        : "⏸ Pause";
    }
  },

  showMessage(message) {
    const element = document.getElementById("gameMessage");

    if (element) {
      element.textContent = message;
    }
  },

  getCellCenter(row, col) {
    return {
      x: col * this.cellSize + this.cellSize / 2,
      y: row * this.cellSize + this.cellSize / 2
    };
  },

  getPlayerPixelPosition() {
    return this.getCellCenter(
      this.player.row,
      this.player.col
    );
  },

  draw() {
    if (!this.ctx || !this.canvas) return;

    const ctx = this.ctx;

    ctx.clearRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    ctx.fillStyle = "#080f22";

    ctx.fillRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    this.drawGrid();
    this.drawObjects();
    this.drawExit();
    this.drawPlayer();

    if (this.paused) {
      this.drawOverlay("PAUSED");
    }

    if (this.gameOver) {
      this.drawOverlay("GAME OVER");
    }

    if (this.won) {
      this.drawOverlay("VICTORY!");
    }
  },

  drawGrid() {
    const ctx = this.ctx;
    const size = this.cellSize;

    for (let row = 0; row < Maze.rows; row++) {
      for (let col = 0; col < Maze.cols; col++) {
        const cell = Maze.grid[row][col];

        const x = col * size;
        const y = row * size;

        ctx.fillStyle = "rgba(20, 40, 75, 0.25)";
        ctx.fillRect(x, y, size, size);

        ctx.strokeStyle = "#00d9ff";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#00d9ff";
        ctx.shadowBlur = 7;

        ctx.beginPath();

        if (cell.walls.top) {
          ctx.moveTo(x, y);
          ctx.lineTo(x + size, y);
        }

        if (cell.walls.right) {
          ctx.moveTo(x + size, y);
          ctx.lineTo(x + size, y + size);
        }

        if (cell.walls.bottom) {
          ctx.moveTo(x + size, y + size);
          ctx.lineTo(x, y + size);
        }

        if (cell.walls.left) {
          ctx.moveTo(x, y + size);
          ctx.lineTo(x, y);
        }

        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
  },

  drawObjects() {
    const ctx = this.ctx;
    const size = this.cellSize;

    this.keys.forEach(key => {
      const pos = this.getCellCenter(key.row, key.col);

      ctx.save();

      ctx.font = `${size * 0.65}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.shadowColor = "#ffc857";
      ctx.shadowBlur = 15;

      ctx.fillText("🔑", pos.x, pos.y);

      ctx.restore();
    });

    this.traps.forEach(trap => {
      if (!trap.active) return;

      const pos = this.getCellCenter(trap.row, trap.col);

      ctx.save();

      ctx.font = `${size * 0.65}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.shadowColor = "#ff3c5c";
      ctx.shadowBlur = 12;

      ctx.fillText("🔥", pos.x, pos.y);

      ctx.restore();
    });
  },

  drawExit() {
    const pos = this.getCellCenter(
      this.exit.row,
      this.exit.col
    );

    const ctx = this.ctx;

    ctx.save();

    ctx.font = `${this.cellSize * 0.7}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = "#00ff9d";
    ctx.shadowBlur = 18;

    ctx.fillText(
      this.collectedKeys === this.totalKeys ? "🚪" : "🔒",
      pos.x,
      pos.y
    );

    ctx.restore();
  },

  // =========================================
  // DARK BLACK SPIDER DESIGN
  // =========================================

  drawPlayer() {
    const pos = this.getPlayerPixelPosition();
    const ctx = this.ctx;
    const size = this.cellSize;

    const scale = size / 30;

    ctx.save();

    // Spider legs
    ctx.strokeStyle = "#050505";
    ctx.lineWidth = Math.max(2, size * 0.09);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const legPositions = [
      { sx: -5, sy: -5, mx: -13, my: -12, ex: -17, ey: -7 },
      { sx: -6, sy: -2, mx: -16, my: -3, ex: -19, ey: 3 },
      { sx: -6, sy: 3, mx: -15, my: 8, ex: -18, ey: 14 },
      { sx: -4, sy: 6, mx: -11, my: 15, ex: -13, ey: 19 },

      { sx: 5, sy: -5, mx: 13, my: -12, ex: 17, ey: -7 },
      { sx: 6, sy: -2, mx: 16, my: -3, ex: 19, ey: 3 },
      { sx: 6, sy: 3, mx: 15, my: 8, ex: 18, ey: 14 },
      { sx: 4, sy: 6, mx: 11, my: 15, ex: 13, ey: 19 }
    ];

    legPositions.forEach(leg => {
      ctx.beginPath();

      ctx.moveTo(
        pos.x + leg.sx * scale,
        pos.y + leg.sy * scale
      );

      ctx.lineTo(
        pos.x + leg.mx * scale,
        pos.y + leg.my * scale
      );

      ctx.lineTo(
        pos.x + leg.ex * scale,
        pos.y + leg.ey * scale
      );

      ctx.stroke();
    });

    // Spider abdomen gradient
    ctx.shadowColor = "#000000";
    ctx.shadowBlur = 10;

    const abdomenGradient = ctx.createRadialGradient(
      pos.x - 3 * scale,
      pos.y + 5 * scale,
      1,
      pos.x,
      pos.y + 7 * scale,
      12 * scale
    );

    abdomenGradient.addColorStop(0, "#303030");
    abdomenGradient.addColorStop(0.45, "#101010");
    abdomenGradient.addColorStop(1, "#000000");

    ctx.fillStyle = abdomenGradient;

    ctx.beginPath();

    ctx.ellipse(
      pos.x,
      pos.y + 6 * scale,
      9 * scale,
      11 * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Spider head gradient
    const headGradient = ctx.createRadialGradient(
      pos.x - 3 * scale,
      pos.y - 7 * scale,
      1,
      pos.x,
      pos.y - 3 * scale,
      8 * scale
    );

    headGradient.addColorStop(0, "#333333");
    headGradient.addColorStop(0.5, "#111111");
    headGradient.addColorStop(1, "#000000");

    ctx.fillStyle = headGradient;

    ctx.beginPath();

    ctx.arc(
      pos.x,
      pos.y - 4 * scale,
      7 * scale,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Subtle grey outline
    ctx.strokeStyle = "rgba(180, 180, 180, 0.45)";
    ctx.lineWidth = Math.max(0.7, size * 0.025);

    ctx.beginPath();

    ctx.ellipse(
      pos.x,
      pos.y + 6 * scale,
      9 * scale,
      11 * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    // Glowing red eyes
    ctx.shadowColor = "#ff0000";
    ctx.shadowBlur = 10 * scale;

    ctx.fillStyle = "#ff1515";

    ctx.beginPath();

    ctx.arc(
      pos.x - 3 * scale,
      pos.y - 5 * scale,
      1.6 * scale,
      0,
      Math.PI * 2
    );

    ctx.arc(
      pos.x + 3 * scale,
      pos.y - 5 * scale,
      1.6 * scale,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
  },

  drawOverlay(message) {
    const ctx = this.ctx;

    ctx.save();

    ctx.fillStyle = "rgba(3, 8, 25, 0.75)";

    ctx.fillRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    ctx.fillStyle = "#00eaff";
    ctx.font = "bold 32px Orbitron, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 20;

    ctx.fillText(
      message,
      this.canvas.width / 2,
      this.canvas.height / 2
    );

    ctx.restore();
  },

  gameLoop() {
    if (!this.started && this.endAnimationFrames <= 0) {
      this.animationFrame = null;
      return;
    }

    if (this.started && !this.paused) {
      if (typeof Effects !== "undefined") {
        Effects.update();
      }

      this.draw();

      if (typeof Effects !== "undefined") {
        Effects.draw(this.ctx);
      }
    }

    if (!this.started && this.endAnimationFrames > 0) {
      if (typeof Effects !== "undefined") {
        Effects.update();
      }

      this.draw();

      if (typeof Effects !== "undefined") {
        Effects.draw(this.ctx);
      }

      this.endAnimationFrames--;
    }

    this.animationFrame = requestAnimationFrame(
      () => this.gameLoop()
    );
  }
};

/* ---------- START ENGINE ---------- */

document.addEventListener("DOMContentLoaded", () => {
  Game.init();
});
