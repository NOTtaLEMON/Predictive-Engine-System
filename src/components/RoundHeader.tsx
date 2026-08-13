import type { Round } from '../types';

interface Props {
  round: Round;
  qNum: number;
  totalQ: number;
}

export function RoundHeader({ round, qNum, totalQ }: Props) {
  return (
    <div className="round-strip">
      <span className="round-tag">{round.label}</span>
      <div style={{ minWidth: 0 }}>
        <div className="round-title">{round.title}</div>
        <div className="round-sub">// {round.subtitle}</div>
      </div>
      <div className="question-index">
        Q{qNum}
        <span className="muted">/{totalQ}</span>
      </div>
    </div>
  );
}
