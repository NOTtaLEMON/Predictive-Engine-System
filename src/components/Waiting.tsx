import type { RankedTeam } from '../types';

interface Props {
  team: RankedTeam;
}

export function Waiting({ team }: Props) {
  return (
    <div className="waiting">
      <div className="prompt-line">
        <span className="prompt-caret">$</span>
        waiting for host to start round
        <span className="dot-anim">.</span>
        <span className="dot-anim">.</span>
        <span className="dot-anim">.</span>
      </div>
      <div className="team-line">
        <span className="team-swatch" style={{ background: team.color }} />
        <span className="team-name">{team.name}</span>
      </div>
      <div className="members-note">
        {team.members.length + 1} on team · initial weight {team.totalWeight.toFixed(1)}
      </div>
    </div>
  );
}
