import type { Round } from '../types';

interface Props {
  round: Round;
  qNum: number;
  totalQ: number;
}

const TAG_TONE = ['yellow', 'blue', 'green', 'pink', 'orange'];

export function RoundHeader({ round, qNum, totalQ }: Props) {
  const tone = TAG_TONE[round.id % TAG_TONE.length] || 'yellow';
  return (
    <div className="round-strip">
      <span className={`round-tag ${tone}`}>{round.label}</span>
      <div style={{ minWidth: 0 }}>
        <div className="round-title">{round.title}</div>
        <div className="round-sub">{round.subtitle}</div>
      </div>
      <div className="question-index">
        Q{qNum} <span style={{ opacity: 0.5 }}>/ {totalQ}</span>
      </div>
    </div>
  );
}
