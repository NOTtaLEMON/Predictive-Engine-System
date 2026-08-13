import { useEffect, useRef } from 'react';

/**
 * Ambient background: layered stars, aurora blob, floating particles,
 * and a soft radial glow that follows the pointer.
 */
export function Background() {
  const glowRef = useRef<HTMLDivElement | null>(null);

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

  // Particles rendered once — CSS animations do the rest
  const particles = Array.from({ length: 18 }, (_, i) => i);

  return (
    <div className="bg-fx" aria-hidden>
      <div className="stars" />
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />
      <div className="pointer-glow" ref={glowRef} />
      <div className="particles">
        {particles.map((i) => (
          <span key={i} className={`particle p-${i % 6}`} style={{ '--i': i } as React.CSSProperties} />
        ))}
      </div>
      <svg className="grid-overlay" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M8 0H0V8" fill="none" stroke="rgba(143,221,204,0.05)" strokeWidth="0.15" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#grid)" />
      </svg>
    </div>
  );
}
