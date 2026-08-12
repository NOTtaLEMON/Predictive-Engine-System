import { useCallback, useEffect, useState } from 'react';
import type { PowerupKind, RankedTeam, Weight } from '../types';
import { rounds } from '../data/gameData';
import {
  acknowledgeMicMoment,
  armPowerup,
  getTeam,
  submitAnswer,
  subscribe,
} from '../api/mockBackend';
import { Logo } from './Logo';
import { RankBadge, PositionBanner } from './RankBadge';
import { RoundHeader } from './RoundHeader';
import { PowerupTray } from './PowerupTray';
import { QuestionView } from './QuestionView';
import { MicMoment } from './MicMoment';
import { FinishedScreen } from './FinishedScreen';

interface Props {
  teamId: string;
  onLeave: () => void;
}

type Toast = { kind: 'good' | 'bad' | 'info'; text: string } | null;

export function Dashboard({ teamId, onLeave }: Props) {
  const [team, setTeam] = useState<RankedTeam | null>(null);
  const [toast, setToast] = useState<Toast>(null);

  const refresh = useCallback(async () => {
    const t = await getTeam(teamId);
    setTeam(t);
  }, [teamId]);

  useEffect(() => {
    refresh();
    const unsub = subscribe(() => {
      refresh();
    });
    return unsub;
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  if (!team) {
    return (
      <div className="app">
        <div className="small-muted" style={{ padding: 16 }}>
          Loading team…
        </div>
      </div>
    );
  }

  const { roundIdx, qIdx } = team.cursor;
  const round = rounds[roundIdx];
  const finished = !round;

  async function handleSubmit(choice: number | null, weight: Weight) {
    if (!round || round.isMicMoment) return;
    const question = round.questions[qIdx];
    const res = await submitAnswer({
      teamId,
      questionId: question.id,
      choice,
      weight,
    });
    if (choice === null) {
      setToast({ kind: 'info', text: 'Time up — no weight change' });
    } else if (res.correct) {
      setToast({
        kind: 'good',
        text: `Correct · +${res.weightGained.toFixed(1)} weight`,
      });
    } else {
      setToast({
        kind: 'bad',
        text:
          res.weightGained === 0
            ? 'Wrong · insurance shielded the loss'
            : `Wrong · ${res.weightGained.toFixed(1)} weight`,
      });
    }
    await refresh();
  }

  async function handleArm(kind: PowerupKind) {
    await armPowerup(teamId, kind);
    await refresh();
  }

  async function handleMicAck() {
    await acknowledgeMicMoment(teamId);
    await refresh();
  }

  return (
    <div className="app">
      <div className="app-header">
        <div className="brand">
          <Logo />
          <div>
            <div className="brand-name">Predictive Engine</div>
            <div className="brand-sub">Coding Club · 2026</div>
          </div>
        </div>
        <div className="header-team">
          <span className="team-swatch" style={{ background: team.color }} />
          <div style={{ minWidth: 0 }}>
            <div className="team-name">{team.name}</div>
            <div className="small-muted">weight {team.totalWeight.toFixed(1)}</div>
          </div>
          <RankBadge position={team.position} />
        </div>
      </div>

      <PositionBanner position={team.position} />

      {finished ? (
        <FinishedScreen team={team} onLeave={onLeave} />
      ) : round.isMicMoment ? (
        <MicMoment round={round} onAcknowledge={handleMicAck} />
      ) : (
        <>
          <RoundHeader
            round={round}
            qNum={round.questions[qIdx].qNum}
            totalQ={round.questions.length}
          />
          <PowerupTray
            powerups={team.powerups}
            position={team.position}
            onArm={handleArm}
          />
          <QuestionView
            key={round.questions[qIdx].id}
            question={round.questions[qIdx]}
            clue={round.clue}
            team={team}
            onSubmit={handleSubmit}
          />
        </>
      )}

      <div style={{ textAlign: 'center', marginTop: 12 }}>
        <button className="btn ghost small" onClick={onLeave}>
          Switch team
        </button>
      </div>

      {toast && <div className={`toast ${toast.kind}`}>{toast.text}</div>}
    </div>
  );
}
