
"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const gameArea = document.getElementById("gameArea");
const instructions = document.getElementById("instructions");

const player = { x: 80, y: 150, speed: 4, size: 30 };

const water = { level: 300, min: 180, max: 460, speed: 3 };

const animals = [
    { x: 180, y: 250, emoji: "🐦", min: 180, max: 330 },
    { x: 380, y: 350, emoji: "🐟", min: 280, max: 460 },
    { x: 580, y: 270, emoji: "🐸", min: 230, max: 400 },
    { x: 750, y: 400, emoji: "🦆", min: 250, max: 430 }
];

const hazards = [
    { x: 300, y: 190, radius: 18, speed: 2 },
    { x: 550, y: 320, radius: 18, speed: -2.5 },
    { x: 720, y: 150, radius: 18, speed: 1.8 }
];

const keys = {};
let gameRunning = false;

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
    player.y = 150;
    water.level = 300;

    hazards[0].x = 300;
    hazards[0].speed = 2;
    hazards[1].x = 550;
    hazards[1].speed = -2.5;
    hazards[2].x = 720;
    hazards[2].speed = 1.8;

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

function updateHazards() {
    hazards.forEach(hazard => {
        hazard.x += hazard.speed;

        if (hazard.x < 100 || hazard.x > canvas.width - 30) {
            hazard.speed *= -1;
        }
    });
}

function drawHazards() {
    hazards.forEach(hazard => {
        ctx.fillStyle = "#6b3030";
        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ff8c42";
        ctx.font = "19px Arial";
        ctx.fillText("!", hazard.x - 4, hazard.y + 7);
    });
}

function checkHazardCollision() {
    return hazards.some(hazard => {
        const dx = player.x + 15 - hazard.x;
        const dy = player.y + 15 - hazard.y;

        return Math.sqrt(dx * dx + dy * dy) <
            hazard.radius + 15;
    });
}

function drawGame() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#a5d6a7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    updatePlayer();
    updateWater();
    updateHazards();

    ctx.fillStyle = "#2389a8";
    ctx.fillRect(0, water.level, canvas.width, canvas.height - water.level);

    const safeCount = drawAnimals();

    drawHazards();

    ctx.fillStyle = "#f4d35e";
    ctx.beginPath();
    ctx.arc(player.x + 15, player.y + 15, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#103b2b";
    ctx.font = "bold 18px Arial";
    ctx.fillText("LEVEL 4 - DYNAMIC HAZARDS", 20, 30);
    ctx.fillText("Protected Species: " + safeCount + " / 4", 20, 60);
    ctx.fillText("Water Level: " + water.level, 20, 90);

    if (checkHazardCollision()) {
        gameRunning = false;
        ctx.fillStyle = "rgba(120, 0, 0, 0.9)";
        ctx.fillRect(180, 200, 540, 100);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 28px Arial";
        ctx.fillText("POLLUTION HAZARD HIT!", 270, 260);
        return;
    }

    if (safeCount === animals.length) {
        gameRunning = false;

        ctx.fillStyle = "rgba(20, 83, 45, 0.95)";
        ctx.fillRect(180, 200, 540, 100);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 28px Arial";
        ctx.fillText("LEVEL 4 COMPLETED!", 290, 260);
        return;
    }

    requestAnimationFrame(drawGame);
}

console.log("Wetland Keeper - Level 4 Ready");
