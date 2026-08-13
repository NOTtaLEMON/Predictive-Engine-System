import type { PowerupKind, Powerups } from '../types';

interface Props {
  powerups: Powerups;
  position: number;
  onArm: (kind: PowerupKind) => void;
}

const META: Record<PowerupKind, { icon: string; name: string; desc: string }> = {
  insurance: {
    icon: '[ ! ]',
    name: 'insurance',
    desc: 'next wrong = 0 loss',
  },
  amplify: {
    icon: '[ 2x ]',
    name: 'amplify',
    desc: 'next correct = 2x gain',
  },
  foresight: {
    icon: '[ ? ]',
    name: 'foresight',
    desc: 'see vote split',
  },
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
            <span className="p-icon">{META[kind].icon}</span>
            <span className="p-name">{META[kind].name}</span>
            <span className="p-desc">{armed ? 'armed' : META[kind].desc}</span>
          </button>
        );
      })}
    </div>
  );
}
