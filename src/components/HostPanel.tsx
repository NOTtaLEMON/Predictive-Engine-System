import { useEffect, useState } from 'react';
import type { GameState, RankedTeam } from '../types';
import {
  getGameState,
  hostAdvance,
  hostReset,
  hostStartGame,
  listTeams,
  subscribe,
} from '../api/mockBackend';
import { rounds } from '../data/gameData';
import { Logo } from './Logo';
import { Background } from './Background';
import { TelemetryStrip } from './TelemetryStrip';

interface Props {
  onExit: () => void;
}

export function HostPanel({ onExit }: Props) {
  const [gs, setGs] = useState<GameState | null>(null);
  const [teams, setTeams] = useState<RankedTeam[]>([]);

  useEffect(() => {
    const refresh = async () => {
      setGs(await getGameState());
      setTeams(await listTeams());
    };
    refresh();
    const unsub = subscribe(refresh);
    return unsub;
  }, []);

  if (!gs) return null;

  const round = rounds[gs.currentRoundIdx];
  const question = round && !round.isMicMoment ? round.questions[gs.currentQIdx] : null;
  const isLastQOfRound =
    round && !round.isMicMoment && gs.currentQIdx + 1 >= round.questions.length;

  return (
    <div className="register-page hud-theme">
      <Background />
      <TelemetryStrip />
      <div className="register-inner" style={{ maxWidth: 560 }}>
        <div className="app-header">
          <Logo />
          <div>
            <div className="brand-name">Host Controls</div>
            <div className="brand-sub">Mock — In-Memory Backend</div>
          </div>
        </div>

        <div className="card">
          <div className="card-subtitle">Game State</div>
          <div className="stat-row">
            <div>
              <span className="k">phase</span>
              <span className="v">{gs.phase}</span>
            </div>
            <div>
              <span className="k">round</span>
              <span className="v">
                {round ? `${round.label} · ${round.title}` : '—'}
              </span>
            </div>
            <div>
              <span className="k">question</span>
              <span className="v">
                {question
                  ? `Q${question.qNum} / ${round.questions.length}`
                  : round?.isMicMoment
                  ? 'mic moment'
                  : '—'}
              </span>
            </div>
            <div>
              <span className="k">teams</span>
              <span className="v">{teams.length}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-subtitle">Actions</div>
          {gs.phase === 'lobby' && (
            <button
              className="btn"
              onClick={() => hostStartGame()}
              disabled={teams.length === 0}
            >
              start round 1 →
            </button>
          )}
          {gs.phase === 'live' && (
            <button className="btn" onClick={() => hostAdvance()}>
              {round?.isMicMoment
                ? 'end mic moment · next round →'
                : isLastQOfRound
                ? 'finish round · next →'
                : 'next question →'}
            </button>
          )}
          {gs.phase === 'finished' && (
            <div className="small-muted">game ended — reset to start over</div>
          )}
          <button
            className="btn ghost small"
            onClick={() => hostReset()}
            style={{ marginTop: 10 }}
          >
            reset all data
          </button>
        </div>

        <div className="card">
          <div className="card-subtitle">Teams (Ranked)</div>
          {teams.length === 0 ? (
            <div className="small-muted">no teams registered yet</div>
          ) : (
            <ul className="host-team-list">
              {teams.map((t) => (
                <li key={t.id}>
                  <span className="rank">#{t.position}</span>
                  <span className="team-swatch" style={{ background: t.color }} />
                  <span className="name">{t.name}</span>
                  <span className="w">{t.totalWeight.toFixed(1)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button className="btn ghost" onClick={onExit}>
          ← back to team view
        </button>
      </div>
    </div>
  );
}
