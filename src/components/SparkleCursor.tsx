import { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
  twinkleSpeed: number;
  twinklePhase: number;
  rotation: number;
  vRot: number;
}

const HUD_PALETTE = [
  '#4EEAF0', // Primary cyan
  '#7DF9FF', // Electric bright cyan
  '#FFB74D', // Cockpit amber
  '#FFD48A', // Soft warm amber
  '#DFF9FA', // Ice white-cyan
  '#FFFFFF', // Pure star white
];

export function SparkleCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDown, setIsDown] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cursorEl = cursorRef.current;
    const canvas = canvasRef.current;
    if (!canvas || !cursorEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let particles: Particle[] = [];
    let isReduced = mediaQuery.matches;

    const handleMediaChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      if (isReduced) {
        particles = [];
        setIsVisible(false);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    mediaQuery.addEventListener('change', handleMediaChange);

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function spawnParticles(x: number, y: number, count: number = 1) {
      if (isReduced) return;
      if (particles.length > 100) return;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.3 + Math.random() * 1.2;
        particles.push({
          x: x + (Math.random() - 0.5) * 4,
          y: y + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.2,
          gravity: 0.03,
          r: 1.2 + Math.random() * 2.0,
          color: HUD_PALETTE[Math.floor(Math.random() * HUD_PALETTE.length)],
          life: 0,
          maxLife: 30 + Math.floor(Math.random() * 25),
          twinkleSpeed: 0.15 + Math.random() * 0.25,
          twinklePhase: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.08,
        });
      }
    }

    function onMouseMove(e: MouseEvent) {
      if (isReduced) return;
      setIsVisible(true);
      cursorEl!.style.left = `${e.clientX}px`;
      cursorEl!.style.top = `${e.clientY}px`;

      // Spawn 1-2 glitter particles
      const count = Math.random() < 0.65 ? 2 : 1;
      spawnParticles(e.clientX, e.clientY, count);
    }

    function onMouseDown() {
      if (isReduced) return;
      setIsDown(true);
    }

    function onMouseUp() {
      if (isReduced) return;
      setIsDown(false);
    }

    function onMouseLeave() {
      setIsVisible(false);
    }

    function onMouseEnter() {
      if (!isReduced) {
        setIsVisible(true);
      }
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!isReduced && particles.length > 0) {
        particles = particles.filter((p) => p.life < p.maxLife);

        for (const p of particles) {
          p.life++;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.vx *= 0.98;
          p.rotation += p.vRot;

          const progress = p.life / p.maxLife;
          const baseAlpha = Math.max(0, 1 - progress);
          const twinkle = 0.65 + 0.35 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase);
          const alpha = baseAlpha * twinkle;

          if (alpha <= 0.01) continue;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.min(1, alpha);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.r * 2.5;

          // 4-point sparkle spark shape
          ctx.beginPath();
          ctx.moveTo(0, -p.r);
          ctx.quadraticCurveTo(0, 0, p.r, 0);
          ctx.quadraticCurveTo(0, 0, 0, p.r);
          ctx.quadraticCurveTo(0, 0, -p.r, 0);
          ctx.quadraticCurveTo(0, 0, 0, -p.r);
          ctx.closePath();
          ctx.fill();

          // Tiny bright center dot
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.4, p.r * 0.28), 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      mediaQuery.removeEventListener('change', handleMediaChange);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="sparkle-cursor-container" aria-hidden="true">
      <canvas ref={canvasRef} className="sparkle-trail-canvas" />
      <div
        ref={cursorRef}
        className={`hud-reticle-cursor ${isDown ? 'is-down' : ''} ${isVisible ? 'is-visible' : ''}`}
      >
        {/* Cockpit HUD Crosshair Reticle: Outer Circle + 4 Ticks + Center Dot */}
        <svg
          viewBox="0 0 28 28"
          className="hud-reticle-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer circle */}
          <circle
            cx="14"
            cy="14"
            r="8"
            fill="none"
            stroke="#4EEAF0"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
          {/* 4 Cardinal tick marks extending outward */}
          {/* Top tick */}
          <line x1="14" y1="2" x2="14" y2="5" stroke="#4EEAF0" strokeWidth="1.4" strokeLinecap="round" />
          {/* Bottom tick */}
          <line x1="14" y1="23" x2="14" y2="26" stroke="#4EEAF0" strokeWidth="1.4" strokeLinecap="round" />
          {/* Left tick */}
          <line x1="2" y1="14" x2="5" y2="14" stroke="#4EEAF0" strokeWidth="1.4" strokeLinecap="round" />
          {/* Right tick */}
          <line x1="23" y1="14" x2="26" y2="14" stroke="#4EEAF0" strokeWidth="1.4" strokeLinecap="round" />

          {/* Center targeting dot */}
          <circle cx="14" cy="14" r="1.8" fill="#4EEAF0" />
          <circle cx="14" cy="14" r="0.8" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
}
