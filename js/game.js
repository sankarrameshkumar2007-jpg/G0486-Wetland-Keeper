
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
    speed: 4,
    color: "#f4d35e"
};

const keys = {};

let gameRunning = false;

document.getElementById("startButton").addEventListener("click", () => {
    menu.classList.add("hidden");
    gameArea.classList.remove("hidden");
    player.x = 100;
    player.y = 350;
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

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(event.key.toLowerCase())) {
        event.preventDefault();
    }
});

window.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

function updatePlayer() {
    if (keys["arrowup"] || keys["w"]) {
        player.y -= player.speed;
    }

    if (keys["arrowdown"] || keys["s"]) {
        player.y += player.speed;
    }

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
    }

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
}

function drawGame() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#79b8a0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#398b75";
    ctx.fillRect(0, 300, canvas.width, 220);

    ctx.fillStyle = "#f4d35e";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 17, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#173b25";
    ctx.font = "18px Arial";
    ctx.fillText("Use WASD or Arrow Keys to move", 20, 30);

    updatePlayer();

    requestAnimationFrame(drawGame);
}

function initializeGame() {
    console.log("Wetland Keeper initialized.");
    console.log("Total levels:", GAME_CONFIG.totalLevels);
}

initializeGame();
