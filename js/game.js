
"use strict";

const GAME_CONFIG = {
    totalLevels: 5,
    currentLevel: 1
};

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const gameArea = document.getElementById("gameArea");
const instructions = document.getElementById("instructions");

const player = {
    x: 100,
    y: 350,
    speed: 4
};

const water = {
    level: 300,
    min: 180,
    max: 460,
    speed: 3
};

const wildlife = [
    { x: 250, y: 220, type: "🐦", safeMin: 180, safeMax: 330, endangered: false },
    { x: 450, y: 360, type: "🐟", safeMin: 280, safeMax: 460, endangered: false },
    { x: 650, y: 250, type: "🐸", safeMin: 230, safeMax: 400, endangered: false }
];

const keys = {};
let gameRunning = false;
let protectedCount = 0;

document.getElementById("startButton").addEventListener("click", () => {
    menu.classList.add("hidden");
    gameArea.classList.remove("hidden");
    gameRunning = true;
    drawGame();
});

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

function updatePlayer() {
    if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
    if (keys["arrowdown"] || keys["s"]) player.y += player.speed;
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - 35, player.x));
    player.y = Math.max(0, Math.min(canvas.height - 35, player.y));
}

function updateWater() {
    if (keys["q"]) water.level -= water.speed;
    if (keys["e"]) water.level += water.speed;

    water.level = Math.max(water.min, Math.min(water.max, water.level));
}

function drawWildlife() {
    protectedCount = 0;
    ctx.font = "30px Arial";

    wildlife.forEach(animal => {
        animal.endangered =
            water.level < animal.safeMin ||
            water.level > animal.safeMax;

        if (!animal.endangered) protectedCount++;

        ctx.fillText(animal.type, animal.x, animal.y);

        ctx.fillStyle = animal.endangered ? "#c62828" : "#176b36";
        ctx.font = "13px Arial";
        ctx.fillText(
            animal.endangered ? "AT RISK!" : "SAFE",
            animal.x - 5,
            animal.y + 15
        );

        ctx.font = "30px Arial";
    });
}

function drawGame() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#a5d6a7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    updateWater();
    updatePlayer();

    ctx.fillStyle = "#2389a8";
    ctx.fillRect(0, water.level, canvas.width, canvas.height - water.level);

    drawWildlife();

    ctx.fillStyle = "#f4d35e";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 17, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#173b25";
    ctx.font = "18px Arial";
    ctx.fillText("Move: WASD / Arrow Keys", 20, 30);
    ctx.fillText("Water: Q Lower | E Raise", 20, 55);
    ctx.fillText("Protected Species: " + protectedCount + " / " + wildlife.length, 20, 80);

    requestAnimationFrame(drawGame);
}

console.log("Wetland Keeper - Species Protection Ready");
