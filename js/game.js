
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
    width: 35,
    height: 35,
    speed: 4
};

const water = {
    level: 300,
    min: 180,
    max: 460,
    speed: 3
};

const keys = {};
let gameRunning = false;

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

window.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

function updatePlayer() {
    if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
    if (keys["arrowdown"] || keys["s"]) player.y += player.speed;
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
}

function updateWater() {
    if (keys["q"]) water.level -= water.speed;
    if (keys["e"]) water.level += water.speed;

    water.level = Math.max(water.min, Math.min(water.max, water.level));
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

    ctx.fillStyle = "#f4d35e";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 17, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#173b25";
    ctx.font = "18px Arial";
    ctx.fillText("WASD / Arrow Keys: Move", 20, 30);
    ctx.fillText("Q: Lower Water | E: Raise Water", 20, 55);
    ctx.fillText("Water Level: " + Math.round((water.level / canvas.height) * 100) + "%", 20, 80);

    requestAnimationFrame(drawGame);
}

console.log("Wetland Keeper - Water Management Ready");
