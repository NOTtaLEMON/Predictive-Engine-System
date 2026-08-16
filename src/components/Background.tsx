import { useEffect, useRef } from 'react';

/**
 * Spaceship Cockpit Background:
 *  - Two-layer twinkling starfield (small white & cyan dots, sine-wave twinkle per star)
 *  - Cyan-tinted shooting stars
 *  - Upper teal-cyan glow + Lower maroon/red corner glow
 *  - Fixed graph-paper grid overlay with radial fade mask
 *  - Pointer glow follower
 */
export function Background() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef   = useRef<HTMLDivElement | null>(null);

  // ── Two-Layer Starfield Canvas ────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface Star {
      x: number; y: number;
      r: number;
      baseOpacity: number;
      phase: number;
      speed: number;
      layer: 1 | 2; // Layer 1 = far/slow, Layer 2 = near/bright
      color: string;
    }

    interface Shooter {
      x: number; y: number;
      dx: number; dy: number;
      len: number;
      alpha: number;
      decay: number;
    }

    let stars: Star[] = [];
    let shooters: Shooter[] = [];
    let raf = 0;
    let t = 0;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      buildStars();
    }

    function buildStars() {
      const area = canvas!.width * canvas!.height;
      const count = Math.min(Math.floor(area / 2400), 380);
      const starColors = ['#FFFFFF', '#DFF9FA', '#4EEAF0', '#7DF9FF'];

      stars = Array.from({ length: count }, () => {
        const isNear = Math.random() < 0.35;
        return {
          x: Math.random() * canvas!.width,
          y: Math.random() * canvas!.height,
          r: isNear ? 0.8 + Math.random() * 1.2 : 0.4 + Math.random() * 0.6,
          baseOpacity: isNear ? 0.45 + Math.random() * 0.5 : 0.25 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: isNear ? 0.0015 + Math.random() * 0.0025 : 0.0006 + Math.random() * 0.0015,
          layer: isNear ? 2 : 1,
          color: starColors[Math.floor(Math.random() * starColors.length)],
        };
      });
    }

    function spawnShooter() {
      const w = canvas!.width;
      const x = Math.random() * w;
      const y = Math.random() * canvas!.height * 0.45;
      const angle = (Math.PI / 5) + Math.random() * (Math.PI / 8);
      const speed = 7 + Math.random() * 5;
      shooters.push({
        x, y,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        len: 70 + Math.random() * 70,
        alpha: 0.85,
        decay: 0.012 + Math.random() * 0.008,
      });
    }

    function draw() {
      if (!ctx || !canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      t++;

      // Draw stars
      for (const s of stars) {
        const opacity = prefersReduced
          ? s.baseOpacity
          : s.baseOpacity * (0.45 + 0.55 * Math.sin(t * s.speed + s.phase));

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.color === '#FFFFFF'
          ? `rgba(255,255,255,${opacity.toFixed(3)})`
          : `rgba(78,234,240,${opacity.toFixed(3)})`;
        ctx.fill();
      }

      // Draw occasional cyan shooting stars
      if (!prefersReduced) {
        if (Math.random() < 0.009 && shooters.length < 2) {
          spawnShooter();
        }

        shooters = shooters.filter((sh) => sh.alpha > 0.02);
        for (const sh of shooters) {
          const grad = ctx.createLinearGradient(
            sh.x - sh.dx * (sh.len / 8),
            sh.y - sh.dy * (sh.len / 8),
            sh.x, sh.y
          );
          grad.addColorStop(0, `rgba(78,234,240,0)`);
          grad.addColorStop(0.6, `rgba(78,234,240,${(sh.alpha * 0.6).toFixed(3)})`);
          grad.addColorStop(1, `rgba(223,249,250,${sh.alpha.toFixed(3)})`);

          ctx.beginPath();
          ctx.moveTo(sh.x - sh.dx * (sh.len / 8), sh.y - sh.dy * (sh.len / 8));
          ctx.lineTo(sh.x, sh.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          sh.x += sh.dx;
          sh.y += sh.dy;
          sh.alpha -= sh.decay;
        }
      }

      raf = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  // ── Pointer Glow Follower ─────────────────────────────────────
  useEffect(() => {
    const el = glowRef.current;
    if (!el) return;

    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;

    function onMove(e: MouseEvent | TouchEvent) {
      const p = 'touches' in e ? e.touches[0] : (e as MouseEvent);
      if (!p) return;
      tx = p.clientX;
      ty = p.clientY;
    }
    function frame() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      if (el) el.style.transform = `translate(${cx - 240}px, ${cy - 240}px)`;
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="bg-fx" aria-hidden="true">
      {/* Canvas 2-layer starfield */}
      <canvas className="star-canvas" ref={canvasRef} />

      {/* Two soft cockpit glows: Upper Teal-Cyan + Lower Maroon-Red */}
      <div className="cockpit-glow glow-upper-cyan" />
      <div className="cockpit-glow glow-lower-maroon" />

      {/* Cursor interactive cyan glow */}
      <div className="pointer-glow" ref={glowRef} />

      {/* Fixed 36px Graph-Paper Grid with radial fade mask */}
      <div className="hud-graph-grid" />
    </div>
  );
}
