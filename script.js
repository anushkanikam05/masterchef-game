/* ===========================
   1-Minute MasterChef: Chaos Kitchen
   script.js
=========================== */

// ─── DATA ─────────────────────────────────────────────
const ALL_INGREDIENTS = [
  { name: "bread",   emoji: "🍞" },
  { name: "cheese",  emoji: "🧀" },
  { name: "tomato",  emoji: "🍅" },
  { name: "milk",    emoji: "🥛" },
  { name: "sugar",   emoji: "🍬" },
  { name: "banana",  emoji: "🍌" },
  { name: "egg",     emoji: "🥚" },
  { name: "flour",   emoji: "🌾" },
  { name: "butter",  emoji: "🧈" },
  { name: "apple",   emoji: "🍎" },
  { name: "honey",   emoji: "🍯" },
  { name: "lemon",   emoji: "🍋" },
  { name: "chicken", emoji: "🍗" },
  { name: "rice",    emoji: "🍚" },
  { name: "onion",   emoji: "🧅" }
];

const MYSTERY_INGREDIENTS = [
  { name: "truffle",   emoji: "🍄" },
  { name: "saffron",   emoji: "🌼" },
  { name: "gold dust", emoji: "✨" }
];

const RECIPES = {
  "banana-milk":         { station: "blender", result: "Smoothie",  emoji: "🥤", points: 18 },
  "milk-sugar":          { station: "pan",     result: "Dessert",   emoji: "🍮", points: 15 },
  "bread-cheese-tomato": { station: "oven",    result: "Pizza",     emoji: "🍕", points: 20 },
  "egg-flour-milk":      { station: "pan",     result: "Pancakes",  emoji: "🥞", points: 22 },
  "butter-sugar":        { station: "pan",     result: "Caramel",   emoji: "🍯", points: 16 },
  "apple-honey":         { station: "blender", result: "Juice",     emoji: "🧃", points: 14 },
  "egg-flour-sugar":     { station: "oven",    result: "Cake",      emoji: "🎂", points: 25 },
  "chicken-onion-rice":  { station: "oven",    result: "Biryani",   emoji: "🍲", points: 30 },
  "lemon-sugar":         { station: "blender", result: "Lemonade",  emoji: "🍹", points: 12 }
};

const HINTS = {
  "bread-cheese-tomato": "💡 Hint: Try making a Pizza — use the Oven!",
  "banana-milk":         "💡 Hint: Blend those for a Smoothie!",
  "milk-sugar":          "💡 Hint: The Pan wants something sweet...",
  "egg-flour-milk":      "💡 Hint: Pancakes go in the Pan!",
  "egg-flour-sugar":     "💡 Hint: Could be a Cake — try the Oven!",
  "chicken-onion-rice":  "💡 Hint: Biryani time — use the Oven!"
};

const JUDGES = [
  {
    name: "Gordon Ramsay 😡",
    good: [
      "Finally, something edible!",
      "Beautiful — for once in your life!",
      "I'd actually eat this. And I never say that."
    ],
    bad: [
      "This is an absolute disaster!",
      "My grandmother could do better — and she's blind!",
      "Disgusting. Just start over!"
    ]
  },
  {
    name: "Sanjeev Kapoor 😊",
    good: [
      "Wonderful! The flavours truly sing!",
      "Excellent technique — well done!",
      "This dish has real heart."
    ],
    bad: [
      "Keep practising — you'll get there!",
      "The concept is good, execution needs work.",
      "Try again with more confidence!"
    ]
  },
  {
    name: "Ranveer Brar 🎭",
    good: [
      "This dish tells a beautiful story...",
      "Street smart, kitchen smart — respect!",
      "The soul of this dish is absolutely real."
    ],
    bad: [
      "Interesting attempt, but lost the plot.",
      "Every great chef has bad days. Learn from this.",
      "The journey continues — keep cooking!"
    ]
  }
];

