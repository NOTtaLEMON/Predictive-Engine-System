import { useCallback, useRef, useState, type PointerEvent } from 'react';
import type { Weight } from '../types';

interface Props {
  value: Weight;
  onChange: (w: Weight) => void;
  disabled?: boolean;
}

// SVG viewBox is 240×160. Arc centre (120, 130), radius 96, half-circle on top.
const CX = 120;
const CY = 130;
const R  = 96;
const MIN_W = 0.5;
const MAX_W = 1.5;

/** Map weight → angle in radians (π at min, 0 at max). */
function weightToAngle(w: number): number {
  const t = (w - MIN_W) / (MAX_W - MIN_W);
  return Math.PI * (1 - t);
}

/** Map angle (0..π) → weight, snapped to 0.1 steps. */
function angleToWeight(a: number): Weight {
  const clamped = Math.max(0, Math.min(Math.PI, a));
  const t = 1 - clamped / Math.PI;
  const raw = MIN_W + t * (MAX_W - MIN_W);
  return Math.round(raw * 10) / 10 as Weight;
}

function polar(a: number, radius: number = R) {
  return { x: CX + radius * Math.cos(a), y: CY - radius * Math.sin(a) };
}

/** SVG arc path from angle a1 → a2 (both in radians on the upper half). */
function arcPath(a1: number, a2: number, radius: number = R) {
  const p1 = polar(a1, radius);
  const p2 = polar(a2, radius);
  const sweep = a1 > a2 ? 1 : 0;
  return `M ${p1.x} ${p1.y} A ${radius} ${radius} 0 0 ${sweep} ${p2.x} ${p2.y}`;
}

export function WeightSlider({ value, onChange, disabled }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const setFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const sx = (clientX - rect.left) * (240 / rect.width);
      const sy = (clientY - rect.top)  * (160 / rect.height);
      const dx = sx - CX;
      const dy = CY - sy;
      const a  = Math.atan2(dy, dx);
      const w  = angleToWeight(a);
      if (w !== value) {
        onChange(w);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate?.(4);
        }
      }
    },
    [onChange, value]
  );

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (disabled) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDragging(true);
    setFromPointer(e.clientX, e.clientY);
  }
  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    if (!dragging || disabled) return;
    setFromPointer(e.clientX, e.clientY);
  }
  function onPointerUp() { setDragging(false); }

  function step(delta: number) {
    if (disabled) return;
    const next = Math.round(Math.max(MIN_W, Math.min(MAX_W, value + delta)) * 10) / 10 as Weight;
    if (next !== value) onChange(next);
  }

  const angle = weightToAngle(value);
  const handle = polar(angle);
  const bgArc = arcPath(Math.PI, 0);
  const fillArc = arcPath(Math.PI, angle);

  // 11 tick marks for 0.5..1.5 in 0.1 steps
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const w = MIN_W + i * 0.1;
    const a = weightToAngle(w);
    const outer = polar(a, R + 4);
    const inner = polar(a, R - 8);
    const isMajor = i === 0 || i === 5 || i === 10;
    return { key: i, w, x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y, major: isMajor };
  });

  return (
    <div className={`dial-block${dragging ? ' dragging' : ''}${disabled ? ' disabled' : ''}`}>
      <div className="dial-wrap">
        <button
          type="button"
          className="dial-step minus"
          onClick={() => step(-0.1)}
          disabled={disabled || value <= MIN_W}
          aria-label="Decrease confidence"
        >−</button>

        <svg
          ref={svgRef}
          viewBox="0 0 240 160"
          className="dial-svg"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="slider"
          aria-valuemin={MIN_W}
          aria-valuemax={MAX_W}
          aria-valuenow={value}
          aria-label="Confidence weight"
        >
          <defs>
            <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%"   stopColor="#8fddcc" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#a8ecdc" stopOpacity="1"   />
            </linearGradient>
            <filter id="arcGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Ambient outer glow ring */}
          <circle cx={CX} cy={CY} r={R + 14} fill="none"
                  stroke="rgba(143,221,204,0.06)" strokeWidth={1} />

          {/* Track */}
          <path d={bgArc} fill="none"
                stroke="rgba(143,221,204,0.14)" strokeWidth={8} strokeLinecap="round" />

          {/* Ticks */}
          {ticks.map((t) => (
            <line key={t.key}
                  x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
                  stroke={t.major ? 'rgba(143,221,204,0.7)' : 'rgba(143,221,204,0.25)'}
                  strokeWidth={t.major ? 1.5 : 1}
                  strokeLinecap="round" />
          ))}

          {/* Filled arc */}
          <path d={fillArc} fill="none"
                stroke="url(#arcGrad)" strokeWidth={8} strokeLinecap="round"
                filter="url(#arcGlow)" />

          {/* Labels */}
          <text x={polar(Math.PI, R - 24).x} y={polar(Math.PI, R - 24).y + 4}
                textAnchor="middle" className="dial-tick-label">×0.5</text>
          <text x={polar(Math.PI / 2, R + 22).x} y={polar(Math.PI / 2, R + 22).y}
                textAnchor="middle" className="dial-tick-label">×1.0</text>
          <text x={polar(0, R - 24).x} y={polar(0, R - 24).y + 4}
                textAnchor="middle" className="dial-tick-label">×1.5</text>

          {/* Handle */}
          <circle cx={handle.x} cy={handle.y} r={dragging ? 14 : 11}
                  fill="#0a1a22"
                  stroke="#a8ecdc" strokeWidth={2.5}
                  filter="url(#arcGlow)" />
          <circle cx={handle.x} cy={handle.y} r={4}
                  fill="#a8ecdc" filter="url(#arcGlow)" />
        </svg>

        <button
          type="button"
          className="dial-step plus"
          onClick={() => step(0.1)}
          disabled={disabled || value >= MAX_W}
          aria-label="Increase confidence"
        >+</button>
      </div>

      {/* Centre readout — absolutely positioned over the dial */}
      <div className="dial-readout" aria-hidden>
        <span className="dial-mul">×</span>
        <span className="dial-val">{value.toFixed(1)}</span>
      </div>

      <div className="dial-hint">
        {dragging ? 'Release to lock' : 'Drag the ring or tap ± to set confidence'}
      </div>

      {/* Hidden native input for keyboard accessibility */}
      <input
        type="range"
        className="dial-a11y"
        min={MIN_W}
        max={MAX_W}
        step={0.1}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Math.round(parseFloat(e.target.value) * 10) / 10 as Weight)}
        aria-label="Confidence weight"
        tabIndex={0}
      />
    </div>
  );
}
