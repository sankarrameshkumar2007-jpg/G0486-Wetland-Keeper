
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const player = { x: 450, y: 450, radius: 15, speed: 4 };
let waterLevel = 50;
let score = 0;
let gameOver = false;
let gameWon = false;
let running = false;

const animals = [
  { x: 150, y: 150, emoji: "🐦", min: 35, max: 75 },
  { x: 350, y: 220, emoji: "🐟", min: 55, max: 90 },
  { x: 600, y: 160, emoji: "🐸", min: 40, max: 80 },
  { x: 780, y: 280, emoji: "🦆", min: 30, max: 70 }
];

const hazards = [
  { x: 100, y: 330, r: 20, speed: 3 },
  { x: 350, y: 100, r: 18, speed: -3.5 },
  { x: 650, y: 350, r: 22, speed: 4 },
  { x: 800, y: 200, r: 18, speed: -3.2 }
];

const keys = {};

document.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === "q") {
    waterLevel = Math.max(0, waterLevel - 5);
  }
  if (e.key.toLowerCase() === "e") {
    waterLevel = Math.min(100, waterLevel + 5);
  }
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

function startGame() {
  player.x = 450;
  player.y = 450;
  waterLevel = 50;
  score = 0;
  gameOver = false;
  gameWon = false;
  running = true;

  hazards[0].x = 100;
  hazards[1].x = 350;
  hazards[2].x = 650;
  hazards[3].x = 800;

  requestAnimationFrame(gameLoop);
}

function update() {
  if (!running || gameOver || gameWon) return;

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

    const dx = player.x - h.x;
    const dy = player.y - h.y;

    if (Math.hypot(dx, dy) < player.radius + h.r) {
      gameOver = true;
    }
  });

  const protectedAnimals = animals.filter(a =>
    waterLevel >= a.min && waterLevel <= a.max
  ).length;

  score = protectedAnimals * 100;

  if (protectedAnimals === animals.length) {
    gameWon = true;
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
  ctx.fillText("LEVEL 5 - FINAL WETLAND CHALLENGE", 20, 30);

  ctx.font = "16px Arial";
  ctx.fillText("Score: " + score, 20, 60);
  ctx.fillText("Water: " + waterLevel + "%", 20, 85);
  ctx.fillText("Protect all 4 species. Avoid pollution!", 20, 110);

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
    ctx.font = "18px Arial";
    ctx.fillText("☣️", h.x - 10, h.y + 6);
  });

  ctx.beginPath();
  ctx.fillStyle = "#ffcf33";
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#604600";
  ctx.stroke();

  if (gameOver || gameWon) {
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "bold 36px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
      gameWon ? "ALL SPECIES PROTECTED!" : "POLLUTION HIT!",
      canvas.width / 2,
      canvas.height / 2
    );

    ctx.font = "20px Arial";
    ctx.fillText(
      gameWon ? "You completed Level 5!" : "Try again!",
      canvas.width / 2,
      canvas.height / 2 + 40
    );
    ctx.textAlign = "left";
  }
}

function gameLoop() {
  update();
  draw();

  if (running && !gameOver && !gameWon) {
    requestAnimationFrame(gameLoop);
  }
}

const startButton = document.getElementById("startButton");
if (startButton) {
  startButton.addEventListener("click", startGame);
}

const restartButton = document.getElementById("restartButton");
if (restartButton) {
  restartButton.addEventListener("click", startGame);
}

draw();
