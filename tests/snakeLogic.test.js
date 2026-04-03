import test from "node:test";
import assert from "node:assert/strict";

import { DIRECTIONS, createGameState, placeFood, stepGame } from "../src/snakeLogic.js";

test("snake moves one cell in the current direction", () => {
  const initial = createGameState({ width: 8, height: 8, random: () => 0 });
  const next = stepGame({ ...initial, status: "running" });

  assert.deepEqual(next.snake[0], { x: initial.snake[0].x + 1, y: initial.snake[0].y });
  assert.equal(next.snake.length, initial.snake.length);
  assert.equal(next.score, 0);
});

test("snake grows and score increments after eating food", () => {
  const state = {
    width: 8,
    height: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    direction: DIRECTIONS.right,
    food: { x: 4, y: 3 },
    score: 0,
    status: "running"
  };
  const next = stepGame(state, { random: () => 0 });

  assert.equal(next.snake.length, 4);
  assert.deepEqual(next.snake[0], { x: 4, y: 3 });
  assert.equal(next.score, 1);
  assert.notDeepEqual(next.food, state.food);
});

test("wall collisions end the game", () => {
  const state = {
    width: 4,
    height: 4,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ],
    direction: DIRECTIONS.right,
    food: { x: 0, y: 0 },
    score: 0,
    status: "running"
  };
  const next = stepGame(state);

  assert.equal(next.status, "game-over");
});

test("self collisions end the game", () => {
  const state = {
    width: 6,
    height: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 }
    ],
    direction: DIRECTIONS.up,
    food: { x: 0, y: 0 },
    score: 0,
    status: "running"
  };
  const next = stepGame(state, { requestedDirection: DIRECTIONS.right });

  assert.equal(next.status, "game-over");
});

test("food placement avoids occupied snake cells deterministically", () => {
  const food = placeFood({
    width: 3,
    height: 2,
    snake: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 2, y: 1 }
    ],
    random: () => 0
  });

  assert.deepEqual(food, { x: 1, y: 1 });
});

test("opposite direction requests are ignored", () => {
  const initial = createGameState({ width: 8, height: 8, random: () => 0 });
  const next = stepGame({ ...initial, status: "running" }, { requestedDirection: DIRECTIONS.left });

  assert.deepEqual(next.direction, DIRECTIONS.right);
  assert.deepEqual(next.snake[0], { x: initial.snake[0].x + 1, y: initial.snake[0].y });
});