// ─── STATE ────────────────────────────────────────────
let timeLeft      = 60;
let score         = 0;
let timerInterval = null;
let paused        = false;
let gameActive    = false;
let mysteryUsed   = false;

let stationIngredients = { pan: [], oven: [], blender: [] };
let availableIngredients = [];
let platedDishes = [];

// Touch drag state
let touchIngredient = null;
let ghostEl         = null;
let dragItem        = null;

// ─── INIT ──────────────────────────────────────────────
document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("restart-btn").addEventListener("click", startGame);
document.getElementById("pause-btn").addEventListener("click", togglePause);

// ─── START / RESTART ──────────────────────────────────
function startGame() {
  clearInterval(timerInterval);

  timeLeft    = 60;
  score       = 0;
  paused      = false;
  gameActive  = true;
  mysteryUsed = false;

  stationIngredients = { pan: [], oven: [], blender: [] };
  platedDishes       = [];

  // UI resets
  document.getElementById("start-screen").style.display    = "none";
  document.getElementById("result-overlay").className      = "";
  document.getElementById("score-val").textContent         = "0";
  document.getElementById("timer-box").textContent         = "60";
  document.getElementById("timer-box").className           = "";
  document.getElementById("pause-btn").textContent         = "⏸";
  document.getElementById("plate-slots").innerHTML =
    '<span class="plate-empty">Cooked dishes appear here</span>';

  renderStations();
  spawnIngredients();
  detectHint();

  timerInterval = setInterval(tick, 1000);
}

// ─── TIMER ────────────────────────────────────────────
function tick() {
  if (paused) return;
  timeLeft--;
  const tb = document.getElementById("timer-box");
  tb.textContent = timeLeft;

  if (timeLeft <= 15) {
    tb.className = "urgent";
  }
  if (timeLeft === 30) {
    spawnMystery();
  }
  if (timeLeft <= 0) {
    clearInterval(timerInterval);
    endGame();
  }
}

function togglePause() {
  paused = !paused;
  document.getElementById("pause-btn").textContent = paused ? "▶" : "⏸";
}

// ─── INGREDIENTS ──────────────────────────────────────
function spawnIngredients() {
  const shuffled = [...ALL_INGREDIENTS].sort(() => Math.random() - 0.5);
  availableIngredients = shuffled.slice(0, 6).map(i => ({
    ...i,
    used: false,
    id: "i_" + Math.random().toString(36).slice(2)
  }));
  renderTray();
}

function spawnMystery() {
  const m = MYSTERY_INGREDIENTS[Math.floor(Math.random() * MYSTERY_INGREDIENTS.length)];
  availableIngredients.push({
    ...m,
    used: false,
    mystery: true,
    id: "m_" + Math.random().toString(36).slice(2)
  });
  renderTray();
  document.getElementById("hint-box").textContent =
    "⭐ Mystery ingredient appeared! Use it for a bonus +5 points!";
}

function renderTray() {
  const row = document.getElementById("ingredients-row");
  row.innerHTML = "";

  availableIngredients.forEach(ing => {
    const chip = document.createElement("div");
    chip.className =
      "ing-chip" +
      (ing.used    ? " used"    : "") +
      (ing.mystery ? " mystery" : "");
    chip.textContent = ing.emoji + " " + ing.name;
    chip.dataset.id  = ing.id;
    chip.draggable   = !ing.used;

    if (!ing.used) {
      chip.addEventListener("dragstart", e => {
        dragItem = ing;
        e.dataTransfer.effectAllowed = "move";
      });
      chip.addEventListener("touchstart", e => touchStart(e, ing), { passive: true });
    }

    row.appendChild(chip);
  });
}

