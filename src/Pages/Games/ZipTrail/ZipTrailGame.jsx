import { useState, useEffect, useRef, useCallback } from "react";
import { generatePuzzle, getDailySeed, getRandomSeed } from "../../../lib/zipTrail/generator.js";
import { validateWin, validatePartial } from "../../../lib/zipTrail/validator.js";
import { useConsent } from "../../../context/CookieConsentContext.jsx";
import "./ZipTrailGame.css";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

function cellKey(r, c) {
  return `${r},${c}`;
}

function isAdjacent([r1, c1], [r2, c2]) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

/** Determine which connection directions a path cell has. */
function getConnections(path, idx) {
  const dirs = { top: false, bottom: false, left: false, right: false };
  if (idx > 0) {
    const [pr, pc] = path[idx - 1];
    const [cr, cc] = path[idx];
    if (pr === cr - 1) dirs.top = true;
    if (pr === cr + 1) dirs.bottom = true;
    if (pc === cc - 1) dirs.left = true;
    if (pc === cc + 1) dirs.right = true;
  }
  if (idx < path.length - 1) {
    const [nr, nc] = path[idx + 1];
    const [cr, cc] = path[idx];
    if (nr === cr - 1) dirs.top = true;
    if (nr === cr + 1) dirs.bottom = true;
    if (nc === cc - 1) dirs.left = true;
    if (nc === cc + 1) dirs.right = true;
  }
  return dirs;
}

