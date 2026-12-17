import { useEffect, useRef } from 'react';
import './BinaryBackground.css';

export default function BinaryBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function getThemeOpacity() {
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      return isDark ? 0.15 : 0.08;
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();

    if (prefersReducedMotion) {
      // Static scattered 0s and 1s
      function drawStatic() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const opacity = getThemeOpacity();
        ctx.font = '14px "JetBrains Mono", monospace';
        ctx.fillStyle = `rgba(124, 58, 237, ${opacity})`;
        const cols = Math.floor(canvas.width / 40);
        const rows = Math.floor(canvas.height / 40);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (Math.random() > 0.65) {
              ctx.fillText(Math.random() > 0.5 ? '1' : '0', c * 40 + 10, r * 40 + 20);
            }
          }
        }
      }
      drawStatic();
      window.addEventListener('resize', () => { resize(); drawStatic(); });
      return;
    }

    // Animated mode
    const fontSize = 14;
    const colWidth = 20;

    let columns = Math.floor(canvas.width / colWidth);
    // Reduce column count on mobile
    if (window.innerWidth < 768) {
      columns = Math.floor(columns * 0.5);
    }

    let drops = new Array(columns).fill(1);
    let animId = null;
    let paused = false;

    function draw() {
      if (paused) return;
      const opacity = getThemeOpacity();

      // Dark trailing fade
      ctx.fillStyle = 'rgba(5, 8, 22, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = Math.random() > 0.5 ? '0' : '1';
        const x = i * colWidth;
        const y = drops[i] * colWidth;

        // Head character gets a bright highlight
        if (Math.random() > 0.95) {
          ctx.fillStyle = `rgba(196, 181, 253, 0.4)`;
        } else {
          ctx.fillStyle = `rgba(124, 58, 237, ${opacity})`;
        }

        ctx.fillText(char, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        } else {
          drops[i]++;
        }
      }

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);

    function handleVisibilityChange() {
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
      columns = Math.floor(canvas.width / colWidth);
      if (window.innerWidth < 768) {
        columns = Math.floor(columns * 0.5);
      }
      drops = new Array(columns).fill(1);
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', handleResize);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="binary-background" aria-hidden="true" />;
}
