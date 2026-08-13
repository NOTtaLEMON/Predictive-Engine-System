import type { PowerupKind, Powerups } from '../types';

interface Props {
  powerups: Powerups;
  position: number;
  onArm: (kind: PowerupKind) => void;
}

const META: Record<PowerupKind, { tag: string; name: string; desc: string }> = {
  insurance: { tag: 'INS', name: 'Insurance', desc: 'Next wrong = 0 loss' },
  amplify:   { tag: 'AMP', name: 'Amplify',   desc: 'Next correct = 2× gain' },
  foresight: { tag: 'FRS', name: 'Foresight', desc: 'See vote split' },
};

export function PowerupTray({ powerups, position, onArm }: Props) {
  const isTop3 = position <= 3;
  const anyOwned = powerups.insurance || powerups.amplify || powerups.foresight;

  // Hide the tray entirely until R3 grants powerups (and only for top 3).
  if (!isTop3 || !anyOwned) return null;

  return (
    <div className="powerups" role="group" aria-label="Powerups">
      {(Object.keys(META) as PowerupKind[]).map((kind) => {
        const owned = powerups[kind];
        const armed = powerups.armed === kind;
        const cls = owned ? (armed ? 'powerup armed' : 'powerup') : 'powerup used';
        return (
          <button
            key={kind}
            type="button"
            className={cls}
            disabled={!owned}
            onClick={() => onArm(kind)}
            aria-pressed={armed}
          >
            <span className="p-icon">{META[kind].tag}</span>
            <span className="p-name">{META[kind].name}</span>
            <span className="p-desc">{armed ? 'ARMED' : META[kind].desc}</span>
          </button>
        );
      })}
    </div>
  );
}
