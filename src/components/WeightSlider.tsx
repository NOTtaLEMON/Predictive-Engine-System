import type { Weight } from '../types';

interface Props {
  value: Weight;
  onChange: (w: Weight) => void;
  disabled?: boolean;
}

export function WeightSlider({ value, onChange, disabled }: Props) {
  return (
    <div className="slider-block">
      <div className="slider-value">
        <span className="mul">×</span>
        {value.toFixed(1)}
      </div>
      <input
        type="range"
        min={0.5}
        max={1.5}
        step={0.1}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Math.round(parseFloat(e.target.value) * 10) / 10)}
        className="range"
        aria-label="Confidence weight"
      />
      <div className="slider-scale">
        <span>×0.5</span>
        <span>×1.0</span>
        <span>×1.5</span>
      </div>
      <div className="slider-hint">
        <span>// low confidence ←</span>
        <span>→ high confidence</span>
      </div>
    </div>
  );
}
