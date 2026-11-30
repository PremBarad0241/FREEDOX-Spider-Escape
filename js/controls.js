
/* =========================================
   FREEDOX - ADVANCED PLAYER CONTROLS
========================================= */

const Controls = {
  game: null,
  initialized: false,

  init(game) {
    this.game = game;

    if (this.initialized) return;

    // Keyboard controls
    window.addEventListener("keydown", (event) => {
      if (!this.game) return;

      const key = event.key.toLowerCase();

      // Pause / Resume
      if (event.code === "Space") {
        if (this.game.started && !this.game.gameOver && !this.game.won) {
          event.preventDefault();
          this.game.togglePause();
        }
        return;
      }

      // Ignore movement when game is not active
      if (
        !this.game.started ||
        this.game.paused ||
        this.game.gameOver ||
        this.game.won
      ) {
        return;
      }

      const directions = {
        arrowup: "up",
        w: "up",

        arrowdown: "down",
        s: "down",

        arrowleft: "left",
        a: "left",

        arrowright: "right",
        d: "right"
      };

      const direction = directions[key];

      if (direction) {
        event.preventDefault();
        this.game.movePlayer(direction);
      }
    });

    this.initialized = true;

    console.log("FREEDOX Controls Initialized");
  },

  bindGameButtons(game) {
    this.game = game;

    const buttons = document.querySelectorAll("[data-direction]");

    buttons.forEach((button) => {
      if (button.dataset.controlBound === "true") return;

      button.dataset.controlBound = "true";

      button.addEventListener("click", (event) => {
        event.preventDefault();

        if (
          !this.game ||
          !this.game.started ||
          this.game.paused ||
          this.game.gameOver ||
          this.game.won
        ) {
          return;
        }

        const direction = button.dataset.direction;

        this.game.movePlayer(direction);
      });
    });

    console.log("FREEDOX Mobile Controls Initialized");
  }
};
