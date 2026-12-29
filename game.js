(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // Logical canvas dimensions (16:9 single-screen)
  const GAME_WIDTH = 960;
  const GAME_HEIGHT = 540;

  // Game state
  const state = {
    lastTime: 0,
    elapsed: 0,
    flickerIntensity: 1,
    dustMotes: [],
  };

  function initCanvas() {
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
  }

  function initDustMotes(count = 35) {
    state.dustMotes = Array.from({ length: count }, () => ({
      x: Math.random() * GAME_WIDTH,
      y: Math.random() * GAME_HEIGHT,
      radius: Math.random() * 1.6 + 0.4,
      speedY: -(Math.random() * 8 + 3),
      driftX: (Math.random() - 0.5) * 6,
      alpha: Math.random() * 0.25 + 0.05,
    }));
  }

  function update(dt) {
    state.elapsed += dt;

    // Subtle organic light flicker
    const baseFlicker = 0.92 + Math.sin(state.elapsed * 4.5) * 0.04;
    const randomDip = Math.random() < 0.02 ? Math.random() * 0.18 : 0;
    state.flickerIntensity = Math.max(0.65, baseFlicker - randomDip);

    // Update floating dust motes
    for (const mote of state.dustMotes) {
      mote.y += mote.speedY * dt;
      mote.x += mote.driftX * dt;

      if (mote.y < -5) {
        mote.y = GAME_HEIGHT + 5;
        mote.x = Math.random() * GAME_WIDTH;
      }
      if (mote.x < -5) mote.x = GAME_WIDTH + 5;
      if (mote.x > GAME_WIDTH + 5) mote.x = -5;
    }
  }

  function renderBackground() {
    // Deep horror room base
    ctx.fillStyle = "#08080b";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle dim overhead/center radial light
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;
    const lightRadius = 380 * state.flickerIntensity;

    const glow = ctx.createRadialGradient(
      centerX,
      centerY,
      20,
      centerX,
      centerY,
      lightRadius
    );
    glow.addColorStop(0, "rgba(42, 34, 38, 0.35)");
    glow.addColorStop(0.5, "rgba(18, 15, 20, 0.2)");
    glow.addColorStop(1, "rgba(5, 5, 7, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  function renderDust() {
    for (const mote of state.dustMotes) {
      ctx.fillStyle = `rgba(200, 190, 180, ${mote.alpha * state.flickerIntensity})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderVignette() {
    const vignette = ctx.createRadialGradient(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_HEIGHT * 0.28,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH * 0.65
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.88)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  function renderAtmosphereText() {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = `rgba(185, 175, 165, ${0.75 * state.flickerIntensity})`;
    ctx.font = 'bold 36px "Courier New", Courier, monospace';
    ctx.fillText("ROOM 13", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 8);

    ctx.fillStyle = "rgba(140, 45, 50, 0.65)";
    ctx.font = '14px "Courier New", Courier, monospace';
    ctx.fillText("PHASE 1 — INITIALIZED", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 24);
    ctx.restore();
  }

  function render() {
    renderBackground();
    renderDust();
    renderVignette();
    renderAtmosphereText();
  }

  function gameLoop(timestamp) {
    if (!state.lastTime) {
      state.lastTime = timestamp;
    }

    // Cap delta time to prevent large jumps when tab is inactive
    const dt = Math.min((timestamp - state.lastTime) / 1000, 0.1);
    state.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function start() {
    initCanvas();
    initDustMotes();
    requestAnimationFrame(gameLoop);
  }

  start();
})();
