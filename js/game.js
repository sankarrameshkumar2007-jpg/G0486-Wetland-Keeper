
"use strict";

const GAME_CONFIG = {
    totalLevels: 5,
    currentLevel: 1
};

const menu = document.getElementById("menu");
const gameArea = document.getElementById("gameArea");

const startButton = document.getElementById("startButton");
const instructionsButton = document.getElementById("instructionsButton");
const closeInstructions = document.getElementById("closeInstructions");
const backButton = document.getElementById("backButton");
const instructions = document.getElementById("instructions");

startButton.addEventListener("click", () => {
    menu.classList.add("hidden");
    gameArea.classList.remove("hidden");
});

instructionsButton.addEventListener("click", () => {
    instructions.classList.remove("hidden");
});

closeInstructions.addEventListener("click", () => {
    instructions.classList.add("hidden");
});

backButton.addEventListener("click", () => {
    gameArea.classList.add("hidden");
    menu.classList.remove("hidden");
});

function initializeGame() {
    console.log("Wetland Keeper initialized.");
    console.log("Total levels:", GAME_CONFIG.totalLevels);
}

initializeGame();
