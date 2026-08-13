import type { RankedTeam } from '../types';

interface Props {
  team: RankedTeam;
}

export function Waiting({ team }: Props) {
  return (
    <div className="waiting">
      <div className="waiting-graphic" aria-hidden />
      <div className="waiting-title">Waiting for Host</div>
      <div className="waiting-sub">The host will start the round shortly.</div>
      <div className="prompt-line">
        Standby
        <span className="dot-anim">.</span>
        <span className="dot-anim">.</span>
        <span className="dot-anim">.</span>
      </div>
      <div className="team-line">
        <span className="team-swatch" style={{ background: team.color }} />
        <span className="team-name">{team.name}</span>
      </div>
      <div className="members-note">
        {team.members.length + 1} on team · Starting weight {team.totalWeight.toFixed(1)}
      </div>
    </div>
  );
}