// ─── STATIONS ─────────────────────────────────────────
function renderStations() {
  ["pan", "oven", "blender"].forEach(s => {
    const slotsEl = document.getElementById(s + "-slots");
    slotsEl.innerHTML = "";

    stationIngredients[s].forEach(ing => {
      const chip = document.createElement("div");
      chip.className = "slot-chip";
      chip.innerHTML =
        ing.emoji + " " + ing.name +
        ` <span class="rm" data-station="${s}" data-id="${ing.id}">✕</span>`;
      slotsEl.appendChild(chip);
    });

    const btn = document.getElementById(s + "-btn");
    btn.className = "cook-btn" + (stationIngredients[s].length >= 2 ? " show" : "");
  });

  // Wire up remove buttons
  document.querySelectorAll(".rm").forEach(btn => {
    btn.addEventListener("click", () => {
      removeFromStation(btn.dataset.station, btn.dataset.id);
    });
  });
}

function addToStation(station, ing) {
  if (!gameActive || paused) return;
  if (stationIngredients[station].find(i => i.id === ing.id)) return;
  if (stationIngredients[station].length >= 4) return;

  stationIngredients[station].push(ing);

  const ai = availableIngredients.find(i => i.id === ing.id);
  if (ai) ai.used = true;
  if (ing.mystery) mysteryUsed = true;

  renderStations();
  renderTray();
  detectHint();
}

function removeFromStation(station, id) {
  const ing = stationIngredients[station].find(i => i.id === id);
  if (!ing) return;

  stationIngredients[station] = stationIngredients[station].filter(i => i.id !== id);

  const ai = availableIngredients.find(i => i.id === id);
  if (ai) ai.used = false;

  renderStations();
  renderTray();
}

// ─── DRAG-AND-DROP (DESKTOP) ──────────────────────────
function onOver(e, station) {
  e.preventDefault();
  document.getElementById(station + "-station").classList.add("over");
}

function onLeave(e, station) {
  document.getElementById(station + "-station").classList.remove("over");
}

function onDrop(e, station) {
  e.preventDefault();
  document.getElementById(station + "-station").classList.remove("over");
  if (!dragItem) return;
  addToStation(station, dragItem);
  dragItem = null;
}

// ─── TOUCH DRAG (MOBILE) ──────────────────────────────
function touchStart(e, ing) {
  if (!gameActive || paused) return;
  touchIngredient = ing;
  const touch = e.touches[0];

  ghostEl = document.createElement("div");
  ghostEl.className = "drag-ghost" + (ing.mystery ? " mystery" : "");
  ghostEl.textContent = ing.emoji + " " + ing.name;
  ghostEl.style.left = touch.clientX - 50 + "px";
  ghostEl.style.top  = touch.clientY - 20 + "px";
  document.body.appendChild(ghostEl);

  document.addEventListener("touchmove",  touchMove, { passive: false });
  document.addEventListener("touchend",   touchEnd);
  document.addEventListener("touchcancel", touchEnd);
}

function touchMove(e) {
  e.preventDefault();
  if (!ghostEl) return;
  const touch = e.touches[0];
  ghostEl.style.left = touch.clientX - 50 + "px";
  ghostEl.style.top  = touch.clientY - 20 + "px";
}

function touchEnd(e) {
  document.removeEventListener("touchmove",   touchMove);
  document.removeEventListener("touchend",    touchEnd);
  document.removeEventListener("touchcancel", touchEnd);

  if (ghostEl) { ghostEl.remove(); ghostEl = null; }
  if (!touchIngredient) return;

  const touch = e.changedTouches[0];
  const el    = document.elementFromPoint(touch.clientX, touch.clientY);
  if (el) {
    const stEl = el.closest(".station");
    if (stEl) {
      const sid = stEl.id.replace("-station", "");
      if (["pan", "oven", "blender"].includes(sid)) {
        addToStation(sid, touchIngredient);
      }
    }
  }
  touchIngredient = null;
}

