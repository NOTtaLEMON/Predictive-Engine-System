import type { Round } from '../types';

export function MicMoment({ round }: { round: Round }) {
  return (
    <div className="mic-moment">
      <div className="mic-icon" aria-hidden>🎤</div>
      <h1>{round.title}</h1>
      <p className="sub">{round.subtitle}</p>
      <div className="note">// put your phones down · wait for host</div>
    </div>
  );
}
