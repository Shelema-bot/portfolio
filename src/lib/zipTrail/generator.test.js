import { describe, it, expect } from "vitest";
import { generatePuzzle, getDailySeed } from "./generator.js";
import { validateWin } from "./validator.js";

describe("generatePuzzle", () => {
  it("returns a solution of length N*N for sizes 4–7", () => {
    for (const size of [4, 5, 6, 7]) {
      const { solution } = generatePuzzle(size, 12345, "medium");
      expect(solution.length).toBe(size * size);
    }
  });

  it("generated solution is a valid Hamiltonian path (passes validateWin)", () => {
    const size = 5;
    const { solution, grid } = generatePuzzle(size, 99999, "medium");
    // validateWin needs the path to match the checkpoint layout from the generated grid
    expect(validateWin(solution, grid, size)).toBe(true);
  });

  it("checkpoints appear in ascending order along the solution path", () => {
    const { solution, checkpoints } = generatePuzzle(5, 42, "hard");
    // Map each checkpoint to its index in solution
    const indices = checkpoints.map(({ row, col }) =>
      solution.findIndex(([r, c]) => r === row && c === col)
    );
    for (let i = 1; i < indices.length; i++) {
      expect(indices[i]).toBeGreaterThan(indices[i - 1]);
    }
  });

  it("getDailySeed is deterministic for the same date", () => {
    // Call twice — both calls happen in the same millisecond-window (same UTC date)
    const s1 = getDailySeed();
    const s2 = getDailySeed();
    expect(s1).toBe(s2);
    expect(typeof s1).toBe("number");
  });

  it("same seed produces identical puzzles", () => {
    const seed = 777;
    const size = 5;
    const a = generatePuzzle(size, seed, "easy");
    const b = generatePuzzle(size, seed, "easy");
    // Compare solution paths cell by cell
    expect(a.solution).toEqual(b.solution);
    // Compare grid checkpoint layout
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        expect(a.grid[r][c].checkpoint).toBe(b.grid[r][c].checkpoint);
      }
    }
  });
});
