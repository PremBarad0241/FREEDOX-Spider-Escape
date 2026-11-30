
/* =========================================
   FREEDOX - PARTICLE & VISUAL EFFECTS ENGINE
========================================= */

const Effects = {
  canvas: null,
  ctx: null,
  particles: [],
  maxParticles: 500,
  shakeTimer: 0,

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.particles = [];
  },

  createParticle(x, y, options = {}) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }

    const angle = Math.random() * Math.PI * 2;
    const speed = options.speed ?? Math.random() * 3 + 1;

    this.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: options.size ?? Math.random() * 4 + 2,
      color: options.color ?? "#00eaff",
      life: options.life ?? 1,
      decay: options.decay ?? 0.02,
      gravity: options.gravity ?? 0.03,
      glow: options.glow ?? true,
      shape: options.shape ?? "circle"
    });
  },

  burst(x, y, color = "#00eaff", count = 25) {
    for (let i = 0; i < count; i++) {
      this.createParticle(x, y, {
        color,
        speed: Math.random() * 5 + 1,
        size: Math.random() * 5 + 2,
        life: 1,
        decay: 0.015 + Math.random() * 0.025
      });
    }
  },

  keyCollect(x, y) {
    this.burst(x, y, "#ffc857", 35);
  },

  trapExplosion(x, y) {
    this.burst(x, y, "#ff3c5c", 45);
    this.burst(x, y, "#ff9f43", 20);
    this.shake(250);
  },

  victory(x, y) {
    const colors = [
      "#00eaff",
      "#00ff9d",
      "#ffc857",
      "#9b5cff",
      "#ff3cac"
    ];

    for (let i = 0; i < 5; i++) {
      this.burst(
        x + (Math.random() - 0.5) * 150,
        y + (Math.random() - 0.5) * 100,
        colors[i],
        30
      );
    }
  },

  spiderTrail(x, y) {
    this.createParticle(x, y, {
      color: "#00eaff",
      speed: 0.5,
      size: 3,
      life: 0.5,
      decay: 0.04,
      gravity: 0,
      glow: true
    });
  },

  update() {
    this.particles = this.particles.filter(p => p.life > 0);

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.life -= p.decay;

      p.vx *= 0.99;
      p.vy *= 0.99;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer -= 16;
    }
  },

  draw(ctx = this.ctx) {
    if (!ctx) return;

    ctx.save();

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.glow) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();

      if (p.shape === "square") {
        ctx.fillRect(
          p.x - p.size / 2,
          p.y - p.size / 2,
          p.size,
          p.size
        );
      } else {
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  },

  shake(duration = 250) {
    this.shakeTimer = duration;

    const parent = this.canvas?.parentElement;
    if (!parent) return;

    parent.animate(
      [
        { transform: "translate(0, 0)" },
        { transform: "translate(-5px, 3px)" },
        { transform: "translate(5px, -3px)" },
        { transform: "translate(-3px, -2px)" },
        { transform: "translate(0, 0)" }
      ],
      {
        duration,
        easing: "ease-in-out"
      }
    );
  },

  clear() {
    this.particles = [];
    this.shakeTimer = 0;
  },

  destroy() {
    this.clear();
    this.canvas = null;
    this.ctx = null;
  }
};
