
const canvas = document.getElementById("gameCanvas");
const ctx = canvas?.getContext("2d");

if (!canvas || !ctx) {
  throw new Error("Cannot find gameCanvas. Check index.html.");
}

const player = { x: 450, y: 450, radius: 15, speed: 4 };
const keys = {};

let currentLevel = 1;
let unlockedLevel = 1;
let waterLevel = 20;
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

const menuScreen = document.getElementById("menuScreen");
const gameArea = document.getElementById("gameArea");

function showMenu() {
  running = false;
  paused = false;

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (menuScreen) menuScreen.style.display = "block";
  if (gameArea) gameArea.style.display = "none";

  updateLevelButtons();
}

function showGame() {
  if (menuScreen) menuScreen.style.display = "none";
  if (gameArea) gameArea.style.display = "block";
}

function updateLevelButtons() {
  for (let level = 1; level <= 5; level++) {
    const button = document.getElementById("level" + level + "Button");

    if (button) {
      const unlocked = level <= unlockedLevel;
      button.disabled = !unlocked;
      button.textContent = unlocked
        ? "Level " + level
        : "Level " + level + " 🔒";
    }
  }
}

function createLevel() {
  const config = settings[currentLevel - 1];

  animals = Array.from({ length: config.count }, (_, i) => ({
    x: 130 + i * (620 / Math.max(1, config.count - 1)),
    y: 180 + (i % 2) * 100,
    emoji: ["🐦", "🐟", "🐸", "🦆"][i],
    min: 35 + i * 5,
    max: 80 + (i % 2) * 5
  }));

  hazards = Array.from({ length: config.hazards }, (_, i) => ({
    x: 120 + i * 170,
    y: 330 + (i % 2) * 50,
    radius: 18,
    speed: config.speed * (i % 2 === 0 ? 1 : -1)
  }));
}

function startLevel(level) {
  if (level < 1 || level > 5 || level > unlockedLevel) return;

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  currentLevel = level;
  player.x = 450;
  player.y = 450;
  waterLevel = 20;
  score = 0;
  gameOver = false;
  gameWon = false;
  paused = false;
  running = true;

  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

  createLevel();
  showGame();
  updateLevelButtons();

  animationId = requestAnimationFrame(gameLoop);
}

function togglePause() {
  if (!running || gameOver || gameWon) return;

  paused = !paused;

  if (paused) {
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    draw();
  } else {
    animationId = requestAnimationFrame(gameLoop);
  }
}

document.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
      .includes(key)
  ) {
    event.preventDefault();
  }

  keys[key] = true;

  if (!running || paused || gameOver || gameWon) return;

  if (key === "q") {
    waterLevel = Math.max(0, waterLevel - 5);
    draw();
  }

  if (key === "e") {
    waterLevel = Math.min(100, waterLevel + 5);
    draw();
  }

  if (key === "p") togglePause();
});

document.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

function update() {
  if (!running || paused || gameOver || gameWon) return;

  if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
  if (keys["arrowright"] || keys["d"]) player.x += player.speed;
  if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
  if (keys["arrowdown"] || keys["s"]) player.y += player.speed;

  player.x = Math.max(15, Math.min(canvas.width - 15, player.x));
  player.y = Math.max(15, Math.min(canvas.height - 15, player.y));

  hazards.forEach(hazard => {
    hazard.x += hazard.speed;

    if (
      hazard.x < hazard.radius ||
      hazard.x > canvas.width - hazard.radius
    ) {
      hazard.speed *= -1;
    }

    const distance = Math.hypot(
      player.x - hazard.x,
      player.y - hazard.y
    );

    if (distance < player.radius + hazard.radius) {
      gameOver = true;
    }
  });

  const safeCount = animals.filter(animal =>
    waterLevel >= animal.min && waterLevel <= animal.max
  ).length;

  score = safeCount * 100;

  if (safeCount === animals.length) {
    gameWon = true;
    unlockedLevel = Math.max(
      unlockedLevel,
      Math.min(5, currentLevel + 1)
    );
    updateLevelButtons();
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#d8f3dc");
  gradient.addColorStop(1, "#74c69d");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const waterHeight = waterLevel * 4;

  ctx.fillStyle = "#6bb9df";
  ctx.fillRect(
    0,
    canvas.height - waterHeight,
    canvas.width,
    waterHeight
  );

  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 2;

  for (let i = 0; i < 8; i++) {
    const x = i * 125 + 30;
    const y = canvas.height - 35;

    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();

  ctx.fillStyle = "#173f2b";
  ctx.font = "bold 22px Arial";
  ctx.fillText("WETLAND KEEPER", 20, 30);

  const safeCount = animals.filter(animal =>
    waterLevel >= animal.min && waterLevel <= animal.max
  ).length;

  ctx.font = "16px Arial";
  ctx.fillText("Level: " + currentLevel + "/5", 20, 60);
  ctx.fillText("Score: " + score, 20, 85);
  ctx.fillText("Water: " + waterLevel + "%", 20, 110);
  ctx.fillText("Protected: " + safeCount + "/" + animals.length, 20, 135);

  animals.forEach(animal => {
    const safe =
      waterLevel >= animal.min && waterLevel <= animal.max;

    ctx.font = "30px Arial";
    ctx.fillStyle = "#173f2b";
    ctx.fillText(animal.emoji, animal.x, animal.y);

    ctx.font = "12px Arial";
    ctx.fillStyle = safe ? "#126b32" : "#a52323";
    ctx.fillText(
      safe ? "SAFE" : "AT RISK",
      animal.x - 15,
      animal.y + 15
    );
  });

  hazards.forEach(hazard => {
    ctx.beginPath();
    ctx.fillStyle = "#55352a";
    ctx.arc(
      hazard.x,
      hazard.y,
      hazard.radius,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "bold 14px Arial";
    ctx.fillText("!", hazard.x - 4, hazard.y + 5);
  });

  ctx.beginPath();
  ctx.fillStyle = "#ffcf33";
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#604600";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (paused || gameOver || gameWon) {
    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = gameWon ? "#a8ffb0" : "#ffffff";
    ctx.font = "bold 36px Arial";

    let message = "PAUSED";

    if (gameOver) message = "GAME OVER";
    if (gameWon) {
      message = currentLevel === 5
        ? "WETLAND SAVED!"
        : "LEVEL COMPLETED!";
    }

    ctx.fillText(message, canvas.width / 2, canvas.height / 2 - 25);

    ctx.font = "18px Arial";
    ctx.fillStyle = "white";

    let detail = "Press P to resume";

    if (gameOver) detail = "Click Restart Level to try again";

    if (gameWon) {
      detail = currentLevel === 5
        ? "Congratulations! All five levels completed!"
        : "Click Next Level to continue!";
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

document.getElementById("startButton")
  ?.addEventListener("click", () => startLevel(1));

document.getElementById("restartButton")
  ?.addEventListener("click", () => startLevel(currentLevel));

document.getElementById("pauseButton")
  ?.addEventListener("click", togglePause);

document.getElementById("nextLevelButton")
  ?.addEventListener("click", () => {
    if (gameWon && currentLevel < 5) {
      startLevel(currentLevel + 1);
    }
  });

document.getElementById("menuButton")
  ?.addEventListener("click", showMenu);

for (let level = 1; level <= 5; level++) {
  document.getElementById("level" + level + "Button")
    ?.addEventListener("click", () => startLevel(level));
}

showMenu();
draw();
