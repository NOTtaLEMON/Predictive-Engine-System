import type { Round } from '../types';

interface Props {
  round: Round;
  onAcknowledge: () => void;
}

export function MicMoment({ round, onAcknowledge }: Props) {
  return (
    <div className="mic-moment">
      <div className="mic-icon" aria-hidden>
        🎤
      </div>
      <h1>{round.title}</h1>
      <p className="sub">{round.subtitle}</p>
      <div className="note">Put your phones down · listen to the room</div>
      <button type="button" className="btn" onClick={onAcknowledge}>
        We&apos;re back — continue
      </button>
    </div>
  );
}
