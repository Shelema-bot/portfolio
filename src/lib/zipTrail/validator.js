/**
 * Zip Trail Validator
 *
 * validateWin(path, grid, size) → boolean
 *   Full win check: path covers every cell exactly once, moves are
 *   adjacent, starts at checkpoint 1, ends at the last checkpoint,
 *   and visits all checkpoints in ascending order.
 *
 * validatePartial(path, grid, size) → { valid: boolean, reason: string }
 *   Lightweight check for a prefix: no repeats, all moves adjacent,
 *   checkpoints visited so far are in order.
 */

function isAdjacent([r1, c1], [r2, c2]) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

/** Collect all checkpoints from grid sorted by their number. */
function getCheckpoints(grid, size) {
  const cps = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cp = grid[r][c].checkpoint;
      if (cp != null) cps.push({ number: cp, row: r, col: c });
    }
  }
  cps.sort((a, b) => a.number - b.number);
  return cps;
}

// ─── Full win validator ───────────────────────────────────────────────────────

/**
 * @param {Array<[number,number]>} path
 * @param {Array<Array<{checkpoint: null|number}>>} grid
 * @param {number} size
 * @returns {boolean}
 */
export function validateWin(path, grid, size) {
  if (!path || path.length !== size * size) return false;

  const checkpoints = getCheckpoints(grid, size);
  if (checkpoints.length === 0) return false;

  // (a) Every cell visited exactly once
  const seen = new Set();
  for (const [r, c] of path) {
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    const key = `${r},${c}`;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  if (seen.size !== size * size) return false;

  // (b) Consecutive cells are adjacent
  for (let i = 1; i < path.length; i++) {
    if (!isAdjacent(path[i - 1], path[i])) return false;
  }

  // (c) Path starts at checkpoint 1
  const first = checkpoints[0];
  if (path[0][0] !== first.row || path[0][1] !== first.col) return false;

  // (d) Path ends at the last checkpoint
  const last = checkpoints[checkpoints.length - 1];
  const pathEnd = path[path.length - 1];
  if (pathEnd[0] !== last.row || pathEnd[1] !== last.col) return false;

  // (e) All checkpoints visited in ascending order along the path
  let prevPathIdx = -1;
  for (const cp of checkpoints) {
    const idx = path.findIndex(([r, c]) => r === cp.row && c === cp.col);
    if (idx === -1 || idx <= prevPathIdx) return false;
    prevPathIdx = idx;
  }

  return true;
}

// ─── Partial / hint validator ─────────────────────────────────────────────────

/**
 * @param {Array<[number,number]>} path
 * @param {Array<Array<{checkpoint: null|number}>>} grid
 * @param {number} size
 * @returns {{ valid: boolean, reason: string }}
 */
export function validatePartial(path, grid, size) {
  if (!path || path.length === 0) {
    return { valid: true, reason: "empty path" };
  }

  const seen = new Set();
  const checkpoints = getCheckpoints(grid, size);
  let nextExpectedCpNumber = 1;

  for (let i = 0; i < path.length; i++) {
    const [r, c] = path[i];

    // Bounds
    if (r < 0 || r >= size || c < 0 || c >= size) {
      return { valid: false, reason: `cell [${r},${c}] out of bounds` };
    }

    // No repeats
    const key = `${r},${c}`;
    if (seen.has(key)) {
      return { valid: false, reason: `cell [${r},${c}] visited twice` };
    }
    seen.add(key);

    // Adjacency (skip for first cell)
    if (i > 0 && !isAdjacent(path[i - 1], path[i])) {
      return {
        valid: false,
        reason: `move from [${path[i - 1]}] to [${r},${c}] is not adjacent`,
      };
    }

    // Checkpoint ordering: if this cell is a checkpoint it must be the next expected one
    const cp = grid[r][c].checkpoint;
    if (cp != null) {
      if (cp !== nextExpectedCpNumber) {
        return {
          valid: false,
          reason: `checkpoint ${cp} reached before checkpoint ${nextExpectedCpNumber}`,
        };
      }
      nextExpectedCpNumber++;
    }
  }

  // If the first cell is set, it must be checkpoint 1
  if (path.length > 0 && checkpoints.length > 0) {
    const [r0, c0] = path[0];
    if (checkpoints[0].row !== r0 || checkpoints[0].col !== c0) {
      return { valid: false, reason: "path does not start at checkpoint 1" };
    }
  }

  return { valid: true, reason: "ok" };
}
