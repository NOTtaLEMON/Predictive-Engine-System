import type { RankedTeam } from '../types';

interface Props {
  team: RankedTeam;
}

export function FinishedScreen({ team }: Props) {
  const correct = team.answers.filter((a) => a.correct).length;
  const total = team.answers.length;
  return (
    <div className="finished">
      <p className="prompt">// training complete</p>
      <div className="final-weight">{team.totalWeight.toFixed(1)}</div>
      <div className="small-muted">final weight · rank #{team.position}</div>
      <div className="small-muted" style={{ marginTop: 12 }}>
        {correct} correct / {total} answered
      </div>
    </div>
  );
}
