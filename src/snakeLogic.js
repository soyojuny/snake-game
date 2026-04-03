export const GRID_WIDTH = 16;
export const GRID_HEIGHT = 16;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

export function isOppositeDirection(current, next) {
  return current.x + next.x === 0 && current.y + next.y === 0;
}

export function getNextHead(head, direction) {
  return {
    x: head.x + direction.x,
    y: head.y + direction.y
  };
}

export function placeFood({ width, height, snake, random = Math.random }) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const available = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  const index = Math.min(available.length - 1, Math.floor(random() * available.length));
  return available[index];
}

export function createGameState({
  width = GRID_WIDTH,
  height = GRID_HEIGHT,
  random = Math.random
} = {}) {
  const midX = Math.floor(width / 2);
  const midY = Math.floor(height / 2);
  const snake = [
    { x: midX, y: midY },
    { x: midX - 1, y: midY },
    { x: midX - 2, y: midY }
  ];

  return {
    width,
    height,
    snake,
    direction: DIRECTIONS.right,
    food: placeFood({ width, height, snake, random }),
    score: 0,
    status: "idle"
  };
}

export function restartGame(options) {
  return createGameState(options);
}

export function stepGame(state, { requestedDirection, random = Math.random } = {}) {
  if (state.status === "game-over" || state.status === "won") {
    return state;
  }

  const nextDirection =
    requestedDirection && !isOppositeDirection(state.direction, requestedDirection)
      ? requestedDirection
      : state.direction;
  const nextHead = getNextHead(state.snake[0], nextDirection);
  const ateFood = Boolean(state.food) && nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);
  const collisionWithSelf = bodyToCheck.some(
    (segment) => segment.x === nextHead.x && segment.y === nextHead.y
  );
  const collisionWithWall =
    nextHead.x < 0 || nextHead.x >= state.width || nextHead.y < 0 || nextHead.y >= state.height;

  if (collisionWithWall || collisionWithSelf) {
    return {
      ...state,
      direction: nextDirection,
      status: "game-over"
    };
  }

  const snake = [nextHead, ...state.snake];

  if (!ateFood) {
    snake.pop();
  }

  const food = ateFood ? placeFood({ width: state.width, height: state.height, snake, random }) : state.food;
  const status = food === null ? "won" : "running";

  return {
    ...state,
    snake,
    direction: nextDirection,
    food,
    score: ateFood ? state.score + 1 : state.score,
    status
  };
}
