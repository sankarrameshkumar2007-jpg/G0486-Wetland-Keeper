
"use strict";

// ========================================
// WETLAND KEEPER - G0486
// PHASE 01: PROJECT INITIALIZATION
// ========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gameMessage = document.getElementById("gameMessage");

const GAME_CONFIG = {
    title: "Wetland Keeper",
    code: "G0486",
    totalLevels: 5,
    width: 900,
    height: 520
};

// Draw the initial wetland environment.
function drawEnvironment() {
    // Sky
    const sky = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    sky.addColorStop(0, "#b9dfc0");
    sky.addColorStop(1, "#e0edc9");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Distant hills
    ctx.fillStyle = "#83b88b";
    ctx.beginPath();
    ctx.ellipse(180, 310, 260, 100, 0, 0, Math.PI * 2);
    ctx.ellipse(720, 300, 300, 110, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wetland water
    const water = ctx.createLinearGradient(
        0, 290, 0, canvas.height
    );

    water.addColorStop(0, "#67b7ad");
    water.addColorStop(1, "#247e80");

    ctx.fillStyle = water;
    ctx.fillRect(0, 335, canvas.width, 185);

    // Water surface
    ctx.fillStyle = "#9bd5bd";
    ctx.fillRect(0, 330, canvas.width, 9);

    // Grass on the left
    ctx.fillStyle = "#376e43";

    for (let i = 0; i < 15; i++) {
        const x = 20 + i * 17;

        ctx.fillRect(x, 280 + (i % 3) * 10, 5, 75);
    }

    // Grass on the right
    for (let i = 0; i < 15; i++) {
        const x = 630 + i * 17;

        ctx.fillRect(x, 280 + (i % 3) * 10, 5, 75);
    }

    // Lily pads
    drawLilyPad(250, 390);
    drawLilyPad(410, 440);
    drawLilyPad(650, 385);

    // Water ripples
    ctx.strokeStyle = "rgba(220, 255, 235, 0.45)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(
            150 + i * 145,
            470 - (i % 2) * 35,
            35,
            7,
            0,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }
}

// Draw a decorative lily pad.
function drawLilyPad(x, y) {
    ctx.fillStyle = "#367d50";

    ctx.beginPath();
    ctx.arc(x, y, 22, 0.3, Math.PI * 1.85);
    ctx.lineTo(x, y);
    ctx.fill();

    ctx.fillStyle = "#a9dc91";
    ctx.beginPath();
    ctx.arc(x - 5, y - 7, 4, 0, Math.PI * 2);
    ctx.fill();
}

// Initial game rendering.
function initializeGame() {
    canvas.width = GAME_CONFIG.width;
    canvas.height = GAME_CONFIG.height;

    drawEnvironment();

    gameMessage.textContent =
        "Wetland environment initialized successfully.";

    console.log("Wetland Keeper initialized.");
    console.log("Game Code:", GAME_CONFIG.code);
    console.log("Total Planned Levels:", GAME_CONFIG.totalLevels);
}

// Start initialization.
initializeGame();
