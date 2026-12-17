import { useEffect, useRef } from 'react';
import './BinaryBackground.css';

export default function BinaryBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // --- Theme helpers ---
    function getTheme() {
      const t = document.documentElement.getAttribute('data-theme') || 'dark';
      if (t === 'light') return { r: 76, g: 29, b: 149, bgA: 0.04, dimA: 0.06, headA: 0.14, trailR: 248, trailG: 250, trailB: 252 };
      if (t === 'violet') return { r: 168, g: 85, b: 247, bgA: 0.04, dimA: 0.08, headA: 0.22, trailR: 9, trailG: 6, trailB: 20 };
      if (t === 'emerald') return { r: 16, g: 185, b: 129, bgA: 0.04, dimA: 0.08, headA: 0.22, trailR: 3, trailG: 14, trailB: 8 };
      if (t === 'amber') return { r: 245, g: 158, b: 11, bgA: 0.04, dimA: 0.08, headA: 0.22, trailR: 16, trailG: 9, trailB: 4 };
      // dark (default)
      return { r: 124, g: 58, b: 237, bgA: 0.04, dimA: 0.10, headA: 0.22, trailR: 5, trailG: 8, trailB: 22 };
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();

    // --- Static mode (prefers-reduced-motion) ---
    if (prefersReducedMotion) {
      function drawStatic() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const { r, g, b, dimA } = getTheme();
        ctx.font = '13px "JetBrains Mono", monospace';
        const cols = Math.floor(canvas.width / 44);
        const rows = Math.floor(canvas.height / 44);
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            if (Math.random() > 0.68) {
              // Vary opacity per cell for depth
              const a = dimA * (0.4 + Math.random() * 0.6);
              ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
              ctx.fillText(Math.random() > 0.5 ? '1' : '0', col * 44 + 8, row * 44 + 24);
            }
          }
        }
      }
      drawStatic();
      const resizeHandler = () => { resize(); drawStatic(); };
      window.addEventListener('resize', resizeHandler);
      return () => window.removeEventListener('resize', resizeHandler);
    }

    // --- Animated mode ---
    const isMobile = window.innerWidth < 768;
    const colW = isMobile ? 28 : 20;       // wider spacing on mobile = fewer columns
    const fontSize = isMobile ? 12 : 13;

    // Multiple layers: each has slightly different speed, size, opacity
    const layers = [
      { colW: colW, fontSize, opacityMult: 1.0, speedMod: 1 },        // main layer
      { colW: colW * 1.6, fontSize: fontSize - 2, opacityMult: 0.5, speedMod: 0.6 }, // back layer
    ];

    // Build columns per layer
    const layerState = layers.map(layer => {
      const cols = Math.floor(canvas.width / layer.colW);
      return {
        drops: new Array(cols).fill(0).map(() => Math.floor(Math.random() * -40)),
        tickAcc: 0,
      };
    });

    let animId = null;
    let paused = false;
    let frameCount = 0;

    function draw() {
      if (paused) return;
      frameCount++;

      const { r, g, b, dimA, headA, trailR, trailG, trailB } = getTheme();

      // Soft trail fade matching theme background
      ctx.fillStyle = `rgba(${trailR},${trailG},${trailB},0.06)`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      layers.forEach((layer, li) => {
        const state = layerState[li];
        // Slow down back layer: only tick on every Nth frame
        const tickInterval = Math.round(1 / layer.speedMod);
        if (frameCount % tickInterval !== 0 && li !== 0) return;

        ctx.font = `${layer.fontSize}px "JetBrains Mono", monospace`;

        const { drops } = state;
        for (let i = 0; i < drops.length; i++) {
          if (drops[i] < 0) { drops[i]++; continue; } // delayed start

          const char = Math.random() > 0.5 ? '1' : '0';
          const x = i * layer.colW;
          const y = drops[i] * layer.colW;

          // Fade top/bottom edges via opacity
          const edgeFadeTop = Math.min(1, y / (canvas.height * 0.12));
          const edgeFadeBottom = Math.min(1, (canvas.height - y) / (canvas.height * 0.12));
          const edgeFade = Math.min(edgeFadeTop, edgeFadeBottom);

          // Head character: slightly brighter
          const isHead = drops[i] > 0 && Math.random() > 0.92;
          const a = (isHead ? headA : dimA * layer.opacityMult) * edgeFade;
          if (a < 0.005) { drops[i]++; continue; }

          ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
          ctx.fillText(char, x, y);

          // Reset column when it exits bottom
          if (y > canvas.height + 20 && Math.random() > 0.97) {
            drops[i] = Math.floor(Math.random() * -20);
          } else {
            drops[i]++;
          }
        }
      });

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);

    function handleVisibility() {
      if (document.hidden) {
        paused = true;
        if (animId) cancelAnimationFrame(animId);
      } else {
        paused = false;
        animId = requestAnimationFrame(draw);
      }
    }

    function handleResize() {
      resize();
      layers.forEach((layer, li) => {
        const cols = Math.floor(canvas.width / layer.colW);
        layerState[li].drops = new Array(cols).fill(0).map(() => Math.floor(Math.random() * -40));
      });
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('resize', handleResize);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="binary-background" aria-hidden="true" />;
}
