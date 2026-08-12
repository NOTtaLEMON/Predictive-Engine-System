import type { Weight } from '../types';

interface Props {
  value: Weight;
  onChange: (w: Weight) => void;
  disabled?: boolean;
}

export function WeightPicker({ value, onChange, disabled }: Props) {
  return (
    <div className="weight-row" role="radiogroup" aria-label="Confidence weight">
      <button
        type="button"
        role="radio"
        aria-checked={value === 0.5}
        disabled={disabled}
        className={`weight-chip ${value === 0.5 ? 'selected low' : ''}`}
        onClick={() => onChange(0.5)}
      >
        <span className="label">low confidence</span>
        ×0.5
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={value === 1.5}
        disabled={disabled}
        className={`weight-chip ${value === 1.5 ? 'selected high' : ''}`}
        onClick={() => onChange(1.5)}
      >
        <span className="label">high confidence</span>
        ×1.5
      </button>
    </div>
  );
}
