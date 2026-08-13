import { useCallback, useEffect, useState } from 'react';
import { claimCluster, getClusterState, getTeam, subscribe } from '../api/mockBackend';
import { Background } from './Background';

interface Props {
  teamId: string;
  onPicked: () => void;
  onReset: () => void;
}

const TOTAL_CLUSTERS = 30;

export function ClusterSelect({ teamId, onPicked, onReset }: Props) {
  const [taken, setTaken] = useState<Record<number, string>>({});
  const [myCluster, setMyCluster] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null); // which cluster is being claimed
  const [err, setErr] = useState<string | null>(null);
  const [teamColor, setTeamColor] = useState('#6366f1');
  const [teamName, setTeamName] = useState('');

  const refresh = useCallback(async () => {
    const [cs, team] = await Promise.all([getClusterState(), getTeam(teamId)]);
    setTaken(cs);
    if (team) {
      setMyCluster(team.clusterId);
      setTeamColor(team.color);
      setTeamName(team.name);
    } else {
      // Team was wiped by host reset
      onReset();
    }
  }, [teamId, onReset]);

  useEffect(() => {
    refresh();
    const unsub = subscribe(refresh);
    return unsub;
  }, [refresh]);

  async function handlePick(id: number) {
    if (busy !== null) return;
    if (taken[id] && taken[id] !== teamId) return;
    setBusy(id);
    setErr(null);
    const res = await claimCluster(teamId, id);
    setBusy(null);
    if (!res.success) {
      setErr(res.error ?? 'Failed to claim cluster.');
      return;
    }
    onPicked();
  }

  return (
    <div className="cluster-page">
      <Background />

      <div className="cluster-inner">
        <div className="float-tag ft-top-l"><span className="dot" /> 30 Nodes</div>
        <div className="float-tag ft-top-r"><span className="dot warn" /> Lock On</div>
        <div className="float-tag ft-mid-l"><span className="dot pink" /> First Come</div>
        <div className="float-tag ft-mid-r"><span className="dot" /> Broadcast</div>
        <div className="float-tag ft-bot-l"><span className="dot" /> Layer 02</div>
        <div className="float-tag ft-bot-r"><span className="dot warn" /> Sync OK</div>

        <div className="hero">
          <div className="hero-eyebrow">Coding Club &middot; RVCE</div>
          <h1 className="hero-title">The Predictive<br />Engine</h1>
        </div>

        <div className="cluster-team-row">
          <span className="cluster-swatch" style={{ background: teamColor, color: teamColor }} />
          <span className="cluster-team-name">{teamName}</span>
        </div>

        <div className="section-label">Choose Cluster</div>
        {err && <div className="cluster-err">{err}</div>}

        <div className="cluster-grid">
          {Array.from({ length: TOTAL_CLUSTERS }, (_, i) => i + 1).map((id) => {
            const takenByOther = taken[id] && taken[id] !== teamId;
            const isMine       = myCluster === id;
            const isLoading    = busy === id;
            return (
              <button
                key={id}
                type="button"
                className={`cluster-orb${takenByOther ? ' taken' : ''}${isMine ? ' mine' : ''}`}
                disabled={!!takenByOther || isLoading || busy !== null}
                onClick={() => handlePick(id)}
                aria-label={`Cluster ${id}${takenByOther ? ' — taken' : ''}`}
              >
                {isLoading ? '…' : id}
              </button>
            );
          })}
        </div>

        <div className="cluster-hint">
          Taken clusters are locked — once you pick, your cluster is reserved.
        </div>
      </div>
    </div>
  );
}
