
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

if (!canvas || !ctx) {
  throw new Error("Game canvas not found. Check index.html.");
}

const player = { x: 450, y: 450, radius: 15, speed: 4 };
const keys = {};

let currentLevel = 1;
let unlockedLevel = 1;
let waterLevel = 50;
let score = 0;
let gameOver = false;
let gameWon = false;
let paused = false;
let running = false;
let animationId = null;

const settings = [
  { count: 3, hazards: 0, speed: 0 },
  { count: 3, hazards: 2, speed: 2 },
  { count: 4, hazards: 2, speed: 2.5 },
  { count: 4, hazards: 3, speed: 3 },
  { count: 4, hazards: 4, speed: 3.5 }
];

let animals = [];
let hazards = [];

function createLevel() {
  const level = settings[currentLevel - 1];

  animals = Array.from({ length: level.count }, (_, i) => ({
    x: 130 + i * (620 / Math.max(1, level.count - 1)),
    y: 150 + (i % 2) * 100,
    emoji: ["🐦", "🐟", "🐸", "🦆"][i],
    min: 35 + i * 5,
    max: 80 + (i % 2) * 5
  }));

  hazards = Array.from({ length: level.hazards }, (_, i) => ({
    x: 120 + i * 170,
    y: 320 + (i % 2) * 50,
    r: 18,
    speed: level.speed * (i % 2 === 0 ? 1 : -1)
  }));
}

document.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    e.preventDefault();
  }

  keys[key] = true;

  if (key === "q" && running && !paused && !gameOver && !gameWon) {
    waterLevel = Math.max(0, waterLevel - 5);
  }

  if (key === "e" && running && !paused && !gameOver && !gameWon) {
    waterLevel = Math.min(100, waterLevel + 5);
  }

  if (key === "p") togglePause();
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

function startLevel(level) {
  if (level < 1 || level > unlockedLevel || level > 5) return;

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
  }

  currentLevel = level;
  player.x = 450;
  player.y = 450;
  waterLevel = 50;
  score = 0;
  gameOver = false;
  gameWon = false;
  paused = false;
  running = true;

  Object.keys(keys).forEach(key => keys[key] = false);

  createLevel();
  animationId = requestAnimationFrame(gameLoop);
}

function togglePause() {
  if (!running || gameOver || gameWon) return;

  paused = !paused;

  if (!paused) {
    animationId = requestAnimationFrame(gameLoop);
  } else {
    if (animationId !== null) cancelAnimationFrame(animationId);
    animationId = null;
    draw();
  }
}

function update() {
  if (!running || paused || gameOver || gameWon) return;

  if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
  if (keys["arrowright"] || keys["d"]) player.x += player.speed;
  if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
  if (keys["arrowdown"] || keys["s"]) player.y += player.speed;

  player.x = Math.max(15, Math.min(canvas.width - 15, player.x));
  player.y = Math.max(15, Math.min(canvas.height - 15, player.y));

  hazards.forEach(h => {
    h.x += h.speed;

    if (h.x < h.r || h.x > canvas.width - h.r) {
      h.speed *= -1;
    }

    if (Math.hypot(player.x - h.x, player.y - h.y) < player.radius + h.r) {
      gameOver = true;
    }
  });

  const safeCount = animals.filter(a =>
    waterLevel >= a.min && waterLevel <= a.max
  ).length;

  score = safeCount * 100;

  if (safeCount === animals.length) {
    gameWon = true;
    unlockedLevel = Math.max(unlockedLevel, Math.min(5, currentLevel + 1));
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#b9e6c4";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#6bb9df";
  ctx.fillRect(0, canvas.height - waterLevel * 4, canvas.width, waterLevel * 4);

  ctx.fillStyle = "#173f2b";
  ctx.font = "bold 22px Arial";
  ctx.fillText("WETLAND KEEPER - LEVEL " + currentLevel, 20, 30);

  ctx.font = "16px Arial";
  ctx.fillText("Score: " + score, 20, 60);
  ctx.fillText("Water: " + waterLevel + "%", 20, 85);
  ctx.fillText("Protected: " + animals.filter(a =>
    waterLevel >= a.min && waterLevel <= a.max
  ).length + "/" + animals.length, 20, 110);
  ctx.fillText("Move: WASD / Arrows | Water: Q / E | Pause: P", 20, 135);

  animals.forEach(a => {
    const safe = waterLevel >= a.min && waterLevel <= a.max;

    ctx.font = "30px Arial";
    ctx.fillText(a.emoji, a.x, a.y);

    ctx.font = "12px Arial";
    ctx.fillStyle = safe ? "green" : "red";
    ctx.fillText(safe ? "SAFE" : "AT RISK", a.x - 15, a.y + 15);
  });

  hazards.forEach(h => {
    ctx.beginPath();
    ctx.fillStyle = "#55352a";
    ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.beginPath();
  ctx.fillStyle = "#ffcf33";
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  if (paused || gameOver || gameWon) {
    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "white";
    ctx.font = "bold 36px Arial";

    ctx.fillText(
      paused ? "PAUSED" : gameWon ? "LEVEL COMPLETED!" : "GAME OVER!",
      canvas.width / 2,
      canvas.height / 2
    );

    ctx.font = "18px Arial";
    ctx.fillText(
      paused ? "Press P to resume" :
      gameWon ? "Next level unlocked!" : "Restart to try again",
      canvas.width / 2,
      canvas.height / 2 + 40
    );

    ctx.textAlign = "left";
  }
}

function gameLoop() {
  animationId = null;

  if (!running || paused || gameOver || gameWon) {
    draw();
    return;
  }

  update();
  draw();

  if (!gameOver && !gameWon && !paused) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

const startButton = document.getElementById("startButton");
if (startButton) startButton.addEventListener("click", () => startLevel(1));

const restartButton = document.getElementById("restartButton");
if (restartButton) {
  restartButton.addEventListener("click", () => startLevel(currentLevel));
}

const pauseButton = document.getElementById("pauseButton");
if (pauseButton) pauseButton.addEventListener("click", togglePause);

const nextButton = document.getElementById("nextLevelButton");
if (nextButton) {
  nextButton.addEventListener("click", () => {
    if (gameWon && currentLevel < 5) startLevel(currentLevel + 1);
  });
}

for (let level = 1; level <= 5; level++) {
  const button = document.getElementById("level" + level + "Button");
  if (button) button.addEventListener("click", () => startLevel(level));
}

draw();
