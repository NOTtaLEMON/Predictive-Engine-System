import type { Round } from '../types';

export function MicMoment({ round }: { round: Round }) {
  return (
    <div className="mic-moment">
      <div className="mic-icon" aria-hidden>
        <svg viewBox="0 0 40 40" width="48" height="48">
          <rect x="15" y="6" width="10" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M10 20 a10 10 0 0 0 20 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="30" x2="20" y2="35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="14" y1="35" x2="26" y2="35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <h1>{round.title}</h1>
      <p className="sub">{round.subtitle}</p>
      <div className="note">Put your phones down and wait for the host</div>
    </div>
  );
}
