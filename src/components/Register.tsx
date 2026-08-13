import { useState, type FormEvent } from 'react';
import { registerTeam } from '../api/mockBackend';
import { Background } from './Background';

interface Props {
  onRegistered: (teamId: string) => void;
}

const MEMBER_COUNT = 4;

export function Register({ onRegistered }: Props) {
  const [name, setName] = useState('');
  const [leader, setLeader] = useState('');
  const [members, setMembers] = useState<string[]>(Array(MEMBER_COUNT).fill(''));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function setMember(i: number, v: string) {
    setMembers((prev) => prev.map((m, idx) => (idx === i ? v : m)));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim())   { setErr('team name is required');   return; }
    if (!leader.trim()) { setErr('team leader is required'); return; }
    setErr(null);
    setBusy(true);
    try {
      const t = await registerTeam({ name, leader, members });
      onRegistered(t.id);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'failed to register');
      setBusy(false);
    }
  }

  return (
    <div className="register-page">
      <Background />

      <div className="register-inner">
        {/* Anchored to the phone-column, not the viewport */}
        <div className="node-schematic ns-left" aria-hidden>
          <svg viewBox="0 0 120 120">
            <circle cx="20" cy="30" r="3" fill="#8fddcc" />
            <circle cx="80" cy="20" r="2" fill="#8fddcc" opacity="0.6" />
            <circle cx="60" cy="70" r="4" fill="#8fddcc" />
            <circle cx="30" cy="95" r="2.5" fill="#8fddcc" opacity="0.7" />
            <circle cx="95" cy="80" r="3" fill="#8fddcc" opacity="0.5" />
            <line x1="20" y1="30" x2="60" y2="70" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
            <line x1="80" y1="20" x2="60" y2="70" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
            <line x1="60" y1="70" x2="30" y2="95" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
            <line x1="60" y1="70" x2="95" y2="80" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
          </svg>
        </div>
        <div className="node-schematic ns-right" aria-hidden>
          <svg viewBox="0 0 120 120">
            <circle cx="30" cy="20" r="2.5" fill="#8fddcc" opacity="0.6" />
            <circle cx="70" cy="50" r="4" fill="#8fddcc" />
            <circle cx="20" cy="80" r="3" fill="#8fddcc" opacity="0.7" />
            <circle cx="90" cy="90" r="2" fill="#8fddcc" opacity="0.5" />
            <circle cx="100" cy="30" r="3" fill="#8fddcc" opacity="0.6" />
            <line x1="30" y1="20" x2="70" y2="50" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
            <line x1="70" y1="50" x2="20" y2="80" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
            <line x1="70" y1="50" x2="100" y2="30" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
            <line x1="70" y1="50" x2="90" y2="90" stroke="#8fddcc" strokeWidth="0.5" opacity="0.4" />
          </svg>
        </div>

        <div className="float-tag ft-top-l"><span className="dot" /> Node 001</div>
        <div className="float-tag ft-top-r"><span className="dot warn" /> 30 Clusters</div>
        <div className="float-tag ft-mid-l"><span className="dot" /> Layer 01</div>
        <div className="float-tag ft-mid-r"><span className="dot pink" /> Signal Live</div>
        <div className="float-tag ft-bot-l"><span className="dot" /> Weight 0.0</div>
        <div className="float-tag ft-bot-r"><span className="dot" /> Sync OK</div>

        <div className="hero">
          <div className="hero-eyebrow">Coding Club &middot; RVCE</div>
          <h1 className="hero-title">The Predictive<br />Engine</h1>
        </div>

        <div className="section-label">Register Team</div>

        <form className="card register-card" onSubmit={submit}>
          <label className="field-label" htmlFor="team-name">Team Name</label>
          <div className="input-wrap">
            <input
              id="team-name"
              className="text-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Neural Nomads"
              maxLength={40}
              required
              autoComplete="off"
              autoCapitalize="words"
            />
          </div>

          <label className="field-label" style={{ marginTop: 18 }} htmlFor="team-leader">
            Team Leader
          </label>
          <div className="input-wrap">
            <input
              id="team-leader"
              className="text-input"
              value={leader}
              onChange={(e) => setLeader(e.target.value)}
              placeholder="leader name"
              maxLength={40}
              required
              autoComplete="off"
              autoCapitalize="words"
            />
          </div>

          <label className="field-label" style={{ marginTop: 18 }}>Members</label>
          {members.map((m, i) => (
            <div key={i} className="member-row">
              <span className="member-index">{i + 1}</span>
              <div className="input-wrap flex-1">
                <input
                  className="text-input"
                  value={m}
                  onChange={(e) => setMember(i, e.target.value)}
                  placeholder={`member ${i + 1}`}
                  maxLength={40}
                  autoComplete="off"
                  autoCapitalize="words"
                />
              </div>
            </div>
          ))}

          {err && <div className="err">{err}</div>}
          <button type="submit" className="btn" disabled={busy} style={{ marginTop: 20 }}>
            {busy ? 'Registering…' : 'Register Team →'}
          </button>
        </form>

        <div className="cluster-hint">
          Once registered, choose one of 30 clusters — first come, first locked.
        </div>
      </div>
    </div>
  );
}
