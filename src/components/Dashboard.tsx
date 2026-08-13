import { useCallback, useEffect, useState } from 'react';
import type { GameState, PowerupKind, RankedTeam, Weight } from '../types';
import { rounds } from '../data/gameData';
import {
  armPowerup,
  getGameState,
  getTeam,
  submitAnswer,
  subscribe,
} from '../api/mockBackend';
import { Logo } from './Logo';
import { PositionBanner } from './RankBadge';
import { RoundHeader } from './RoundHeader';
import { PowerupTray } from './PowerupTray';
import { QuestionView } from './QuestionView';
import { MicMoment } from './MicMoment';
import { Waiting } from './Waiting';
import { Locked } from './Locked';
import { FinishedScreen } from './FinishedScreen';
import { SubmitModal } from './SubmitModal';

interface Props {
  teamId: string;
  onOpenHost: () => void;
  onClearSession: () => void;
}

export function Dashboard({ teamId, onOpenHost, onClearSession }: Props) {
  const [team, setTeam] = useState<RankedTeam | null | 'missing'>(null);
  const [gs, setGs] = useState<GameState | null>(null);
  const [modalOpen, setModalOpen] = useState<null | 'submitted' | 'timeout'>(null);

  const refresh = useCallback(async () => {
    const [t, g] = await Promise.all([getTeam(teamId), getGameState()]);
    setTeam(t === null ? 'missing' : t);
    setGs(g);
  }, [teamId]);

  useEffect(() => {
    refresh();
    const unsub = subscribe(refresh);
    return unsub;
  }, [refresh]);

  if (team === null || !gs) {
    return (
      <div className="app">
        <div className="small-muted" style={{ padding: 16 }}>
          loading…
        </div>
      </div>
    );
  }

  // Team was wiped (host reset). Show a recovery prompt.
  if (team === 'missing') {
    return (
      <div className="app">
        <div className="card">
          <div className="card-subtitle">// session error</div>
          <p className="prompt">
            // your team was not found on the server.{'\n'}// the host may have reset the
            game.
          </p>
          <button className="btn" onClick={onClearSession}>
            register again
          </button>
        </div>
      </div>
    );
  }

  const round = rounds[gs.currentRoundIdx];
  const question = round && !round.isMicMoment ? round.questions[gs.currentQIdx] : null;
  const answerForCurrent = question
    ? team.answers.find((a) => a.questionId === question.id)
    : null;
  const hasPowerups =
    team.powerups.insurance || team.powerups.amplify || team.powerups.foresight;

  async function handleSubmit(choice: number | null, weight: Weight) {
    if (!question || team === 'missing' || team === null) return;
    await submitAnswer({ teamId, questionId: question.id, choice, weight });
    setModalOpen(choice === null ? 'timeout' : 'submitted');
    await refresh();
  }

  async function handleArm(kind: PowerupKind) {
    await armPowerup(teamId, kind);
    await refresh();
  }

  return (
    <div className="app">
      <div className="app-header">
        <Logo />
        <div>
          <div className="brand-name">predictive engine</div>
          <div className="brand-sub">// coding-club</div>
        </div>
        <div className="header-team">
          <span className="team-swatch" style={{ background: team.color }} />
          <div style={{ minWidth: 0 }}>
            <div className="team-name">{team.name}</div>
            <div className="small-muted">w {team.totalWeight.toFixed(1)}</div>
          </div>
        </div>
      </div>

      <PositionBanner position={team.position} hasPowerups={hasPowerups} />

      {gs.phase === 'lobby' && <Waiting team={team} />}

      {gs.phase === 'live' && round?.isMicMoment && <MicMoment round={round} />}

      {gs.phase === 'live' && question && (
        <>
          <RoundHeader round={round} qNum={question.qNum} totalQ={round.questions.length} />
          <PowerupTray
            powerups={team.powerups}
            position={team.position}
            onArm={handleArm}
          />
          {answerForCurrent ? (
            <Locked team={team} question={question} answer={answerForCurrent} />
          ) : (
            <QuestionView
              key={question.id}
              question={question}
              team={team}
              onSubmit={handleSubmit}
            />
          )}
        </>
      )}

      {gs.phase === 'finished' && <FinishedScreen team={team} />}

      {modalOpen && (
        <SubmitModal kind={modalOpen} onClose={() => setModalOpen(null)} />
      )}

      <button
        type="button"
        className="host-fab"
        onClick={onOpenHost}
        aria-label="Open mock host controls"
      >
        [mock] host controls
      </button>
    </div>
  );
}
