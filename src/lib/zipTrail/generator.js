import { mulberry32, getDailySeed, getRandomSeed } from "./prng.js";

export { getDailySeed, getRandomSeed };

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** All 4 orthogonal neighbours of (r, c) that lie inside the grid. */
function neighbours(r, c, size) {
  const dirs = [
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ];
  return dirs.filter(([nr, nc]) => nr >= 0 && nr < size && nc >= 0 && nc < size);
}

/** Fisher-Yates in-place shuffle using the PRNG. */
function shuffle(arr, rand) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ─── Hamiltonian path via randomised DFS ─────────────────────────────────────

/**
 * Attempt a randomised DFS Hamiltonian path starting at (startR, startC).
 * Returns the path array or null if backtrack limit exceeded.
 *
 * The backtrack limit prevents the DFS from spending too long on difficult
 * grid layouts. The snake-path fallback handles those cases.
 */
function dfsHamiltonian(size, startR, startC, rand) {
  const total = size * size;
  // Limit backtracks to avoid exponential blow-up on larger grids.
  // 5000 is generous for 4×4–6×6; 7×7 falls back to snake quickly.
  const BACKTRACK_LIMIT = 5000;
  let backtracks = 0;

  const visited = Array.from({ length: size }, () => new Array(size).fill(false));
  const path = [];

  function dfs(r, c) {
    if (backtracks > BACKTRACK_LIMIT) return false;

    visited[r][c] = true;
    path.push([r, c]);

    if (path.length === total) return true;

    const nbrs = shuffle(neighbours(r, c, size), rand);
    for (const [nr, nc] of nbrs) {
      if (!visited[nr][nc]) {
        if (dfs(nr, nc)) return true;
        if (backtracks > BACKTRACK_LIMIT) {
          // Unwind without further exploration
          visited[r][c] = false;
          path.pop();
          return false;
        }
      }
    }

    // Backtrack
    backtracks++;
    visited[r][c] = false;
    path.pop();
    return false;
  }

  return dfs(startR, startC) ? path : null;
}

// ─── Snake-path fallback with random segment reversals ───────────────────────

function snakePath(size) {
  const path = [];
  for (let r = 0; r < size; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < size; c++) path.push([r, c]);
    } else {
      for (let c = size - 1; c >= 0; c--) path.push([r, c]);
    }
  }
  return path;
}

/**
 * generateSnakePath(size) — exported for testing.
 * Returns the deterministic snake path for a given grid size without any
 * randomised perturbations. Always identical for the same size.
 */
export function generateSnakePath(size) {
  return snakePath(size);
}

/**
 * Take the snake path and randomly reverse a few interior segments to
 * increase variety while keeping Hamiltonianness.
 * A "segment" here is a contiguous run of cells that starts and ends at
 * cells that remain connected to their path neighbours after reversal.
 */
function perturbSnakePath(path, rand) {
  const p = path.slice();
  const len = p.length;
  // Try ~size reversals of random sub-runs
  const attempts = Math.floor(Math.sqrt(len));
  for (let k = 0; k < attempts; k++) {
    const a = 1 + Math.floor(rand() * (len - 2));
    const b = 1 + Math.floor(rand() * (len - 2));
    if (a === b) continue;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);

    // Reverse p[lo..hi]
    const seg = p.slice(lo, hi + 1).reverse();
    // Validate adjacency at the seam points
    const prevOk = isAdj(p[lo - 1], seg[0]);
    const nextOk = hi + 1 < len ? isAdj(seg[seg.length - 1], p[hi + 1]) : true;
    // Check internal adjacency stays valid after reversal
    let internalOk = true;
    for (let i = 0; i < seg.length - 1; i++) {
      if (!isAdj(seg[i], seg[i + 1])) { internalOk = false; break; }
    }
    if (prevOk && nextOk && internalOk) {
      const original = p.slice(lo, hi + 1);
      p.splice(lo, hi - lo + 1, ...seg);
      if (!isValidHamiltonianPath(p)) {
        // Roll back: restore original segment
        p.splice(lo, hi - lo + 1, ...original);
      }
    }
  }
  return p;
}

function isAdj([r1, c1], [r2, c2]) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

function isValidHamiltonianPath(path) {
  for (let i = 1; i < path.length; i++) {
    const dr = Math.abs(path[i][0] - path[i - 1][0]);
    const dc = Math.abs(path[i][1] - path[i - 1][1]);
    if (dr + dc !== 1) return false;
  }
  return true;
}

// ─── Checkpoint placement ─────────────────────────────────────────────────────

const DIFFICULTY_CHECKPOINTS = { easy: 4, medium: 6, hard: 8 };

function placeCheckpoints(path, numCheckpoints) {
  const len = path.length;
  const k = numCheckpoints;
  // Evenly spaced indices: first, ..., last
  const indices = [];
  for (let i = 0; i < k; i++) {
    indices.push(Math.round((i / (k - 1)) * (len - 1)));
  }
  return indices; // indices into path array
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * generatePuzzle(size, seed, difficulty)
 *
 * @param {number} size        — grid dimension (4–7)
 * @param {number} seed        — uint32 PRNG seed
 * @param {string} difficulty  — 'easy' | 'medium' | 'hard'
 * @returns {{ grid, solution, size, checkpoints, seed }}
 *   grid        — size×size array of { checkpoint: null | number (1-indexed) }
 *   solution    — array of [row, col] pairs (the full Hamiltonian path)
 *   checkpoints — array of { index: number (position in solution), number: 1-indexed }
 *   size, seed  — echoed back
 */
export function generatePuzzle(size, seed, difficulty = "medium") {
  const rand = mulberry32(seed);

  // Choose random start cell
  const startR = Math.floor(rand() * size);
  const startC = Math.floor(rand() * size);

  // Try DFS Hamiltonian path
  let solution = dfsHamiltonian(size, startR, startC, rand);

  // Fallback: snake path with perturbations
  if (!solution) {
    const snake = snakePath(size);
    solution = perturbSnakePath(snake, rand);
  }

  // Determine checkpoint count clamped to [3, size*size]
  const baseCount = DIFFICULTY_CHECKPOINTS[difficulty] ?? 6;
  const numCheckpoints = Math.max(3, Math.min(baseCount, size * size));

  const checkpointIndices = placeCheckpoints(solution, numCheckpoints);

  // Build grid
  const grid = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ checkpoint: null }))
  );

  const checkpoints = checkpointIndices.map((pathIdx, i) => {
    const [r, c] = solution[pathIdx];
    grid[r][c] = { checkpoint: i + 1 };
    return { index: pathIdx, number: i + 1, row: r, col: c };
  });

  return { grid, solution, size, checkpoints, seed };
}
