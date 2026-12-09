
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const player = { x: 450, y: 450, radius: 15, speed: 4 };
const keys = {};

let currentLevel = 1;
let unlockedLevel = 1;
let waterLevel = 50;
let score = 0;
let totalScore = 0;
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

  if (animationId !== null) cancelAnimationFrame(animationId);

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

    if (h.x < h.r || h.x > canvas.width - h.r) h.speed *= -1;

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
    totalScore += score;
    unlockedLevel = Math.max(unlockedLevel, Math.min(5, currentLevel + 1));
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#d8f3dc");
  gradient.addColorStop(1, "#74c69d");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#6bb9df";
  ctx.fillRect(0, canvas.height - waterLevel * 4, canvas.width, waterLevel * 4);

  ctx.fillStyle = "rgba(255,255,255,0.25)";
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(i * 125 + 30, canvas.height - 40, 12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();

  ctx.fillStyle = "#173f2b";
  ctx.font = "bold 22px Arial";
  ctx.fillText("WETLAND KEEPER", 20, 30);

  ctx.font = "16px Arial";
  ctx.fillText("Level: " + currentLevel + "/5", 20, 60);
  ctx.fillText("Score: " + score, 20, 85);
  ctx.fillText("Water: " + waterLevel + "%", 20, 110);
  ctx.fillText("Move: WASD / Arrows | Water: Q / E | Pause: P", 20, 135);

  animals.forEach(a => {
    const safe = waterLevel >= a.min && waterLevel <= a.max;

    ctx.font = "30px Arial";
    ctx.fillText(a.emoji, a.x, a.y);

    ctx.font = "12px Arial";
    ctx.fillStyle = safe ? "#126b32" : "#a52323";
    ctx.fillText(safe ? "SAFE" : "AT RISK", a.x - 15, a.y + 15);
  });

  hazards.forEach(h => {
    ctx.beginPath();
    ctx.fillStyle = "#55352a";
    ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.fillText("!", h.x - 3, h.y + 4);
  });

  ctx.beginPath();
  ctx.fillStyle = "#ffcf33";
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#604600";
  ctx.stroke();

  if (paused || gameOver || gameWon) {
    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = gameWon ? "#a8ffb0" : "white";
    ctx.font = "bold 36px Arial";

    let message = "PAUSED";
    if (gameOver) message = "GAME OVER";
    if (gameWon) {
      message = currentLevel === 5 ? "WETLAND SAVED!" : "LEVEL COMPLETED!";
    }

    ctx.fillText(message, canvas.width / 2, canvas.height / 2 - 25);

    ctx.fillStyle = "white";
    ctx.font = "19px Arial";

    let detail = "Press P to resume";
    if (gameOver) detail = "Click Restart to try again";
    if (gameWon) {
      detail = currentLevel === 5
        ? "Congratulations! You completed all 5 levels!"
        : "The next level is now unlocked!";
    }

    ctx.fillText(detail, canvas.width / 2, canvas.height / 2 + 25);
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
