import { useEffect, useState } from 'react';
import type { RankedTeam } from '../types';
import { listTeams, subscribe } from '../api/mockBackend';
import { Logo } from './Logo';
import { RankBadge } from './RankBadge';

interface Props {
  onPick: (teamId: string) => void;
}

export function TeamSelect({ onPick }: Props) {
  const [teams, setTeams] = useState<RankedTeam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    listTeams().then((t) => {
      if (alive) {
        setTeams(t);
        setLoading(false);
      }
    });
    const unsub = subscribe(() => {
      listTeams().then((t) => {
        if (alive) setTeams(t);
      });
    });
    return () => {
      alive = false;
      unsub();
    };
  }, []);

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
      </div>

      <h1 className="page-title">Pick your team</h1>
      <div className="card tinted">
        <div className="card-subtitle">One phone per team</div>
        <div className="small-muted">
          Whoever&apos;s holding the phone locks in the answer. Rankings update after
          every submission.
        </div>
      </div>

      {loading ? (
        <div className="small-muted" style={{ padding: 12 }}>
          Loading teams…
        </div>
      ) : (
        <div className="team-select-grid">
          {teams.map((t) => (
            <button
              key={t.id}
              type="button"
              className="team-card"
              onClick={() => onPick(t.id)}
            >
              <span className="team-swatch" style={{ background: t.color }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="name">{t.name}</div>
                <div className="meta">weight {t.totalWeight.toFixed(1)}</div>
              </div>
              <RankBadge position={t.position} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