function buildEmojiShare(path, grid, size) {
  const rows = Array.from({ length: size }, () => new Array(size).fill("⬜"));
  path.forEach(([r, c], i) => {
    if (i === 0 || i === path.length - 1) {
      rows[r][c] = "🟣";
    } else if (grid[r][c].checkpoint != null) {
      rows[r][c] = "🔵";
    } else {
      rows[r][c] = "🟪";
    }
  });
  return rows.map((row) => row.join("")).join("\n");
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ZipTrailGame() {
  const { consent } = useConsent();

  // Settings state
  const [mode, setMode] = useState("daily"); // 'daily' | 'random'
  const [gridSize, setGridSize] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");

  // Puzzle state
  const [puzzle, setPuzzle] = useState(null);
  const [playerPath, setPlayerPath] = useState([]);
  const [gameStatus, setGameStatus] = useState("idle"); // 'idle' | 'playing' | 'won'
  const [hintCell, setHintCell] = useState(null); // [r, c] | null
  const [invalidFlash, setInvalidFlash] = useState(null); // [r, c] | null

  // Timer
  const [timerMs, setTimerMs] = useState(0);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  // Drag state
  const isDraggingRef = useRef(false);
  const gridRef = useRef(null);

  // Best times
  const [bestTimes, setBestTimes] = useState({});

  // Share
  const [shareMsg, setShareMsg] = useState("");

  // ── Load best times on mount ──
  useEffect(() => {
    const times = {};
    for (let s = 4; s <= 7; s++) {
      const raw = localStorage.getItem(`zt_best_${s}`);
      if (raw) times[s] = parseInt(raw, 10);
    }
    setBestTimes(times);
  }, []);

  // ── Generate puzzle ──
  const newPuzzle = useCallback(
    (overrideMode, overrideSize, overrideDiff) => {
      const m = overrideMode ?? mode;
      const sz = overrideSize ?? gridSize;
      const diff = overrideDiff ?? difficulty;
      const seed = m === "daily" ? getDailySeed() : getRandomSeed();
      const p = generatePuzzle(sz, seed, diff);
      setPuzzle(p);
      setPlayerPath([]);
      setGameStatus("idle");
      setTimerMs(0);
      setHintCell(null);
      setInvalidFlash(null);
      setShareMsg("");
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    },
    [mode, gridSize, difficulty]
  );

  useEffect(() => {
    newPuzzle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Timer ──
  const startTimer = useCallback(() => {
    if (timerRef.current) return;
    startTimeRef.current = Date.now() - timerMs;
    timerRef.current = setInterval(() => {
      setTimerMs(Date.now() - startTimeRef.current);
    }, 100);
  }, [timerMs]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ── Path extension logic ──
  const extendPath = useCallback(
    (r, c) => {
      if (!puzzle || gameStatus === "won") return;

      setPlayerPath((prev) => {
        // Start from checkpoint 1
        const cp1 = puzzle.checkpoints[0];
        if (prev.length === 0) {
          if (r !== cp1.row || c !== cp1.col) return prev;
          startTimer();
          setGameStatus("playing");
          return [[r, c]];
        }

        const last = prev[prev.length - 1];

        // Trim: if cell is already in path (not last), backtrack to that cell
        const existingIdx = prev.findIndex(([pr, pc]) => pr === r && pc === c);
        if (existingIdx !== -1 && existingIdx < prev.length - 1) {
          return prev.slice(0, existingIdx + 1);
        }

        // Can't re-add the last cell
        if (last[0] === r && last[1] === c) return prev;

        // Must be adjacent
        if (!isAdjacent(last, [r, c])) {
          setInvalidFlash([r, c]);
          setTimeout(() => setInvalidFlash(null), 300);
          return prev;
        }

        const newPath = [...prev, [r, c]];

        // Win check
        if (newPath.length === puzzle.size * puzzle.size) {
          if (validateWin(newPath, puzzle.grid, puzzle.size)) {
            stopTimer();
            setGameStatus("won");

            // Save best time
            const finalTime = timerMs + 100; // approx
            if (consent?.preferences === true) {
              const key = `zt_best_${puzzle.size}`;
              const existing = localStorage.getItem(key);
              if (!existing || finalTime < parseInt(existing, 10)) {
                localStorage.setItem(key, String(finalTime));
                setBestTimes((bt) => ({ ...bt, [puzzle.size]: finalTime }));
              }
            }
          }
        }

        return newPath;
      });
    },
    [puzzle, gameStatus, startTimer, stopTimer, timerMs, consent]
  );

  // After win check inside extendPath we need current timerMs, so read it via ref
  const timerMsRef = useRef(timerMs);
  useEffect(() => {
    timerMsRef.current = timerMs;
  }, [timerMs]);

  // ── Fix: use ref-based timer inside extendPath ──
  const extendPathSafe = useCallback(
    (r, c) => {
      if (!puzzle || gameStatus === "won") return;

      setPlayerPath((prev) => {
        const cp1 = puzzle.checkpoints[0];
        if (prev.length === 0) {
          if (r !== cp1.row || c !== cp1.col) return prev;
          startTimer();
          setGameStatus("playing");
          return [[r, c]];
        }

        const last = prev[prev.length - 1];

        const existingIdx = prev.findIndex(([pr, pc]) => pr === r && pc === c);
        if (existingIdx !== -1 && existingIdx < prev.length - 1) {
          return prev.slice(0, existingIdx + 1);
        }

        if (last[0] === r && last[1] === c) return prev;

        if (!isAdjacent(last, [r, c])) {
          setInvalidFlash([r, c]);
          setTimeout(() => setInvalidFlash(null), 300);
          return prev;
        }

        const newPath = [...prev, [r, c]];

        if (newPath.length === puzzle.size * puzzle.size) {
          if (validateWin(newPath, puzzle.grid, puzzle.size)) {
            stopTimer();
            setGameStatus("won");

            const finalTime = timerMsRef.current;
            if (consent?.preferences === true) {
              const key = `zt_best_${puzzle.size}`;
              const existing = localStorage.getItem(key);
              if (!existing || finalTime < parseInt(existing, 10)) {
                localStorage.setItem(key, String(finalTime));
                setBestTimes((bt) => ({ ...bt, [puzzle.size]: finalTime }));
              }
            }
          }
        }

        return newPath;
      });
    },
    [puzzle, gameStatus, startTimer, stopTimer, consent]
  );

  // ── Mouse interaction ──
  const getCellFromEvent = useCallback(
    (clientX, clientY) => {
      if (!gridRef.current || !puzzle) return null;
      const els = document.elementsFromPoint(clientX, clientY);
      for (const el of els) {
        const r = el.dataset?.row;
        const c = el.dataset?.col;
        if (r != null && c != null) return [parseInt(r, 10), parseInt(c, 10)];
      }
      return null;
    },
    [puzzle]
  );

  const handleMouseDown = useCallback(
    (e) => {
      if (e.button !== 0) return;
      isDraggingRef.current = true;
      const cell = getCellFromEvent(e.clientX, e.clientY);
      if (cell) extendPathSafe(cell[0], cell[1]);
    },
    [getCellFromEvent, extendPathSafe]
  );

  const handleMouseEnter = useCallback(
    (e, r, c) => {
      if (!isDraggingRef.current) return;
      extendPathSafe(r, c);
    },
    [extendPathSafe]
  );

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  useEffect(() => {
    window.addEventListener("mouseup", handleMouseUp);
    return () => window.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseUp]);

  // ── Touch interaction ──
  const handleTouchStart = useCallback(
    (e) => {
      isDraggingRef.current = true;
      const touch = e.touches[0];
      const cell = getCellFromEvent(touch.clientX, touch.clientY);
      if (cell) extendPathSafe(cell[0], cell[1]);
    },
    [getCellFromEvent, extendPathSafe]
  );

  const handleTouchMove = useCallback(
    (e) => {
      e.preventDefault();
      if (!isDraggingRef.current) return;
      const touch = e.touches[0];
      const cell = getCellFromEvent(touch.clientX, touch.clientY);
      if (cell) extendPathSafe(cell[0], cell[1]);
    },
    [getCellFromEvent, extendPathSafe]
  );

  const handleTouchEnd = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  // ── Keyboard interaction ──
  const [focusedCell, setFocusedCell] = useState([0, 0]);

  useEffect(() => {
    if (puzzle) {
      const cp1 = puzzle.checkpoints[0];
      setFocusedCell([cp1.row, cp1.col]);
    }
  }, [puzzle]);

  const handleKeyDown = useCallback(
    (e) => {
      if (!puzzle || gameStatus === "won") return;
      const [fr, fc] = focusedCell;
      const size = puzzle.size;

      const moves = {
        ArrowUp: [fr - 1, fc],
        ArrowDown: [fr + 1, fc],
        ArrowLeft: [fr, fc - 1],
        ArrowRight: [fr, fc + 1],
      };

      if (e.key in moves) {
        e.preventDefault();
        const [nr, nc] = moves[e.key];
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          setFocusedCell([nr, nc]);
          extendPathSafe(nr, nc);
        }
        return;
      }

      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        setPlayerPath((prev) => {
          if (prev.length <= 1) return [];
          return prev.slice(0, -1);
        });
        return;
      }

      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        setPlayerPath([]);
        setGameStatus("idle");
        stopTimer();
        setTimerMs(0);
        setHintCell(null);
      }
    },
    [puzzle, gameStatus, focusedCell, extendPathSafe, stopTimer]
  );

  // ── Controls ──
  const handleUndo = () => {
    if (playerPath.length <= 1) {
      setPlayerPath([]);
      setGameStatus("idle");
      stopTimer();
      setTimerMs(0);
    } else {
      setPlayerPath((prev) => prev.slice(0, -1));
    }
    setHintCell(null);
  };

  const handleReset = () => {
    setPlayerPath([]);
    setGameStatus("idle");
    stopTimer();
    setTimerMs(0);
    setHintCell(null);
  };

  const handleHint = () => {
    if (!puzzle || playerPath.length === 0) return;
    // The next correct cell is the one in the solution right after the current path end
    const lastPathCell = playerPath[playerPath.length - 1];
    const solIdx = puzzle.solution.findIndex(
      ([r, c]) => r === lastPathCell[0] && c === lastPathCell[1]
    );
    if (solIdx === -1 || solIdx >= puzzle.solution.length - 1) return;
    const next = puzzle.solution[solIdx + 1];
    setHintCell(next);
    setTimeout(() => setHintCell(null), 1200);
  };

  const handleNewPuzzle = () => {
    newPuzzle("random");
    setMode("random");
  };

  const handleModeChange = (m) => {
    setMode(m);
    newPuzzle(m);
  };

  const handleSizeChange = (sz) => {
    setGridSize(sz);
    newPuzzle(null, sz);
  };

  const handleDifficultyChange = (d) => {
    setDifficulty(d);
    newPuzzle(null, null, d);
  };

  // ── Share ──
  const handleShare = () => {
    if (!puzzle) return;
    const emoji = buildEmojiShare(playerPath, puzzle.grid, puzzle.size);
    const text = `Zip Trail ${puzzle.size}×${puzzle.size} (${difficulty})\n⏱ ${formatTime(timerMs)}\n\n${emoji}\n\nhttps://shelema-ageri-portfolio-versio-1.vercel.app/games/zip-trail`;
    navigator.clipboard
      .writeText(text)
      .then(() => setShareMsg("Copied to clipboard!"))
      .catch(() => setShareMsg("Copy failed — try manually"));
    setTimeout(() => setShareMsg(""), 2500);
  };

  // ── Build path lookup for rendering ──
  const pathSet = new Set(playerPath.map(([r, c]) => cellKey(r, c)));
  const pathIndexMap = new Map(playerPath.map(([r, c], i) => [cellKey(r, c), i]));

  if (!puzzle) {
    return (
      <div className="zt-loading" aria-live="polite">
        Generating puzzle…
      </div>
    );
  }

  const { grid, size, checkpoints } = puzzle;
  const lastCp = checkpoints[checkpoints.length - 1];

  return (
    <div className="zt-game" onKeyDown={handleKeyDown} tabIndex={-1} aria-label="Zip Trail game area">
      {/* ── Status bar ── */}
      <div className="zt-statusbar" aria-live="polite" aria-atomic="true">
        <div className="zt-timer" aria-label={`Timer: ${formatTime(timerMs)}`}>
          ⏱ {formatTime(timerMs)}
        </div>
        {bestTimes[size] != null && (
          <div className="zt-best" aria-label={`Best time for size ${size}: ${formatTime(bestTimes[size])}`}>
            🏆 Best: {formatTime(bestTimes[size])}
          </div>
        )}
        <div className="zt-progress" aria-label={`${playerPath.length} of ${size * size} cells filled`}>
          {playerPath.length}/{size * size}
        </div>
      </div>

      {/* ── Grid ── */}
      <div
        ref={gridRef}
        className="zt-grid"
        style={{ "--zt-size": size }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        aria-label={`${size} by ${size} Zip Trail grid. Use arrow keys to draw a path.`}
        role="grid"
      >
        {Array.from({ length: size }, (_, r) =>
          Array.from({ length: size }, (_, c) => {
            const key = cellKey(r, c);
            const inPath = pathSet.has(key);
            const pathIdx = pathIndexMap.get(key) ?? -1;
            const cp = grid[r][c].checkpoint;
            const isHint = hintCell && hintCell[0] === r && hintCell[1] === c;
            const isInvalid = invalidFlash && invalidFlash[0] === r && invalidFlash[1] === c;
            const isFirst = inPath && pathIdx === 0;
            const isLast = inPath && pathIdx === playerPath.length - 1;
            const isFocused = focusedCell[0] === r && focusedCell[1] === c;
            const connections = inPath ? getConnections(playerPath, pathIdx) : {};

            const classes = [
              "zt-cell",
              inPath ? "in-path" : "",
              isFirst ? "path-start" : "",
              isLast ? "path-end" : "",
              cp != null ? "checkpoint" : "",
              cp === 1 ? "checkpoint-first" : "",
              cp === lastCp.number ? "checkpoint-last" : "",
              isHint ? "hint-flash" : "",
              isInvalid ? "invalid-flash" : "",
              isFocused ? "keyboard-focused" : "",
              connections.top ? "connect-top" : "",
              connections.bottom ? "connect-bottom" : "",
              connections.left ? "connect-left" : "",
              connections.right ? "connect-right" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <div
                key={key}
                className={classes}
                data-row={r}
                data-col={c}
                role="gridcell"
                tabIndex={isFocused ? 0 : -1}
                aria-label={
                  cp != null
                    ? `Checkpoint ${cp}, row ${r + 1} column ${c + 1}`
                    : `Cell row ${r + 1} column ${c + 1}${inPath ? ", in path" : ""}`
                }
                aria-selected={inPath}
                onMouseEnter={(e) => handleMouseEnter(e, r, c)}
                onFocus={() => setFocusedCell([r, c])}
              >
                {cp != null && <span className="zt-checkpoint-num" aria-hidden="true">{cp}</span>}
              </div>
            );
          })
        )}
      </div>

      {/* ── Controls bar ── */}
      <div className="zt-controls" role="group" aria-label="Game controls">
        <button className="zt-btn" onClick={handleUndo} aria-label="Undo last move">
          ↩ Undo
        </button>
        <button className="zt-btn" onClick={handleReset} aria-label="Reset puzzle">
          ↺ Reset
        </button>
        <button
          className="zt-btn zt-btn-hint"
          onClick={handleHint}
          disabled={playerPath.length === 0}
          aria-label="Show hint for next cell"
        >
          💡 Hint
        </button>
        <button className="zt-btn zt-btn-new" onClick={handleNewPuzzle} aria-label="Generate new random puzzle">
          🎲 New
        </button>
      </div>

      {/* ── Settings ── */}
      <div className="zt-settings" aria-label="Puzzle settings">
        {/* Mode */}
        <div className="zt-setting-group" role="group" aria-label="Game mode">
          <span className="zt-setting-label">Mode</span>
          {["daily", "random"].map((m) => (
            <button
              key={m}
              className={`zt-chip ${mode === m ? "active" : ""}`}
              onClick={() => handleModeChange(m)}
              aria-pressed={mode === m}
              aria-label={`${m} mode`}
            >
              {m === "daily" ? "📅 Daily" : "🎲 Random"}
            </button>
          ))}
        </div>

        {/* Grid size */}
        <div className="zt-setting-group" role="group" aria-label="Grid size">
          <span className="zt-setting-label">Size</span>
          {[4, 5, 6, 7].map((sz) => (
            <button
              key={sz}
              className={`zt-chip ${gridSize === sz ? "active" : ""}`}
              onClick={() => handleSizeChange(sz)}
              aria-pressed={gridSize === sz}
              aria-label={`${sz} by ${sz} grid`}
            >
              {sz}×{sz}
            </button>
          ))}
        </div>

        {/* Difficulty */}
        <div className="zt-setting-group" role="group" aria-label="Difficulty">
          <span className="zt-setting-label">Difficulty</span>
          {["easy", "medium", "hard"].map((d) => (
            <button
              key={d}
              className={`zt-chip ${difficulty === d ? "active" : ""}`}
              onClick={() => handleDifficultyChange(d)}
              aria-pressed={difficulty === d}
              aria-label={`${d} difficulty`}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* ── Win overlay ── */}
      {gameStatus === "won" && (
        <div
          className="zt-win-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Puzzle solved"
        >
          <div className="zt-win-card">
            <div className="zt-win-emoji" aria-hidden="true">🎉</div>
            <h2 className="zt-win-title">Puzzle Solved!</h2>
            <p className="zt-win-time" aria-label={`Your time: ${formatTime(timerMs)}`}>
              ⏱ {formatTime(timerMs)}
            </p>
            {bestTimes[size] != null && (
              <p className="zt-win-best" aria-label={`Best time: ${formatTime(bestTimes[size])}`}>
                🏆 Best: {formatTime(bestTimes[size])}
              </p>
            )}

            <div className="zt-win-actions">
              <button
                className="zt-btn zt-btn-share"
                onClick={handleShare}
                aria-label="Share your result to clipboard"
              >
                📋 Share Result
              </button>
              <button
                className="zt-btn zt-btn-new"
                onClick={handleNewPuzzle}
                aria-label="Play again with a new puzzle"
              >
                🎲 Play Again
              </button>
            </div>

            {shareMsg && (
              <p className="zt-share-msg" role="status" aria-live="polite">
                {shareMsg}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
