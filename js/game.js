
"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const gameArea = document.getElementById("gameArea");
const instructions = document.getElementById("instructions");

const player = { x: 80, y: 180, speed: 4, size: 30 };

const water = { level: 300, min: 180, max: 460, speed: 3 };

const animals = [
    { x: 250, y: 260, emoji: "🐦", min: 180, max: 330 },
    { x: 450, y: 380, emoji: "🐟", min: 280, max: 460 },
    { x: 650, y: 300, emoji: "🐸", min: 230, max: 400 }
];

const obstacles = [
    { x: 300, y: 160, width: 45, height: 45, speed: 2 },
    { x: 550, y: 220, width: 45, height: 45, speed: -2 }
];

const keys = {};
let gameRunning = false;
let levelComplete = false;

document.getElementById("startButton").addEventListener("click", startLevel);

document.getElementById("instructionsButton").addEventListener("click", () => {
    instructions.classList.remove("hidden");
});

document.getElementById("closeInstructions").addEventListener("click", () => {
    instructions.classList.add("hidden");
});

document.getElementById("backButton").addEventListener("click", () => {
    gameRunning = false;
    gameArea.classList.add("hidden");
    menu.classList.remove("hidden");
});

window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

function startLevel() {
    menu.classList.add("hidden");
    gameArea.classList.remove("hidden");

    player.x = 80;
    player.y = 180;
    water.level = 300;

    obstacles[0].x = 300;
    obstacles[0].speed = 2;
    obstacles[1].x = 550;
    obstacles[1].speed = -2;

    levelComplete = false;
    gameRunning = true;

    drawGame();
}

function updatePlayer() {
    if (keys["w"] || keys["arrowup"]) player.y -= player.speed;
    if (keys["s"] || keys["arrowdown"]) player.y += player.speed;
    if (keys["a"] || keys["arrowleft"]) player.x -= player.speed;
    if (keys["d"] || keys["arrowright"]) player.x += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
    player.y = Math.max(110, Math.min(canvas.height - player.size, player.y));
}

function updateWater() {
    if (keys["q"]) water.level -= water.speed;
    if (keys["e"]) water.level += water.speed;

    water.level = Math.max(water.min, Math.min(water.max, water.level));
}

function drawAnimals() {
    let safeCount = 0;

    animals.forEach(animal => {
        const safe = water.level >= animal.min && water.level <= animal.max;

        if (safe) safeCount++;

        ctx.font = "30px Arial";
        ctx.fillText(animal.emoji, animal.x, animal.y);

        ctx.font = "13px Arial";
        ctx.fillStyle = safe ? "#14532d" : "#b91c1c";
        ctx.fillText(safe ? "SAFE" : "AT RISK", animal.x - 5, animal.y + 16);
    });

    return safeCount;
}

function updateObstacles() {
    obstacles.forEach(obstacle => {
        obstacle.x += obstacle.speed;

        if (obstacle.x < 150 || obstacle.x > canvas.width - 100) {
            obstacle.speed *= -1;
        }
    });
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = "#8b4513";
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

        ctx.fillStyle = "#f4a261";
        ctx.fillRect(obstacle.x + 8, obstacle.y + 8, 29, 29);
    });
}

function checkCollision() {
    return obstacles.some(obstacle =>
        player.x < obstacle.x + obstacle.width &&
        player.x + player.size > obstacle.x &&
        player.y < obstacle.y + obstacle.height &&
        player.y + player.size > obstacle.y
    );
}

function drawGame() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#a5d6a7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    updatePlayer();
    updateWater();
    updateObstacles();

    ctx.fillStyle = "#2389a8";
    ctx.fillRect(0, water.level, canvas.width, canvas.height - water.level);

    const safeCount = drawAnimals();

    drawObstacles();

    ctx.fillStyle = "#f4d35e";
    ctx.beginPath();
    ctx.arc(player.x + 15, player.y + 15, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#103b2b";
    ctx.font = "bold 18px Arial";
    ctx.fillText("LEVEL 2 - OBSTACLE CHALLENGE", 20, 30);
    ctx.fillText("Protected Animals: " + safeCount + " / 3", 20, 60);
    ctx.font = "15px Arial";
    ctx.fillText("WASD: Move | Q/E: Water | Avoid Brown Obstacles", 20, 90);

    if (checkCollision()) {
        gameRunning = false;
        ctx.fillStyle = "#8b0000";
        ctx.fillRect(200, 190, 500, 100);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 28px Arial";
        ctx.fillText("OBSTACLE HIT! TRY AGAIN", 265, 250);
        return;
    }

    if (safeCount === animals.length) {
        gameRunning = false;
        ctx.fillStyle = "#14532d";
        ctx.fillRect(200, 190, 500, 100);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 28px Arial";
        ctx.fillText("LEVEL 2 COMPLETED!", 280, 250);
        return;
    }

    requestAnimationFrame(drawGame);
}

console.log("Wetland Keeper - Level 2 Ready");
