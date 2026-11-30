import { useEffect, useRef } from 'react';

interface Particle {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  phase: number;
}

const PALETTE = ['#d3ff62', '#84cfcb', '#b7a0ff', '#ff8eb4', '#f5c86b'];

interface GravityWavesCanvasProps {
  dimmed?: boolean;
}

export function GravityWavesCanvas({ dimmed = false }: GravityWavesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: width * 0.5, y: height * 0.45, active: false };
    let particles: Particle[] = [];

    const buildGrid = () => {
      particles = [];
      const spacing = width < 768 ? 44 : 38;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = c * spacing;
          const by = r * spacing;
          const color = PALETTE[(r + c) % PALETTE.length];
          particles.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            size: (r + c) % 5 === 0 ? 2.1 : 1.35,
            color,
            alpha: (r + c) % 4 === 0 ? 0.55 : 0.24,
            phase: (c * 0.35 + r * 0.25) % (Math.PI * 2),
          });
        }
      }
    };

    buildGrid();

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      buildGrid();
    };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    let t = 0;

    const render = () => {
      t += 0.018;
      ctx.clearRect(0, 0, width, height);

      // Subtle gravitational radial glow around cursor
      if (mouse.active) {
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 260);
        grad.addColorStop(0, 'rgba(211, 255, 98, 0.08)');
        grad.addColorStop(0.5, 'rgba(132, 207, 203, 0.03)');
        grad.addColorStop(1, 'rgba(9, 10, 13, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      const influenceRadius = 240;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Ambient harmonic wave drift
        const waveX = reducedMotion ? 0 : Math.sin(t + p.phase) * 4.5;
        const waveY = reducedMotion ? 0 : Math.cos(t * 0.9 + p.phase) * 4.5;
        let targetX = p.baseX + waveX;
        let targetY = p.baseY + waveY;

        let boostAlpha = 0;

        if (mouse.active && !reducedMotion) {
          const dx = mouse.x - p.baseX;
          const dy = mouse.y - p.baseY;
          const dist = Math.hypot(dx, dy);

          if (dist < influenceRadius && dist > 1) {
            const norm = 1 - dist / influenceRadius;
            // Gravitational ripple: gentle pull + concentric wave ring
            const ripple = Math.sin(dist * 0.045 - t * 3.2) * 14 * norm;
            const pull = norm * norm * 28;
            targetX += (dx / dist) * (pull + ripple);
            targetY += (dy / dist) * (pull + ripple);
            boostAlpha = norm * 0.45;
          }
        }

        p.vx += (targetX - p.x) * 0.09;
        p.vy += (targetY - p.y) * 0.09;
        p.vx *= 0.78;
        p.vy *= 0.78;
        p.x += p.vx;
        p.y += p.vy;

        ctx.globalAlpha = Math.min(0.9, p.alpha + boostAlpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + boostAlpha * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-0 transition-opacity duration-700 ${
        dimmed ? 'opacity-40' : 'opacity-100'
      }`}
      aria-hidden="true"
    />
  );
}
