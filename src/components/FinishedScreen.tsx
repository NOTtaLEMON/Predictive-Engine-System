import type { RankedTeam } from '../types';

interface Props {
  team: RankedTeam;
}

export function FinishedScreen({ team }: Props) {
  const correct = team.answers.filter((a) => a.correct).length;
  const total = team.answers.length;
  return (
    <div className="finished">
      <div className="f-label">Training Complete</div>
      <div className="final-weight">{team.totalWeight.toFixed(1)}</div>
      <div className="small-muted">Final Weight</div>
      <div className="small-muted" style={{ marginTop: 12 }}>
        {correct} correct out of {total} answered
      </div>
    </div>
  );
}
