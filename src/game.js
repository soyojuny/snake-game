import {
  DIRECTIONS,
  GRID_HEIGHT,
  GRID_WIDTH,
  createGameState,
  restartGame,
  stepGame
} from "./snakeLogic.js";

const TICK_MS = 140;
const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const stateElement = document.querySelector("#state");
const overlayElement = document.querySelector("#overlay");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const controlButtons = Array.from(document.querySelectorAll("[data-direction]"));

let gameState = createGameState({ width: GRID_WIDTH, height: GRID_HEIGHT });
let queuedDirection = null;
let loopHandle = null;
let isPaused = true;

function directionFromInput(value) {
  switch (value) {
    case "ArrowUp":
    case "w":
    case "W":
    case "up":
      return DIRECTIONS.up;
    case "ArrowDown":
    case "s":
    case "S":
    case "down":
      return DIRECTIONS.down;
    case "ArrowLeft":
    case "a":
    case "A":
    case "left":
      return DIRECTIONS.left;
    case "ArrowRight":
    case "d":
    case "D":
    case "right":
      return DIRECTIONS.right;
    default:
      return null;
  }
}

function setOverlay(message) {
  overlayElement.textContent = message;
  overlayElement.classList.toggle("hidden", message.length === 0);
}

function updateStatus() {
  scoreElement.textContent = String(gameState.score);

  if (gameState.status === "game-over") {
    stateElement.textContent = "Game over";
    pauseButton.textContent = "Pause";
    setOverlay("Game over. Press Restart to try again.");
    return;
  }

  if (gameState.status === "won") {
    stateElement.textContent = "Cleared";
    pauseButton.textContent = "Pause";
    setOverlay("Board cleared. Press Restart to play again.");
    return;
  }

  if (isPaused) {
    stateElement.textContent = gameState.status === "idle" ? "Ready" : "Paused";
    pauseButton.textContent = "Resume";
    setOverlay(gameState.status === "idle" ? "Press any arrow key or WASD to start" : "Paused");
    return;
  }

  stateElement.textContent = "Running";
  pauseButton.textContent = "Pause";
  setOverlay("");
}

function renderBoard() {
  const snakeCells = new Map(gameState.snake.map((segment, index) => [`${segment.x},${segment.y}`, index]));
  const foodKey = gameState.food ? `${gameState.food.x},${gameState.food.y}` : null;
  const cells = [];

  for (let y = 0; y < gameState.height; y += 1) {
    for (let x = 0; x < gameState.width; x += 1) {
      const key = `${x},${y}`;
      const classes = ["cell"];

      if (snakeCells.has(key)) {
        classes.push("snake");
        if (snakeCells.get(key) === 0) {
          classes.push("head");
        }
      } else if (foodKey === key) {
        classes.push("food");
      }

      cells.push(`<div class="${classes.join(" ")}" role="gridcell" aria-label="${x},${y}"></div>`);
    }
  }

  boardElement.innerHTML = cells.join("");
  updateStatus();
}

function tick() {
  if (isPaused || gameState.status === "game-over" || gameState.status === "won") {
    return;
  }

  gameState = stepGame(gameState, { requestedDirection: queuedDirection });
  queuedDirection = null;
  renderBoard();
}

function ensureLoop() {
  if (loopHandle !== null) {
    return;
  }

  loopHandle = window.setInterval(tick, TICK_MS);
}

function startGameIfNeeded() {
  ensureLoop();
  if (gameState.status === "idle") {
    gameState = { ...gameState, status: "running" };
  }
  isPaused = false;
}

function handleDirectionInput(value) {
  const direction = directionFromInput(value);

  if (!direction || gameState.status === "game-over" || gameState.status === "won") {
    return;
  }

  queuedDirection = direction;
  startGameIfNeeded();
  renderBoard();
}

function togglePause() {
  if (gameState.status === "game-over" || gameState.status === "won") {
    return;
  }

  ensureLoop();

  if (gameState.status === "idle") {
    isPaused = false;
    gameState = { ...gameState, status: "running" };
  } else {
    isPaused = !isPaused;
  }

  renderBoard();
}

function resetGame() {
  gameState = restartGame({ width: GRID_WIDTH, height: GRID_HEIGHT });
  queuedDirection = null;
  isPaused = true;
  renderBoard();
}

window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "W", "a", "A", "s", "S", "d", "D"].includes(event.key)) {
    event.preventDefault();
    handleDirectionInput(event.key);
    return;
  }

  if (event.key === " ") {
    event.preventDefault();
    togglePause();
  }
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    handleDirectionInput(button.dataset.direction);
  });
});

restartButton.addEventListener("click", resetGame);
pauseButton.addEventListener("click", togglePause);

renderBoard();
