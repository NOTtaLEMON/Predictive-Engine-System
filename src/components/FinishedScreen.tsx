import type { RankedTeam } from '../types';

interface Props {
  team: RankedTeam;
  onLeave: () => void;
}

export function FinishedScreen({ team, onLeave }: Props) {
  const correct = team.answers.filter((a) => a.correct).length;
  const total = team.answers.length;
  return (
    <div className="finished">
      <h1>Nice work</h1>
      <div className="small-muted">Training rounds complete</div>
      <div className="final-weight">{team.totalWeight.toFixed(1)}</div>
      <div className="small-muted">final weight · rank #{team.position}</div>
      <div style={{ marginTop: 18 }} className="small-muted">
        {correct} correct out of {total} answered
      </div>
      <div style={{ marginTop: 24 }}>
        <button className="btn ghost" onClick={onLeave}>
          Back to team select
        </button>
      </div>
    </div>
  );
}
