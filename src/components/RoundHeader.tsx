import type { Round } from '../types';

interface Props {
  round: Round;
  qNum: number;
  totalQ: number;
}

const TAG_CLASS: Record<number, string> = { 1:'', 2:'r2', 3:'r3', 4:'r4', 5:'r5' };

export function RoundHeader({ round, qNum, totalQ }: Props) {
  const tagCls = TAG_CLASS[round.id] ?? '';
  return (
    <div className="round-strip">
      <span className={`round-tag ${tagCls}`}>{round.label}</span>
      <div style={{ minWidth: 0 }}>
        <div className="round-title">{round.title}</div>
        <div className="round-sub">{round.subtitle}</div>
      </div>
      <div className="question-index">
        Q{qNum}
        <span className="muted">/{totalQ}</span>
      </div>
    </div>
  );
}
