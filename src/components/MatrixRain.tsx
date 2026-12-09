import React, { useEffect, useRef } from 'react';

interface MatrixRainProps {
  active: boolean;
  tokens: string[];
}

export const MatrixRain: React.FC<MatrixRainProps> = ({ active, tokens }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tokensRef = useRef(tokens);
  tokensRef.current = tokens;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colWidth = 22;
    const cols = Math.ceil(canvas.width / colWidth);
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const hexChars = '0123456789ABCDEF◈◊⚡λΨΩ';

    let rafId = 0;
    let tick = 0;

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      tick++;
      if (tick % 2 !== 0) return;

      ctx.fillStyle = 'rgba(3, 6, 12, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = '11px "JetBrains Mono", monospace';
      const pool = tokensRef.current;

      for (let i = 0; i < drops.length; i++) {
        const x = i * colWidth;
        const y = drops[i] * 16;

        let glyph = hexChars[Math.floor(Math.random() * hexChars.length)];
        if (pool.length > 0 && Math.random() > 0.88) {
          const word = pool[Math.floor(Math.random() * pool.length)];
          glyph = word[Math.floor(Math.random() * word.length)] || glyph;
        }

        const isViolet = i % 5 === 0;
        ctx.fillStyle = isViolet ? 'rgba(192, 132, 252, 0.58)' : 'rgba(0, 240, 255, 0.52)';
        ctx.fillText(glyph, x, y);

        if (y > canvas.height && Math.random() > 0.965) {
          drops[i] = 0;
        }
        drops[i] += 0.65 + (i % 3) * 0.15;
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="matrix-rain-canvas" aria-hidden="true" />;
};
