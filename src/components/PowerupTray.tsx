import type { PowerupKind, Powerups } from '../types';

interface Props {
  powerups: Powerups;
  position: number;
  onArm: (kind: PowerupKind) => void;
}

const META: Record<PowerupKind, { icon: string; name: string; desc: string }> = {
  insurance: {
    icon: '🛡',
    name: 'Insurance',
    desc: 'Next wrong answer costs 0 weight',
  },
  amplify: {
    icon: '⚡',
    name: 'Amplify',
    desc: 'Next correct answer doubles gain',
  },
  foresight: {
    icon: '👁',
    name: 'Foresight',
    desc: 'See the room-wide vote split',
  },
};

export function PowerupTray({ powerups, position, onArm }: Props) {
  const isTop3 = position <= 3;
  const anyAvailable = powerups.insurance || powerups.amplify || powerups.foresight;

  if (!isTop3 || !anyAvailable) {
    return (
      <div className="powerups-locked">
        {isTop3
          ? 'All powerups used — good luck without them'
          : 'Powerups unlock for the top 3 after Round 3'}
      </div>
    );
  }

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
            <span className="p-desc">{armed ? 'Armed for next Q' : META[kind].desc}</span>
          </button>
        );
      })}
    </div>
  );
}
