(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // Logical canvas dimensions (16:9 single-screen)
  const GAME_WIDTH = 960;
  const GAME_HEIGHT = 540;

  // Room perspective bounds
  const ROOM = {
    backLeft: 110,
    backRight: 850,
    ceilingY: 78,
    floorY: 370,
  };

  // Multiple versions of Room 13 — almost identical, with subtle differences
  const ROOM_VARIANTS = [
    {
      id: 0,
      label: "ROOM 13 — ORIGINAL",
      wallTop: "#17151e",
      wallMid: "#1f1c26",
      wallBot: "#121017",
      lampColor: [210, 140, 65],
      lampScale: 1,
      moonColor: [110, 155, 180],
      clockHourAngle: -Math.PI / 2,
      clockOffsetY: 0,
      paintingMissing: false,
      paintingAngle: -0.03,
      paintingEyes: false,
      mirrorGhost: false,
      candleLit: true,
      doorPlateFlipped: false,
      flickerRate: 4.2,
      tableX: 615,
      chairX: 720,
      chairY: 320,
    },
    {
      id: 1,
      label: "ROOM 13 — MOVED CHAIR",
      wallTop: "#17151e",
      wallMid: "#1f1c26",
      wallBot: "#121017",
      lampColor: [210, 140, 65],
      lampScale: 1,
      moonColor: [110, 155, 180],
      clockHourAngle: -Math.PI / 2,
      clockOffsetY: 0,
      paintingMissing: false,
      paintingAngle: -0.03,
      paintingEyes: false,
      mirrorGhost: false,
      candleLit: true,
      doorPlateFlipped: false,
      flickerRate: 4.2,
      tableX: 615,
      chairX: 665, // Chair noticeably moved forward & left
      chairY: 360,
    },
    {
      id: 2,
      label: "ROOM 13 — CLOCK POSITION",
      wallTop: "#17151e",
      wallMid: "#1f1c26",
      wallBot: "#121017",
      lampColor: [210, 140, 65],
      lampScale: 1,
      moonColor: [110, 155, 180],
      clockHourAngle: 0, // Clock at 3:00
      clockOffsetY: 28, // Clock hanging noticeably lower
      paintingMissing: false,
      paintingAngle: -0.03,
      paintingEyes: false,
      mirrorGhost: false,
      candleLit: true,
      doorPlateFlipped: false,
      flickerRate: 4.2,
      tableX: 615,
      chairX: 720,
      chairY: 320,
    },
    {
      id: 3,
      label: "ROOM 13 — MISSING DECORATION",
      wallTop: "#17151e",
      wallMid: "#1f1c26",
      wallBot: "#121017",
      lampColor: [210, 140, 65],
      lampScale: 1,
      moonColor: [110, 155, 180],
      clockHourAngle: -Math.PI / 2,
      clockOffsetY: 0,
      paintingMissing: true, // Painting missing from wall
      paintingAngle: -0.03,
      paintingEyes: false,
      mirrorGhost: false,
      candleLit: true,
      doorPlateFlipped: false,
      flickerRate: 4.2,
      tableX: 615,
      chairX: 720,
      chairY: 320,
    },
  ];

  // Room slot labels (neutral so the player must inspect to find the original)
  const SLOT_LABELS = ["Room A", "Room B", "Room C", "Room D"];
  const LEVEL1_TIME_LIMIT = 90; // 1:30 for Level 1
  const SCORE_CLUE = 100;
  const SCORE_CORRECT_ROOM = 500;
  const SCORE_PER_SECOND = 10;
  const LEVEL2_TIME_LIMIT = 60; // Stricter 1:00 countdown for Level 2

  // Level 2: More disturbing hotel environment with broken furniture, distorted walls & shadows
  const LEVEL2_VARIANTS = [
    {
      id: 0,
      label: "LEVEL 2 — ORIGINAL",
      wallTop: "#140f14",
      wallMid: "#1a1218",
      wallBot: "#0d090c",
      lampColor: [185, 105, 65],
      lampScale: 0.85,
      moonColor: [110, 125, 150],
      clockHourAngle: -Math.PI / 2,
      clockOffsetY: 0,
      paintingMissing: false,
      paintingAngle: -0.06,
      paintingEyes: true,
      mirrorGhost: false,
      candleLit: true,
      doorPlateFlipped: false,
      doorOffsetX: 0,
      flickerRate: 10.5,
      tableX: 615,
      chairX: 720,
      chairY: 325,
      brokenFurniture: true,
      distortedWalls: true,
      extraShadow: false,
    },
    {
      id: 1,
      label: "LEVEL 2 — SHADOW LURKER",
      wallTop: "#140f14",
      wallMid: "#1a1218",
      wallBot: "#0d090c",
      lampColor: [185, 105, 65],
      lampScale: 0.8,
      moonColor: [110, 125, 150],
      clockHourAngle: -Math.PI / 2,
      clockOffsetY: 0,
      paintingMissing: false,
      paintingAngle: -0.06,
      paintingEyes: true,
      mirrorGhost: false,
      candleLit: true,
      doorPlateFlipped: false,
      doorOffsetX: 0,
      flickerRate: 11.5,
      tableX: 615,
      chairX: 720,
      chairY: 325,
      brokenFurniture: true,
      distortedWalls: true,
      extraShadow: true, // Mysterious shadow figure in corner
    },
    {
      id: 2,
      label: "LEVEL 2 — THE WATCHER",
      wallTop: "#140f14",
      wallMid: "#1a1218",
      wallBot: "#0d090c",
      lampColor: [170, 95, 60],
      lampScale: 0.72,
      moonColor: [110, 125, 150],
      clockHourAngle: Math.PI / 2, // Clock at 6:00
      clockOffsetY: 18,
      paintingMissing: true,
      paintingAngle: -0.06,
      paintingEyes: false,
      mirrorGhost: true, // Reflection in mirror
      candleLit: true,
      doorPlateFlipped: false,
      doorOffsetX: 0,
      flickerRate: 12.0,
      tableX: 590,
      chairX: 720,
      chairY: 325,
      brokenFurniture: true,
      distortedWalls: true,
      extraShadow: false,
    },
    {
      id: 3,
      label: "LEVEL 2 — BLACKOUT",
      wallTop: "#180d12",
      wallMid: "#201016",
      wallBot: "#0f070a",
      lampColor: [195, 75, 55],
      lampScale: 0.65,
      moonColor: [140, 80, 95],
      clockHourAngle: -Math.PI / 2,
      clockOffsetY: 0,
      paintingMissing: false,
      paintingAngle: 0.09,
      paintingEyes: true,
      mirrorGhost: true,
      candleLit: false,
      doorPlateFlipped: true,
      doorOffsetX: 42, // Unusual door position shifted toward center
      flickerRate: 16.0, // Rapid erratic flicker
      tableX: 615,
      chairX: 680,
      chairY: 350,
      brokenFurniture: true,
      distortedWalls: true,
      extraShadow: false,
    },
  ];

  // Game state
  const state = {
    lastTime: 0,
    elapsed: 0,
    screen: "menu", // "menu" | "instructions" | "playing" | "exited"
    isPaused: false,
    level: 1,
    timeRemaining: LEVEL1_TIME_LIMIT,
    score: 0,
    scorePopup: null,
    flickerIntensity: 1,
    dustMotes: [],
    keys: new Set(),
    roomOrder: [0, 1, 2, 3],
    variantIndex: 0, // Index into roomOrder (0..3)
    prevVariantIndex: 0,
    flaggedRooms: new Set(), // Rooms marked as suspected anomalies
    transitionAlpha: 0,
    shiftPhase: 0,
    shiftTimer: 0,
    audioCtx: null,
    horrorTimer: 6,
    horrorEvent: null, // { type, timer, duration }
    nearbyObject: null,
    activeMessage: null,
    discoveredClues: new Set(),
    showTutorial: true,
    isSelectingAnswer: false,
    chosenSlotIndex: null,
    gameResult: null, // null | "win" | "lose"
    uiButtons: [],
    player: {
      x: 480,
      y: 445,
      speed: 175,
      facing: "down",
      isMoving: false,
      walkTimer: 0,
    },
  };

  function shuffleRoomOrder() {
    const order = [0, 1, 2, 3];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    state.roomOrder = order;
    state.variantIndex = 0;
  }

  function getVariantsForLevel() {
    return state.level === 2 ? LEVEL2_VARIANTS : ROOM_VARIANTS;
  }

  function getVariant() {
    return getVariantsForLevel()[state.roomOrder[state.variantIndex]];
  }

  function selectRoom(index) {
    if (state.gameResult || index < 0 || index >= ROOM_VARIANTS.length) return;
    if (state.variantIndex !== index) {
      state.prevVariantIndex = state.variantIndex;
      state.variantIndex = index;
      state.transitionAlpha = 1;
      state.activeMessage = null;
    }
  }

  function toggleFlagRoom() {
    if (state.gameResult) return;
    if (state.flaggedRooms.has(state.variantIndex)) {
      state.flaggedRooms.delete(state.variantIndex);
    } else {
      state.flaggedRooms.add(state.variantIndex);
    }
  }

  function openAnswerSelection() {
    if (state.gameResult) return;
    state.isSelectingAnswer = true;
    state.activeMessage = null;
  }

  function closeAnswerSelection() {
    state.isSelectingAnswer = false;
  }

  function submitAnswer(slotIndex) {
    if (state.gameResult) return;
    state.isSelectingAnswer = false;
    state.chosenSlotIndex = slotIndex;
    const chosenVariant = getVariantsForLevel()[state.roomOrder[slotIndex]];
    if (chosenVariant.id === 0) {
      const timeBonus = Math.ceil(state.timeRemaining) * SCORE_PER_SECOND;
      state.score += SCORE_CORRECT_ROOM + timeBonus;
      state.gameResult = "win";
    } else {
      state.gameResult = "lose";
    }
  }

  function startLevel(levelNum) {
    state.screen = "playing";
    state.isPaused = false;
    state.level = levelNum;
    shuffleRoomOrder();
    state.timeRemaining = levelNum === 2 ? LEVEL2_TIME_LIMIT : LEVEL1_TIME_LIMIT;
    if (levelNum === 1) {
      state.score = 0;
    }
    state.scorePopup = null;
    state.gameResult = null;
    state.isSelectingAnswer = false;
    state.chosenSlotIndex = null;
    state.activeMessage = null;
    state.nearbyObject = null;
    state.discoveredClues.clear();
    state.flaggedRooms.clear();
    state.prevVariantIndex = 0;
    state.shiftPhase = 0;
    state.shiftTimer = 0;
    state.transitionAlpha = 1;
    state.player.x = 480;
    state.player.y = 445;
    state.player.facing = "down";
  }

  function resetGame() {
    startLevel(1);
  }

  function initAudio() {
    if (!state.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        state.audioCtx = new AudioCtx();
      }
    }
    if (state.audioCtx && state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }
  }

  function playHorrorSound(type) {
    if (!state.audioCtx) return;
    const ctxAudio = state.audioCtx;
    const now = ctxAudio.currentTime;

    if (type === "thud") {
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === "creak") {
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.45);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start(now);
      osc.stop(now + 0.52);
    } else if (type === "chime") {
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(495, now + 0.9);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    }
  }

  function triggerHorrorEvent() {
    const types = ["flicker", "shake", "shadow", "distortion"];
    const type = types[Math.floor(Math.random() * types.length)];
    const duration = type === "shadow" ? 0.9 : 0.65;
    state.horrorEvent = { type, timer: duration, duration };

    if (type === "shake") playHorrorSound("thud");
    else if (type === "shadow") playHorrorSound("creak");
    else if (type === "distortion") playHorrorSound("chime");
  }

  function getRoomBounds() {
    if (state.level === 2 && state.shiftPhase === 1) {
      return {
        backLeft: 148,
        backRight: 812,
        ceilingY: 88,
        floorY: 382,
      };
    }
    return ROOM;
  }

  function getDoorX() {
    const v = getVariant();
    const shiftX = state.level === 2 && state.shiftPhase === 1 ? 30 : 0;
    return 148 + shiftX + (v.doorOffsetX || 0);
  }

  function getSolidColliders() {
    const v = getVariant();
    const shiftX = state.level === 2 && state.shiftPhase === 1 ? -28 : 0;
    return [
      { name: "Bed", x: 285, y: 345, w: 195, h: 32 },
      { name: "Nightstand", x: 505, y: 348, w: 54, h: 28 },
      { name: "Wooden Side Table", x: v.tableX + shiftX, y: 398, w: 60, h: 28 },
      { name: "Worn Armchair", x: v.chairX - 6 + shiftX, y: v.chairY + 30, w: 80, h: 32 },
    ];
  }

  function getInteractiveObjects() {
    const v = getVariant();
    return [
      {
        id: "door",
        name: "Room 13 Door",
        x: 191,
        y: 375,
        radius: 75,
        message: v.doorPlateFlipped
          ? "The brass '13' plate is upside down. The handle is ice cold."
          : "Locked from the outside. Faint scratches mark the wood.",
      },
      {
        id: "clock",
        name: "Antique Wall Clock",
        x: 285,
        y: 375,
        radius: 70,
        isClue: v.clockOffsetY !== 0 || v.clockHourAngle !== -Math.PI / 2,
        message:
          v.clockOffsetY !== 0
            ? "The clock hangs unusually low, its hands frozen at 3:00."
            : "The hands are frozen, yet a faint ticking echoes in the dark.",
      },
      {
        id: "painting",
        name: v.paintingMissing ? "Empty Wall Hook" : "Faded Portrait",
        x: 410,
        y: 375,
        radius: 70,
        isClue: v.paintingMissing || v.paintingEyes,
        message: v.paintingMissing
          ? "The painting is missing—only a faded dust outline and a nail remain."
          : v.paintingEyes
            ? "Two faint red pinpoints stare back from the dark canvas."
            : "The eyes seem to follow you, though the canvas is cracked.",
      },
      {
        id: "lamp",
        name: "Vintage Lamp",
        x: 532,
        y: 375,
        radius: 68,
        message: "The bulb flickers weakly, casting long, trembling shadows.",
      },
      {
        id: "mirror",
        name: "Cracked Mirror",
        x: 532,
        y: 375,
        radius: 68,
        message: v.mirrorGhost
          ? "Someone else is standing behind you in the glass."
          : "Your reflection lags a split second behind your movements.",
      },
      {
        id: "table",
        name: "Wooden Side Table",
        x: v.tableX + 30,
        y: 420,
        radius: 68,
        message: v.candleLit
          ? "A dusty table with a flickering candle stub and claw marks."
          : "The candle has gone out. Fresh wax is still warm.",
      },
      {
        id: "chair",
        name: "Worn Armchair",
        x: v.chairX + 34,
        y: v.chairY + 54,
        radius: 72,
        message: "The velvet is stained dark. Something sat here recently.",
      },
    ];
  }

  function initCanvas() {
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
  }

  function initDustMotes(count = 40) {
    state.dustMotes = Array.from({ length: count }, () => ({
      x: Math.random() * GAME_WIDTH,
      y: Math.random() * GAME_HEIGHT,
      radius: Math.random() * 1.5 + 0.4,
      speedY: -(Math.random() * 7 + 2),
      driftX: (Math.random() - 0.5) * 5,
      alpha: Math.random() * 0.28 + 0.05,
    }));
  }

  function initInput() {
    window.addEventListener("keydown", (e) => {
      initAudio();
      const key = e.key.toLowerCase();

      if (state.screen === "menu") {
        if (key === "enter" && !e.repeat) startLevel(1);
        return;
      }

      if (state.screen === "instructions") {
        if ((key === "escape" || key === "enter") && !e.repeat) {
          state.screen = "menu";
        }
        return;
      }

      if (state.screen === "exited") return;

      if (state.gameResult) {
        if (key === "r" && !e.repeat) {
          startLevel(state.level);
        } else if (key === "m" && !e.repeat) {
          state.screen = "menu";
        } else if (key === "enter" && state.gameResult === "win" && state.level === 1 && !e.repeat) {
          startLevel(2);
        }
        return;
      }

      if (state.isSelectingAnswer) {
        if (key === "escape") {
          closeAnswerSelection();
        } else if (key === "1" || key === "2" || key === "3" || key === "4") {
          submitAnswer(Number(key) - 1);
        }
        return;
      }

      if ((key === "escape" || key === "p") && !e.repeat) {
        state.isPaused = !state.isPaused;
        state.keys.clear();
        return;
      }

      if (state.isPaused) {
        if (key === "r" && !e.repeat) {
          startLevel(state.level);
        } else if (key === "m" && !e.repeat) {
          state.isPaused = false;
          state.screen = "menu";
        }
        return;
      }

      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(
          key
        )
      ) {
        e.preventDefault();
        state.keys.add(key);
      }

      if (key === "1" || key === "2" || key === "3" || key === "4") {
        selectRoom(Number(key) - 1);
      }

      if (key === "n" && !e.repeat) {
        selectRoom((state.variantIndex + 1) % ROOM_VARIANTS.length);
      }

      if (key === "q" && !e.repeat) {
        selectRoom(state.prevVariantIndex);
      }

      if (key === "f" && !e.repeat) {
        toggleFlagRoom();
      }

      if (key === "h" && !e.repeat) {
        state.showTutorial = !state.showTutorial;
      }

      if (key === "c" && !e.repeat) {
        openAnswerSelection();
      }

      if ((key === "e" || key === "enter" || key === " ") && !e.repeat) {
        e.preventDefault();
        if (state.activeMessage) {
          state.activeMessage = null;
        } else if (state.nearbyObject) {
          const v = getVariant();
          const clueKey = `${v.id}:${state.nearbyObject.id}`;
          if (state.nearbyObject.isClue && !state.discoveredClues.has(clueKey)) {
            state.discoveredClues.add(clueKey);
            state.score += SCORE_CLUE;
            state.scorePopup = { text: `+${SCORE_CLUE}`, timer: 1.5 };
          }
          state.activeMessage = {
            title: state.nearbyObject.name,
            text: state.nearbyObject.message,
            isClue: Boolean(state.nearbyObject.isClue),
          };
        }
      }
    });

    canvas.addEventListener("click", (e) => {
      initAudio();
      const rect = canvas.getBoundingClientRect();
      const scaleX = GAME_WIDTH / rect.width;
      const scaleY = GAME_HEIGHT / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      for (const btn of state.uiButtons) {
        if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
          btn.onClick();
          break;
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      state.keys.delete(e.key.toLowerCase());
    });

    window.addEventListener("blur", () => {
      state.keys.clear();
    });
  }

  function getPlayerHitbox(x, y) {
    return {
      x: x - 14,
      y: y - 10,
      w: 28,
      h: 14,
    };
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function collidesWithSolid(x, y) {
    const hitbox = getPlayerHitbox(x, y);
    return getSolidColliders().some((solid) => rectsOverlap(hitbox, solid));
  }

  function clampToRoomWalls(p) {
    const bounds = getRoomBounds();
    const minY = bounds.floorY + 16;
    const maxY = GAME_HEIGHT - 16;
    p.y = Math.max(minY, Math.min(maxY, p.y));

    const t = (p.y - bounds.floorY) / (GAME_HEIGHT - bounds.floorY);
    const leftWallX = bounds.backLeft * (1 - t);
    const rightWallX = bounds.backRight + (GAME_WIDTH - bounds.backRight) * t;
    const halfWidth = 20;

    p.x = Math.max(leftWallX + halfWidth, Math.min(rightWallX - halfWidth, p.x));
  }

  function updatePlayer(dt) {
    if (state.screen !== "playing" || state.isPaused || state.gameResult || state.isSelectingAnswer) return;
    const p = state.player;
    let dx = 0;
    let dy = 0;

    if (state.keys.has("arrowleft") || state.keys.has("a")) dx -= 1;
    if (state.keys.has("arrowright") || state.keys.has("d")) dx += 1;
    if (state.keys.has("arrowup") || state.keys.has("w")) dy -= 1;
    if (state.keys.has("arrowdown") || state.keys.has("s")) dy += 1;

    p.isMoving = dx !== 0 || dy !== 0;

    if (p.isMoving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      if (Math.abs(dx) >= Math.abs(dy)) {
        p.facing = dx < 0 ? "left" : "right";
      } else {
        p.facing = dy < 0 ? "up" : "down";
      }

      // Axis-separated movement for smooth sliding along solid objects
      const nextX = p.x + dx * p.speed * dt;
      if (!collidesWithSolid(nextX, p.y)) {
        p.x = nextX;
      }

      const nextY = p.y + dy * p.speed * dt;
      if (!collidesWithSolid(p.x, nextY)) {
        p.y = nextY;
      }

      p.walkTimer += dt * 10;
    } else {
      p.walkTimer = 0;
    }

    // Clamp player within the perspective floor boundaries
    clampToRoomWalls(p);

    // Find nearest interactive object
    let closest = null;
    let closestDist = Infinity;
    for (const obj of getInteractiveObjects()) {
      const dist = Math.hypot(p.x - obj.x, p.y - obj.y);
      if (dist <= obj.radius && dist < closestDist) {
        closest = obj;
        closestDist = dist;
      }
    }
    state.nearbyObject = closest;
    if (!closest) {
      state.activeMessage = null;
    }
  }

  function update(dt) {
    state.elapsed += dt;
    if (state.transitionAlpha > 0) {
      state.transitionAlpha = Math.max(0, state.transitionAlpha - dt * 1.8);
    }

    if (state.scorePopup) {
      state.scorePopup.timer -= dt;
      if (state.scorePopup.timer <= 0) {
        state.scorePopup = null;
      }
    }

    if (state.screen === "playing" && !state.isPaused && !state.gameResult) {
      state.timeRemaining = Math.max(0, state.timeRemaining - dt);
      if (state.timeRemaining <= 0) {
        state.isSelectingAnswer = false;
        state.gameResult = "timeout";
      }

      // Random atmospheric horror events
      state.horrorTimer -= dt;
      if (state.horrorTimer <= 0) {
        triggerHorrorEvent();
        state.horrorTimer = 9 + Math.random() * 6;
      }
      if (state.horrorEvent) {
        state.horrorEvent.timer -= dt;
        if (state.horrorEvent.timer <= 0) {
          state.horrorEvent = null;
        }
      }

      // Level 2: Shifting stage geometry every 8 seconds
      if (state.level === 2) {
        state.shiftTimer += dt;
        if (state.shiftTimer >= 8) {
          state.shiftTimer = 0;
          state.shiftPhase = state.shiftPhase === 0 ? 1 : 0;
          state.transitionAlpha = 0.45;
          clampToRoomWalls(state.player);
        }
      }
    }

    // Subtle organic lamp & ambient flicker (faster in anomalous rooms or horror flicker event)
    const v = getVariant();
    const baseFlicker = 0.9 + Math.sin(state.elapsed * v.flickerRate) * 0.05;
    const dipChance = v.flickerRate > 8 ? 0.07 : 0.025;
    const eventDip = state.horrorEvent?.type === "flicker" ? 0.32 : 0;
    const randomDip = Math.random() < dipChance ? Math.random() * 0.24 : 0;
    state.flickerIntensity = Math.max(0.42, baseFlicker - randomDip - eventDip);

    updatePlayer(dt);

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

  function renderRoomShell() {
    const { backLeft, backRight, ceilingY, floorY } = getRoomBounds();

    // Ceiling
    ctx.fillStyle = "#0b0a0f";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(GAME_WIDTH, 0);
    ctx.lineTo(backRight, ceilingY);
    ctx.lineTo(backLeft, ceilingY);
    ctx.closePath();
    ctx.fill();

    // Ceiling water-stain & beam lines
    ctx.strokeStyle = "#16141d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(backLeft, ceilingY);
    ctx.lineTo(backRight, ceilingY);
    ctx.stroke();

    // Back wall
    const v = getVariant();
    const wallGrad = ctx.createLinearGradient(0, ceilingY, 0, floorY);
    wallGrad.addColorStop(0, v.wallTop);
    wallGrad.addColorStop(0.6, v.wallMid);
    wallGrad.addColorStop(1, v.wallBot);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(backLeft, ceilingY, backRight - backLeft, floorY - ceilingY);

    // Faded vertical wallpaper stripes on back wall (distorted in Level 2)
    ctx.strokeStyle = "rgba(10, 9, 14, 0.45)";
    ctx.lineWidth = 2;
    const skew = v.distortedWalls ? Math.sin(state.elapsed * 1.2) * 8 : 0;
    for (let x = backLeft + 18; x < backRight; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, ceilingY);
      ctx.lineTo(x + skew, floorY);
      ctx.stroke();
    }

    // Left side wall
    ctx.fillStyle = "#131118";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(backLeft, ceilingY);
    ctx.lineTo(backLeft, floorY);
    ctx.lineTo(0, GAME_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Right side wall
    ctx.fillStyle = "#110f16";
    ctx.beginPath();
    ctx.moveTo(GAME_WIDTH, 0);
    ctx.lineTo(backRight, ceilingY);
    ctx.lineTo(backRight, floorY);
    ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Baseboard along back wall
    ctx.fillStyle = "#0d0b10";
    ctx.fillRect(backLeft, floorY - 12, backRight - backLeft, 12);

    // Floor
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, GAME_HEIGHT);
    floorGrad.addColorStop(0, "#161210");
    floorGrad.addColorStop(1, "#090707");
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(backLeft, floorY);
    ctx.lineTo(backRight, floorY);
    ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
    ctx.lineTo(0, GAME_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Perspective floorboards
    ctx.strokeStyle = "rgba(5, 4, 4, 0.7)";
    ctx.lineWidth = 1.5;
    const plankCount = 12;
    for (let i = 1; i < plankCount; i++) {
      const t = i / plankCount;
      const topX = backLeft + (backRight - backLeft) * t;
      const bottomX = GAME_WIDTH * t;
      ctx.beginPath();
      ctx.moveTo(topX, floorY);
      ctx.lineTo(bottomX, GAME_HEIGHT);
      ctx.stroke();
    }
  }

  function renderDoor() {
    // Heavy hotel door on the back-left wall (shifts in Level 2)
    const doorX = getDoorX();
    const doorY = 145;
    const doorW = 86;
    const doorH = 225;

    // Door frame
    ctx.fillStyle = "#0c0a0d";
    ctx.fillRect(doorX - 6, doorY - 6, doorW + 12, doorH + 6);

    // Door body
    ctx.fillStyle = "#231a18";
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // Recessed door panels
    ctx.strokeStyle = "#140e0d";
    ctx.lineWidth = 2;
    ctx.strokeRect(doorX + 12, doorY + 18, doorW - 24, 78);
    ctx.strokeRect(doorX + 12, doorY + 114, doorW - 24, 90);

    // Brass "13" plate
    const v = getVariant();
    ctx.save();
    ctx.translate(doorX + 43, doorY + 53);
    if (v.doorPlateFlipped) {
      ctx.rotate(Math.PI);
    }
    ctx.fillStyle = "#5c4a28";
    ctx.fillRect(-13, -7, 26, 14);
    ctx.fillStyle = "#1a130b";
    ctx.font = 'bold 10px "Courier New", Courier, monospace';
    ctx.textAlign = "center";
    ctx.fillText("13", 0, 3);
    ctx.restore();

    // Rusted doorknob
    ctx.fillStyle = "#6b5530";
    ctx.beginPath();
    ctx.arc(doorX + doorW - 14, doorY + 116, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderWindow() {
    // Tall, eerie window on the back-right wall
    const winX = 635;
    const winY = 115;
    const winW = 135;
    const winH = 165;

    // Exterior night/foggy moonlight
    const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
    skyGrad.addColorStop(0, "#15222b");
    skyGrad.addColorStop(1, "#243947");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(winX, winY, winW, winH);

    // Faint moonlit mist
    ctx.fillStyle = "rgba(130, 175, 195, 0.14)";
    ctx.beginPath();
    ctx.arc(winX + 95, winY + 42, 22, 0, Math.PI * 2);
    ctx.fill();

    // Window panes & frame
    ctx.strokeStyle = "#0e0c12";
    ctx.lineWidth = 6;
    ctx.strokeRect(winX, winY, winW, winH);

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH / 2);
    ctx.lineTo(winX + winW, winY + winH / 2);
    ctx.stroke();

    // Wooden plank nailed across lower window
    ctx.save();
    ctx.translate(winX + winW / 2, winY + winH - 36);
    ctx.rotate(-0.07);
    ctx.fillStyle = "#261d17";
    ctx.fillRect(-winW / 2 - 8, -7, winW + 16, 14);
    ctx.strokeStyle = "#120d0a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-winW / 2 - 8, -7, winW + 16, 14);
    ctx.restore();
  }

  function renderFurniture() {
    // 1. Old Iron-Frame Bed (center-left)
    const bedX = 285;
    const bedY = 290;
    const bedW = 195;
    const bedH = 85;

    // Headboard
    ctx.fillStyle = "#1c1a20";
    ctx.fillRect(bedX, bedY - 26, 8, 98);
    ctx.fillRect(bedX + bedW - 8, bedY - 10, 8, 82);
    ctx.fillStyle = "#27242c";
    ctx.fillRect(bedX + 4, bedY - 20, bedW - 8, 6);

    // Mattress & stained sheets
    ctx.fillStyle = "#2b282b";
    ctx.fillRect(bedX + 6, bedY + 12, bedW - 12, 34);
    ctx.fillStyle = "#3a2c2e"; // dark crimson/rusty blanket
    ctx.fillRect(bedX + 58, bedY + 14, bedW - 66, 32);

    // Crooked pillow
    ctx.fillStyle = "#48423f";
    ctx.fillRect(bedX + 14, bedY + 4, 34, 12);

    // Bed legs shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(bedX + 4, bedY + bedH - 12, bedW - 8, 12);

    // 2. Nightstand & Vintage Lamp (between bed and window)
    const standX = 505;
    const standY = 315;
    ctx.fillStyle = "#211815";
    ctx.fillRect(standX, standY, 54, 55);
    ctx.strokeStyle = "#120c0a";
    ctx.lineWidth = 2;
    ctx.strokeRect(standX, standY, 54, 55);
    // Drawer
    ctx.strokeRect(standX + 6, standY + 8, 42, 16);

    // Lamp base & shade
    const lampX = standX + 27;
    const lampY = standY;
    ctx.fillStyle = "#3a2f22";
    ctx.fillRect(lampX - 4, lampY - 18, 8, 18);
    ctx.fillStyle = `rgba(195, 145, 75, ${0.85 * state.flickerIntensity})`;
    ctx.beginPath();
    ctx.moveTo(lampX - 14, lampY - 18);
    ctx.lineTo(lampX + 14, lampY - 18);
    ctx.lineTo(lampX + 9, lampY - 34);
    ctx.lineTo(lampX - 9, lampY - 34);
    ctx.closePath();
    ctx.fill();

    // 3. Crooked Wall Mirror (above nightstand)
    const v = getVariant();
    ctx.save();
    ctx.translate(532, 200);
    ctx.rotate(0.05);
    ctx.fillStyle = "#1b1d24";
    ctx.fillRect(-26, -38, 52, 76);
    if (v.mirrorGhost) {
      const leanX = Math.sin(state.elapsed * 1.6) * 5;
      const scale = 1 + Math.sin(state.elapsed * 1.1) * 0.12;
      ctx.fillStyle = "rgba(8, 8, 12, 0.78)";
      ctx.beginPath();
      ctx.arc(leanX, -10, 9 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(leanX, 16, 15 * scale, 18 * scale, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#2d231c";
    ctx.lineWidth = 4;
    ctx.strokeRect(-26, -38, 52, 76);
    // Crack in mirror
    ctx.strokeStyle = "rgba(150, 160, 175, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-18, -22);
    ctx.lineTo(4, 2);
    ctx.lineTo(16, 26);
    ctx.stroke();
    ctx.restore();

    // 4. Antique Wall Clock (left-center back wall)
    const clockX = 285;
    const clockY = 175 + v.clockOffsetY;
    ctx.fillStyle = "#241914";
    ctx.fillRect(clockX - 18, clockY - 26, 36, 70);
    ctx.strokeStyle = "#120c09";
    ctx.lineWidth = 2;
    ctx.strokeRect(clockX - 18, clockY - 26, 36, 70);
    // Clock face
    ctx.fillStyle = "#c9bfa8";
    ctx.beginPath();
    ctx.arc(clockX, clockY - 6, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1a1410";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(clockX, clockY - 6);
    ctx.lineTo(clockX, clockY - 15);
    ctx.moveTo(clockX, clockY - 6);
    ctx.lineTo(
      clockX + Math.cos(v.clockHourAngle) * 7,
      clockY - 6 + Math.sin(v.clockHourAngle) * 7
    );
    ctx.stroke();
    // Pendulum
    ctx.strokeStyle = "#6e5832";
    ctx.beginPath();
    ctx.moveTo(clockX, clockY + 10);
    ctx.lineTo(clockX, clockY + 32);
    ctx.stroke();
    ctx.fillStyle = "#7a6236";
    ctx.beginPath();
    ctx.arc(clockX, clockY + 35, 4, 0, Math.PI * 2);
    ctx.fill();

    // 5. Faded Portrait Painting (or missing painting dust outline)
    ctx.save();
    ctx.translate(410, 180);
    if (v.paintingMissing) {
      ctx.fillStyle = "rgba(10, 9, 13, 0.45)";
      ctx.fillRect(-30, -38, 60, 76);
      ctx.strokeStyle = "rgba(90, 82, 76, 0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(-30, -38, 60, 76);
      // Nail
      ctx.fillStyle = "#5c534a";
      ctx.beginPath();
      ctx.arc(0, -42, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(v.paintingAngle);
      ctx.fillStyle = "#18151c";
      ctx.fillRect(-30, -38, 60, 76);
      ctx.strokeStyle = "#3a2d20";
      ctx.lineWidth = 4;
      ctx.strokeRect(-30, -38, 60, 76);
      // Silhouette figure
      ctx.fillStyle = "#0b090e";
      ctx.beginPath();
      ctx.arc(0, -10, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 18, 18, 16, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      if (v.paintingEyes) {
        ctx.fillStyle = "rgba(180, 35, 35, 0.85)";
        ctx.fillRect(-5, -12, 2.5, 2.5);
        ctx.fillRect(3, -12, 2.5, 2.5);
      }
    }
    ctx.restore();

    // 6. Wooden Side Table (floor right-center, shifts in Level 2)
    const shiftX = state.level === 2 && state.shiftPhase === 1 ? -28 : 0;
    const tableX = v.tableX + shiftX;
    const tableY = 395;
    ctx.fillStyle = "#241914";
    ctx.fillRect(tableX, tableY, 60, 10);
    ctx.fillStyle = "#18100d";
    ctx.fillRect(tableX + 6, tableY + 10, 6, 26);
    ctx.fillRect(tableX + 48, tableY + 10, 6, 26);
    // Melted candle stub on table
    ctx.fillStyle = "#c8beaa";
    ctx.fillRect(tableX + 26, tableY - 10, 7, 10);
    if (v.candleLit) {
      ctx.fillStyle = `rgba(220, 150, 60, ${0.85 * state.flickerIntensity})`;
      ctx.beginPath();
      ctx.arc(tableX + 29.5, tableY - 13, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Worn Armchair (right side — broken/tilted & shifts in Level 2)
    const chairX = v.chairX + shiftX;
    const chairY = v.chairY;
    ctx.save();
    if (v.brokenFurniture) {
      ctx.translate(chairX + 34, chairY + 27);
      ctx.rotate(-0.12);
      ctx.translate(-(chairX + 34), -(chairY + 27));
    }
    ctx.fillStyle = "#2a1d1f";
    ctx.fillRect(chairX, chairY, 68, 54);
    ctx.fillStyle = "#1e1416";
    ctx.fillRect(chairX - 6, chairY + 18, 14, 36);
    ctx.fillRect(chairX + 60, chairY + 18, 14, 36);
    ctx.restore();

    // Mysterious moving shadow in Level 2
    if (v.extraShadow) {
      const shadowX = 815 + Math.sin(state.elapsed * 0.9) * 26;
      const shadowY = 290 + Math.cos(state.elapsed * 1.3) * 6;
      ctx.save();
      ctx.fillStyle = "rgba(4, 3, 6, 0.85)";
      ctx.beginPath();
      ctx.ellipse(shadowX, shadowY, 18, 58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(shadowX, shadowY - 68, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderLighting() {
    const v = getVariant();
    const [lr, lg, lb] = v.lampColor;
    const [mr, mg, mb] = v.moonColor;

    // Warm flickering lamp glow
    const lampX = 532;
    const lampY = 288;
    const lampGlow = ctx.createRadialGradient(
      lampX,
      lampY,
      10,
      lampX,
      lampY,
      230 * v.lampScale * state.flickerIntensity
    );
    lampGlow.addColorStop(
      0,
      `rgba(${lr}, ${lg}, ${lb}, ${0.28 * state.flickerIntensity})`
    );
    lampGlow.addColorStop(
      0.5,
      `rgba(${Math.floor(lr * 0.55)}, ${Math.floor(lg * 0.45)}, ${Math.floor(lb * 0.45)}, ${0.1 * state.flickerIntensity})`
    );
    lampGlow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = lampGlow;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Pale moonlight shaft from window onto floor
    ctx.save();
    const moonBeam = ctx.createLinearGradient(690, 120, 560, 520);
    moonBeam.addColorStop(0, `rgba(${mr}, ${mg}, ${mb}, 0.14)`);
    moonBeam.addColorStop(1, "rgba(40, 60, 80, 0)");
    ctx.fillStyle = moonBeam;
    ctx.beginPath();
    ctx.moveTo(635, 280);
    ctx.lineTo(770, 280);
    ctx.lineTo(720, GAME_HEIGHT);
    ctx.lineTo(480, GAME_HEIGHT);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderDust() {
    for (const mote of state.dustMotes) {
      ctx.fillStyle = `rgba(200, 195, 185, ${mote.alpha * state.flickerIntensity})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderVignette() {
    const vignette = ctx.createRadialGradient(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_HEIGHT * 0.25,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH * 0.65
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.85)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  function renderPlayer() {
    const p = state.player;
    const bob = p.isMoving ? Math.abs(Math.sin(p.walkTimer)) * 3 : 0;
    const legSwing = p.isMoving ? Math.sin(p.walkTimer) * 5 : 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = "#16141a";
    ctx.fillRect(-8, -16 + legSwing * 0.4, 6, 16);
    ctx.fillRect(2, -16 - legSwing * 0.4, 6, 16);

    // Coat / Torso
    ctx.fillStyle = "#2b252c";
    ctx.fillRect(-12, -46 - bob, 24, 32);

    // Coat collar / scarf accent
    ctx.fillStyle = "#4d1f24";
    ctx.fillRect(-10, -47 - bob, 20, 5);

    // Head
    ctx.fillStyle = "#b8a99a";
    ctx.beginPath();
    ctx.arc(0, -56 - bob, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#141115";
    ctx.beginPath();
    ctx.arc(0, -59 - bob, 10.5, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes (oriented by facing direction)
    if (p.facing !== "up") {
      ctx.fillStyle = "#0b090c";
      const eyeOffsetX =
        p.facing === "left" ? -3 : p.facing === "right" ? 3 : 0;
      ctx.fillRect(-4 + eyeOffsetX, -57 - bob, 2.5, 2.5);
      ctx.fillRect(2 + eyeOffsetX, -57 - bob, 2.5, 2.5);
    }

    ctx.restore();
  }

  function renderInteractionUI() {
    if (state.nearbyObject && !state.activeMessage) {
      const promptText = `[E] Inspect ${state.nearbyObject.name}`;
      ctx.save();
      ctx.font = '13px "Courier New", Courier, monospace';
      const textWidth = ctx.measureText(promptText).width;
      const boxW = textWidth + 20;
      const boxX = Math.max(12, Math.min(GAME_WIDTH - boxW - 12, state.player.x - boxW / 2));
      const boxY = state.player.y - 92;

      ctx.fillStyle = "rgba(10, 9, 14, 0.85)";
      ctx.fillRect(boxX, boxY, boxW, 24);
      ctx.strokeStyle = "#5c4a28";
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX, boxY, boxW, 24);

      ctx.fillStyle = "#d8cfc0";
      ctx.textAlign = "center";
      ctx.fillText(promptText, boxX + boxW / 2, boxY + 16);
      ctx.restore();
    }

    if (state.activeMessage) {
      ctx.save();
      const boxW = 680;
      const boxH = 68;
      const boxX = (GAME_WIDTH - boxW) / 2;
      const boxY = GAME_HEIGHT - boxH - 18;

      ctx.fillStyle = "rgba(8, 7, 11, 0.92)";
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = "#4a191c";
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = "#c9a66b";
      ctx.font = 'bold 14px "Courier New", Courier, monospace';
      ctx.textAlign = "left";
      ctx.fillText(state.activeMessage.title.toUpperCase(), boxX + 18, boxY + 24);

      ctx.fillStyle = "#d2cac0";
      ctx.font = '13px "Courier New", Courier, monospace';
      ctx.fillText(state.activeMessage.text, boxX + 18, boxY + 47);
      ctx.restore();
    }
  }

  function renderHUD() {
    state.uiButtons = [];
    ctx.save();
    ctx.font = '12px "Courier New", Courier, monospace';

    // Selectable Room Options (top-left)
    let tabX = 14;
    const tabY = 12;
    const tabW = 86;
    const tabH = 26;

    for (let i = 0; i < ROOM_VARIANTS.length; i++) {
      const isSelected = i === state.variantIndex;
      const isFlagged = state.flaggedRooms.has(i);
      ctx.fillStyle = isSelected ? "rgba(74, 25, 28, 0.9)" : "rgba(12, 11, 16, 0.82)";
      ctx.fillRect(tabX, tabY, tabW, tabH);
      ctx.strokeStyle = isSelected ? "#c9a66b" : isFlagged ? "#7a2a2e" : "#322c38";
      ctx.lineWidth = isSelected ? 1.5 : 1;
      ctx.strokeRect(tabX, tabY, tabW, tabH);

      ctx.fillStyle = isSelected ? "#f0e6d2" : isFlagged ? "#b06568" : "#9e968e";
      ctx.textAlign = "center";
      const flagMark = isFlagged ? " ✗" : "";
      ctx.fillText(`[${i + 1}] ${SLOT_LABELS[i]}${flagMark}`, tabX + tabW / 2, tabY + 17);

      const idx = i;
      state.uiButtons.push({
        x: tabX,
        y: tabY,
        w: tabW,
        h: tabH,
        onClick: () => selectRoom(idx),
      });

      tabX += tabW + 8;
    }

    // Confirm Real Room button (top-right)
    const confirmW = 190;
    const confirmH = 26;
    const confirmX = GAME_WIDTH - confirmW - 14;
    const confirmY = 12;

    ctx.fillStyle = "rgba(38, 28, 18, 0.9)";
    ctx.fillRect(confirmX, confirmY, confirmW, confirmH);
    ctx.strokeStyle = "#8a6d3b";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(confirmX, confirmY, confirmW, confirmH);

    ctx.fillStyle = "#e6d5b8";
    ctx.textAlign = "center";
    ctx.fillText("[C] Submit Answer", confirmX + confirmW / 2, confirmY + 17);

    state.uiButtons.push({
      x: confirmX,
      y: confirmY,
      w: confirmW,
      h: confirmH,
      onClick: openAnswerSelection,
    });

    // Countdown Timer (top-center-right)
    const totalSecs = Math.ceil(state.timeRemaining);
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, "0");
    const secs = String(totalSecs % 60).padStart(2, "0");
    const isLowTime = totalSecs <= 15 && !state.gameResult;
    const isCritical = totalSecs <= 10 && !state.gameResult;

    // Subtle pulsing crimson border warning when time is low
    if (isLowTime) {
      const pulse = 0.12 + Math.abs(Math.sin(state.elapsed * 5)) * 0.18;
      const warnGrad = ctx.createRadialGradient(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        GAME_HEIGHT * 0.32,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        GAME_WIDTH * 0.62
      );
      warnGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      warnGrad.addColorStop(1, `rgba(155, 18, 22, ${pulse})`);
      ctx.fillStyle = warnGrad;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    ctx.fillStyle = isLowTime ? "rgba(225, 65, 65, 0.98)" : "#e6d5b8";
    ctx.font = 'bold 15px "Courier New", Courier, monospace';
    ctx.textAlign = "right";
    const timeLabel = isCritical ? `TIME ${mins}:${secs} !` : `TIME ${mins}:${secs}`;
    ctx.fillText(timeLabel, GAME_WIDTH - 220, 30);

    // Complete HUD status line (top-left below room tabs)
    const puzzleStatus =
      state.gameResult === "win"
        ? "SOLVED"
        : state.gameResult
          ? "FAILED"
          : state.isSelectingAnswer
            ? "SELECTING"
            : "INVESTIGATING";

    ctx.fillStyle = "rgba(185, 175, 165, 0.78)";
    ctx.textAlign = "left";
    ctx.font = '12px "Courier New", Courier, monospace';
    const hudText = `LEVEL ${state.level}  |  ${SLOT_LABELS[state.variantIndex].toUpperCase()}  |  SCORE: ${state.score}  |  CLUES: ${state.discoveredClues.size}  |  STATUS: ${puzzleStatus}`;
    ctx.fillText(hudText, 16, 54);

    if (state.scorePopup) {
      ctx.fillStyle = `rgba(201, 166, 107, ${Math.min(1, state.scorePopup.timer)})`;
      ctx.font = 'bold 13px "Courier New", Courier, monospace';
      ctx.fillText(state.scorePopup.text, 16 + ctx.measureText(hudText).width + 12, 54);
    }

    // Interaction instruction (top-right below Submit button)
    ctx.fillStyle = "rgba(165, 158, 150, 0.65)";
    ctx.font = '11px "Courier New", Courier, monospace';
    ctx.textAlign = "right";
    ctx.fillText("[E] Inspect  |  [H] Toggle Guide", GAME_WIDTH - 14, 54);

    // Beginner-friendly Level 1 guide bar
    if (state.showTutorial && !state.activeMessage && !state.isSelectingAnswer && !state.gameResult) {
      const guideW = 740;
      const guideH = 34;
      const guideX = (GAME_WIDTH - guideW) / 2;
      const guideY = GAME_HEIGHT - guideH - 12;

      ctx.fillStyle = "rgba(10, 9, 14, 0.86)";
      ctx.fillRect(guideX, guideY, guideW, guideH);
      ctx.strokeStyle = "#3a323d";
      ctx.lineWidth = 1;
      ctx.strokeRect(guideX, guideY, guideW, guideH);

      ctx.fillStyle = "#c9bfb2";
      ctx.textAlign = "center";
      ctx.font = '12px "Courier New", Courier, monospace';
      ctx.fillText(
        "Move: [WASD/Arrows]   Inspect: [E]   Compare: [1-4/Q]   Flag: [F]   Submit: [C]   Hide: [H]",
        GAME_WIDTH / 2,
        guideY + 21
      );
    }

    ctx.restore();

    if (state.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${state.transitionAlpha})`;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // Answer Selection Modal
    if (state.isSelectingAnswer && !state.gameResult) {
      ctx.save();
      ctx.fillStyle = "rgba(4, 4, 6, 0.84)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      const panelW = 500;
      const panelH = 220;
      const panelX = (GAME_WIDTH - panelW) / 2;
      const panelY = (GAME_HEIGHT - panelH) / 2;

      ctx.fillStyle = "rgba(14, 12, 18, 0.96)";
      ctx.fillRect(panelX, panelY, panelW, panelH);
      ctx.strokeStyle = "#8a6d3b";
      ctx.lineWidth = 2;
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      ctx.textAlign = "center";
      ctx.fillStyle = "#e6d5b8";
      ctx.font = 'bold 18px "Courier New", Courier, monospace';
      ctx.fillText("WHICH ROOM IS THE REAL ROOM 13?", GAME_WIDTH / 2, panelY + 42);

      ctx.fillStyle = "#9e968e";
      ctx.font = '13px "Courier New", Courier, monospace';
      ctx.fillText("Select a room below or press [1-4]  |  [Esc] Cancel", GAME_WIDTH / 2, panelY + 68);

      state.uiButtons = [];
      const optW = 100;
      const optH = 40;
      const gap = 14;
      const totalW = optW * 4 + gap * 3;
      let optX = (GAME_WIDTH - totalW) / 2;
      const optY = panelY + 100;

      for (let i = 0; i < ROOM_VARIANTS.length; i++) {
        ctx.fillStyle = "rgba(32, 26, 30, 0.95)";
        ctx.fillRect(optX, optY, optW, optH);
        ctx.strokeStyle = "#c9a66b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(optX, optY, optW, optH);

        ctx.fillStyle = "#f0e6d2";
        ctx.font = 'bold 13px "Courier New", Courier, monospace';
        ctx.fillText(`[${i + 1}] ${SLOT_LABELS[i]}`, optX + optW / 2, optY + 25);

        const idx = i;
        state.uiButtons.push({
          x: optX,
          y: optY,
          w: optW,
          h: optH,
          onClick: () => submitAnswer(idx),
        });

        optX += optW + gap;
      }

      const cancelW = 120;
      const cancelH = 28;
      const cancelX = (GAME_WIDTH - cancelW) / 2;
      const cancelY = panelY + 166;
      ctx.fillStyle = "rgba(25, 20, 24, 0.95)";
      ctx.fillRect(cancelX, cancelY, cancelW, cancelH);
      ctx.strokeStyle = "#4a424c";
      ctx.lineWidth = 1;
      ctx.strokeRect(cancelX, cancelY, cancelW, cancelH);
      ctx.fillStyle = "#b8b0a8";
      ctx.font = '12px "Courier New", Courier, monospace';
      ctx.fillText("[Esc] Cancel", GAME_WIDTH / 2, cancelY + 18);

      state.uiButtons.push({
        x: cancelX,
        y: cancelY,
        w: cancelW,
        h: cancelH,
        onClick: closeAnswerSelection,
      });

      ctx.restore();
    }

    // Win / Lose Result Overlay
    if (state.gameResult) {
      ctx.save();
      ctx.fillStyle = "rgba(4, 4, 6, 0.86)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      const isWin = state.gameResult === "win";
      const isTimeout = state.gameResult === "timeout";
      const chosenIdx = state.chosenSlotIndex ?? state.variantIndex;
      const chosenVariant = getVariantsForLevel()[state.roomOrder[chosenIdx]];
      const realSlotIdx = state.roomOrder.indexOf(0);

      ctx.textAlign = "center";
      ctx.fillStyle = isWin ? "#c9a66b" : "#9e2a2f";
      ctx.font = 'bold 32px "Courier New", Courier, monospace';
      ctx.fillText(
        isWin
          ? "CORRECT — YOU ESCAPED!"
          : isTimeout
            ? "TIME'S UP — TRAPPED IN ROOM 13"
            : "INCORRECT — TRAPPED IN ROOM 13",
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 - 24
      );

      ctx.fillStyle = "#cfc7bc";
      ctx.font = '15px "Courier New", Courier, monospace';
      ctx.fillText(
        isWin
          ? `${SLOT_LABELS[chosenIdx]} was the real Room 13. Final Score: ${state.score}`
          : isTimeout
            ? `You ran out of time. Real room: ${SLOT_LABELS[realSlotIdx]}. Score: ${state.score}`
            : `${SLOT_LABELS[chosenIdx]} was an anomaly (${chosenVariant.label}). Real room: ${SLOT_LABELS[realSlotIdx]}. Score: ${state.score}`,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 + 12
      );

      const btnW = 180;
      const btnH = 34;
      const btnX = (GAME_WIDTH - btnW) / 2;
      const btnY = GAME_HEIGHT / 2 + 44;

      ctx.fillStyle = "rgba(25, 20, 24, 0.95)";
      ctx.fillRect(btnX, btnY, btnW, btnH);
      ctx.strokeStyle = isWin ? "#c9a66b" : "#9e2a2f";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(btnX, btnY, btnW, btnH);

      ctx.fillStyle = "#e8dfd5";
      ctx.font = 'bold 14px "Courier New", Courier, monospace';
      ctx.fillText("[R] Play Again", GAME_WIDTH / 2, btnY + 22);

      state.uiButtons = [
        {
          x: btnX,
          y: btnY,
          w: btnW,
          h: btnH,
          onClick: resetGame,
        },
      ];

      if (isWin && state.level === 1) {
        const nextW = 200;
        const nextH = 34;
        const nextX = (GAME_WIDTH - nextW) / 2;
        const nextY = btnY + 44;

        ctx.fillStyle = "rgba(48, 28, 20, 0.95)";
        ctx.fillRect(nextX, nextY, nextW, nextH);
        ctx.strokeStyle = "#c9a66b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(nextX, nextY, nextW, nextH);

        ctx.fillStyle = "#f0e6d2";
        ctx.fillText("[Enter] Next: Level 2", GAME_WIDTH / 2, nextY + 22);

        state.uiButtons.push({
          x: nextX,
          y: nextY,
          w: nextW,
          h: nextH,
          onClick: () => startLevel(2),
        });
      }

      ctx.restore();
    }
  }

  function renderHorrorEffects() {
    if (!state.horrorEvent) return;
    const { type, timer, duration } = state.horrorEvent;
    const progress = 1 - timer / duration;

    if (type === "shadow") {
      // Sudden translucent shadow darting across the background
      const x = 140 + progress * 680;
      const alpha = Math.sin(progress * Math.PI) * 0.45;
      ctx.save();
      ctx.fillStyle = `rgba(3, 2, 5, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(x, 285, 22, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (type === "distortion") {
      // Subtle horizontal scanline distortion
      ctx.save();
      ctx.fillStyle = "rgba(180, 190, 210, 0.05)";
      for (let y = 80; y < GAME_HEIGHT - 60; y += 18) {
        const offset = Math.sin(y * 0.2 + state.elapsed * 30) * 6;
        ctx.fillRect(offset, y, GAME_WIDTH, 2);
      }
      ctx.restore();
    }
  }

  function renderMenuAndOverlays() {
    if (state.screen === "menu") {
      state.uiButtons = [];
      ctx.save();
      ctx.fillStyle = "rgba(4, 4, 7, 0.84)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(195, 180, 165, ${0.85 * state.flickerIntensity})`;
      ctx.font = 'bold 52px "Courier New", Courier, monospace';
      ctx.fillText("ROOM 13", GAME_WIDTH / 2, 140);

      ctx.fillStyle = "#8c2d32";
      ctx.font = '14px "Courier New", Courier, monospace';
      ctx.fillText("FIND THE REAL ROOM BEFORE TIME RUNS OUT", GAME_WIDTH / 2, 174);

      const buttons = [
        { label: "PLAY — LEVEL 1", action: () => startLevel(1) },
        { label: "PLAY — LEVEL 2", action: () => startLevel(2) },
        { label: "INSTRUCTIONS", action: () => { state.screen = "instructions"; } },
        { label: "EXIT", action: () => { state.screen = "exited"; } },
      ];

      const btnW = 240;
      const btnH = 40;
      const btnX = (GAME_WIDTH - btnW) / 2;
      let btnY = 225;

      for (const b of buttons) {
        ctx.fillStyle = "rgba(18, 15, 22, 0.94)";
        ctx.fillRect(btnX, btnY, btnW, btnH);
        ctx.strokeStyle = "#5c4a28";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(btnX, btnY, btnW, btnH);

        ctx.fillStyle = "#e6dcd0";
        ctx.font = 'bold 14px "Courier New", Courier, monospace';
        ctx.fillText(b.label, GAME_WIDTH / 2, btnY + 25);

        state.uiButtons.push({ x: btnX, y: btnY, w: btnW, h: btnH, onClick: b.action });
        btnY += 54;
      }

      ctx.restore();
      return true;
    }

    if (state.screen === "instructions") {
      state.uiButtons = [];
      ctx.save();
      ctx.fillStyle = "rgba(4, 4, 7, 0.9)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      ctx.textAlign = "center";
      ctx.fillStyle = "#c9a66b";
      ctx.font = 'bold 28px "Courier New", Courier, monospace';
      ctx.fillText("INSTRUCTIONS", GAME_WIDTH / 2, 110);

      const lines = [
        "Move around the room using WASD or Arrow Keys.",
        "Walk near objects and press [E] to inspect them for clues.",
        "Switch between Room A–D using [1-4], [N], or [Q] to compare.",
        "Press [F] to flag suspected anomaly rooms.",
        "Press [C] to submit which room is the ORIGINAL Room 13.",
        "Press [Esc] or [P] anytime to pause.",
      ];

      ctx.fillStyle = "#d2cac0";
      ctx.font = '15px "Courier New", Courier, monospace';
      lines.forEach((line, idx) => {
        ctx.fillText(line, GAME_WIDTH / 2, 175 + idx * 34);
      });

      const btnW = 180;
      const btnH = 38;
      const btnX = (GAME_WIDTH - btnW) / 2;
      const btnY = 410;
      ctx.fillStyle = "rgba(25, 20, 24, 0.95)";
      ctx.fillRect(btnX, btnY, btnW, btnH);
      ctx.strokeStyle = "#8a6d3b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(btnX, btnY, btnW, btnH);
      ctx.fillStyle = "#f0e6d2";
      ctx.font = 'bold 14px "Courier New", Courier, monospace';
      ctx.fillText("[Esc] Back to Menu", GAME_WIDTH / 2, btnY + 24);

      state.uiButtons.push({
        x: btnX,
        y: btnY,
        w: btnW,
        h: btnH,
        onClick: () => { state.screen = "menu"; },
      });

      ctx.restore();
      return true;
    }

    if (state.screen === "exited") {
      state.uiButtons = [];
      ctx.save();
      ctx.fillStyle = "#050507";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.textAlign = "center";
      ctx.fillStyle = "#8c2d32";
      ctx.font = 'bold 26px "Courier New", Courier, monospace';
      ctx.fillText("YOU HAVE LEFT ROOM 13", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 10);
      ctx.fillStyle = "#9e968e";
      ctx.font = '14px "Courier New", Courier, monospace';
      ctx.fillText("Refresh the page to enter again.", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 24);
      ctx.restore();
      return true;
    }

    if (state.isPaused && !state.gameResult) {
      state.uiButtons = [];
      ctx.save();
      ctx.fillStyle = "rgba(4, 4, 6, 0.84)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      ctx.textAlign = "center";
      ctx.fillStyle = "#c9a66b";
      ctx.font = 'bold 34px "Courier New", Courier, monospace';
      ctx.fillText("PAUSED", GAME_WIDTH / 2, 165);

      const pauseBtns = [
        { label: "RESUME [Esc / P]", action: () => { state.isPaused = false; } },
        { label: "RESTART LEVEL [R]", action: () => startLevel(state.level) },
        { label: "MAIN MENU [M]", action: () => { state.isPaused = false; state.screen = "menu"; } },
      ];

      const btnW = 240;
      const btnH = 40;
      const btnX = (GAME_WIDTH - btnW) / 2;
      let btnY = 215;

      for (const b of pauseBtns) {
        ctx.fillStyle = "rgba(22, 18, 24, 0.95)";
        ctx.fillRect(btnX, btnY, btnW, btnH);
        ctx.strokeStyle = "#5c4a28";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(btnX, btnY, btnW, btnH);

        ctx.fillStyle = "#f0e6d2";
        ctx.font = 'bold 14px "Courier New", Courier, monospace';
        ctx.fillText(b.label, GAME_WIDTH / 2, btnY + 25);

        state.uiButtons.push({ x: btnX, y: btnY, w: btnW, h: btnH, onClick: b.action });
        btnY += 54;
      }

      ctx.restore();
      return true;
    }

    return false;
  }

  function render() {
    ctx.save();
    if (state.screen === "playing" && !state.isPaused && state.horrorEvent?.type === "shake") {
      const sx = (Math.random() - 0.5) * 7;
      const sy = (Math.random() - 0.5) * 7;
      ctx.translate(sx, sy);
    }

    renderRoomShell();
    renderDoor();
    renderWindow();
    renderFurniture();
    if (state.screen === "playing") {
      renderPlayer();
    }
    renderLighting();
    renderDust();
    if (state.screen === "playing" && !state.isPaused) {
      renderHorrorEffects();
    }
    renderVignette();
    ctx.restore();

    if (!renderMenuAndOverlays()) {
      renderInteractionUI();
      renderHUD();
    }
  }

  function gameLoop(timestamp) {
    if (!state.lastTime) {
      state.lastTime = timestamp;
    }

    const dt = Math.min((timestamp - state.lastTime) / 1000, 0.1);
    state.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function start() {
    initCanvas();
    shuffleRoomOrder();
    initInput();
    initDustMotes();
    requestAnimationFrame(gameLoop);
  }

  start();
})();
