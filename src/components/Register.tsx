import { useState, type FormEvent } from 'react';
import { registerTeam } from '../api/mockBackend';
import { Logo } from './Logo';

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
    if (!name.trim()) {
      setErr('team name is required');
      return;
    }
    if (!leader.trim()) {
      setErr('team leader is required');
      return;
    }
    setErr(null);
    setBusy(true);
    try {
      const t = await registerTeam({ name, leader, members });
      onRegistered(t.id);
    } catch (ex) {
      const msg = ex instanceof Error ? ex.message : 'failed to register';
      setErr(msg);
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <div className="app-header">
        <Logo />
        <div>
          <div className="brand-name">predictive engine</div>
          <div className="brand-sub">// coding-club / 2026</div>
        </div>
      </div>

      <h1 className="page-title">register team</h1>
      <div className="terminal-hint">// initial weight = 0.0 · one phone per team</div>

      <form className="card" onSubmit={submit}>
        <label className="field-label" htmlFor="team-name">
          team.name
        </label>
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

        <label className="field-label" style={{ marginTop: 16 }} htmlFor="team-leader">
          team.leader
        </label>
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

        <label className="field-label" style={{ marginTop: 16 }}>
          team.members[]
        </label>
        {members.map((m, i) => (
          <div key={i} className="member-row">
            <span className="member-index">{i + 1}</span>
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
        ))}

        {err && <div className="err">! {err}</div>}
        <button type="submit" className="btn" disabled={busy} style={{ marginTop: 16 }}>
          {busy ? 'registering…' : 'register team →'}
        </button>
      </form>
    </div>
  );
}