// ─── COOKING LOGIC ────────────────────────────────────
function cook(station) {
  if (!gameActive || paused) return;

  const ings   = stationIngredients[station];
  const result = cookIngredients(station, ings);

  animateCook(station, result.success);

  if (result.success) {
    const bonus = mysteryUsed ? 5 : 0;
    score += result.score + bonus;
    platedDishes.push(result);
    showPlatedDish(result);
  } else {
    score = Math.max(0, score + result.score);
  }

  document.getElementById("score-val").textContent = score;

  // Clear the station, remove used ingredients permanently
  const usedIds = ings.map(i => i.id);
  stationIngredients[station] = [];
  availableIngredients = availableIngredients.filter(i => !usedIds.includes(i.id));

  renderStations();
  renderTray();
  detectHint();
}

/**
 * Core cooking function — sorts ingredients, matches recipe.
 * Only burns if recipe is not found.
 */
function cookIngredients(station, ingredients) {
  if (ingredients.length < 2) {
    return { success: false, dish: "Not enough ingredients", emoji: "🤷", score: 0 };
  }

  const key = ingredients.map(i => i.name).sort().join("-");

  if (RECIPES[key] && RECIPES[key].station === station) {
    return {
      success: true,
      dish:    RECIPES[key].result,
      emoji:   RECIPES[key].emoji,
      score:   RECIPES[key].points
    };
  }

  return {
    success: false,
    dish:    "Burnt Mess",
    emoji:   "💨",
    score:   -5
  };
}

function showPlatedDish(result) {
  const ps = document.getElementById("plate-slots");
  const empty = ps.querySelector(".plate-empty");
  if (empty) empty.remove();

  const chip = document.createElement("div");
  chip.className   = "plated-chip";
  chip.textContent = result.emoji + " " + result.dish;
  ps.appendChild(chip);
}

// ─── HINT DETECTION ───────────────────────────────────
function detectHint() {
  const freeNames = availableIngredients.filter(i => !i.used).map(i => i.name);

  for (const key in HINTS) {
    const parts = key.split("-");
    if (parts.every(p => freeNames.includes(p))) {
      document.getElementById("hint-box").textContent = HINTS[key];
      return;
    }
  }
  document.getElementById("hint-box").textContent =
    "Experiment! Mix ingredients and find a recipe.";
}

// ─── ANIMATIONS ───────────────────────────────────────
function animateCook(station, success) {
  const stEl     = document.getElementById(station + "-station");
  const gameEl   = document.getElementById("game");
  const stRect   = stEl.getBoundingClientRect();
  const gameRect = gameEl.getBoundingClientRect();

  const x = stRect.left - gameRect.left + stRect.width  / 2;
  const y = stRect.top  - gameRect.top  + stRect.height / 2;

  const fx = document.createElement("div");
  fx.className   = success ? "sparkle-fx" : "smoke-fx";
  fx.textContent = success ? "✨" : "💨";
  fx.style.left  = x + "px";
  fx.style.top   = y + "px";

  gameEl.appendChild(fx);
  setTimeout(() => fx.remove(), 900);
}

// ─── END GAME ─────────────────────────────────────────
function endGame() {
  gameActive = false;

  const timeBonus  = Math.max(0, timeLeft);
  const finalScore = score + timeBonus;

  const judge    = JUDGES[Math.floor(Math.random() * JUDGES.length)];
  const positive = finalScore > 15;
  const quotes   = judge[positive ? "good" : "bad"];
  const quote    = quotes[Math.floor(Math.random() * quotes.length)];

  const lastDish = platedDishes[platedDishes.length - 1];

  document.getElementById("result-icon").textContent  = lastDish ? lastDish.emoji : "😔";
  document.getElementById("result-dish").textContent  = lastDish ? lastDish.dish  : "No Dish Made";
  document.getElementById("result-pts").textContent   =
    "Final Score: " + finalScore + " pts" +
    (timeBonus > 0 ? " (+" + timeBonus + " time bonus)" : "");
  document.getElementById("judge-name").textContent   = judge.name + " says...";
  document.getElementById("judge-quote").textContent  = "\u201C" + quote + "\u201D";

  document.getElementById("result-overlay").className = "show";
}
