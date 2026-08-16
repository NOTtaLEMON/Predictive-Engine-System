import { useCallback, useEffect, useState } from 'react';
import { claimCluster, getClusterState, getTeam, subscribe } from '../api/mockBackend';
import { Background } from './Background';
import { TelemetryStrip } from './TelemetryStrip';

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
  const [teamName, setTeamName] = useState('');

  const refresh = useCallback(async () => {
    const [cs, team] = await Promise.all([getClusterState(), getTeam(teamId)]);
    setTaken(cs);
    if (team) {
      setMyCluster(team.clusterId);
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

  const reservedCount = Object.keys(taken).length;

  return (
    <div className="cluster-page hud-theme">
      <Background />
      <TelemetryStrip />

      <div className="cluster-inner">
        {/* Cockpit HUD Header */}
        <div className="hud-hero">
          <div className="hud-eyebrow">
            <span className="hud-tag-box">TERMINAL // 02</span>
            <span className="hud-dot-sep">·</span>
            <span className="hud-tag-box">CODING CLUB RVCE</span>
            <span className="hud-dot-sep">·</span>
            <span className="hud-tag-box hud-tag-amber">FIRST COME, FIRST LOCKED</span>
          </div>

          <h1 className="hud-title">THE PREDICTIVE ENGINE</h1>
          <div className="hud-sub">
            CLUSTER ASSIGNMENT &middot; BROADCAST LAYER 02
          </div>

          {/* Terminal prompt lines */}
          <div className="hud-prompt-block">
            <div className="hud-prompt-line">&gt; 30 nodes detected on broadcast.</div>
            <div className="hud-prompt-line">&gt; Lock-on sequence armed.</div>
            <div className="hud-prompt-line highlight">
              &gt; Choose your cluster {teamName ? `[TEAM: ${teamName.toUpperCase()}]` : ''}
            </div>
          </div>
        </div>

        {err && (
          <div className="hud-alert-box" style={{ maxWidth: '640px', width: '100%', marginBottom: '14px' }}>
            <span className="hud-alert-icon">⚠</span>
            <span className="hud-alert-msg">{err}</span>
          </div>
        )}

        {/* Main 6x5 Cockpit Panel with 4 Corner Reticles */}
        <div className="hud-panel-wrapper hud-cluster-panel-wrap">
          <div className="hud-reticle hud-reticle-tl" aria-hidden="true" />
          <div className="hud-reticle hud-reticle-tr" aria-hidden="true" />
          <div className="hud-reticle hud-reticle-bl" aria-hidden="true" />
          <div className="hud-reticle hud-reticle-br" aria-hidden="true" />

          <div className="hud-panel hud-cluster-panel">
            <div className="hud-scanline" aria-hidden="true" />

            {/* Panel Top Strip: Title + Reserved Count Badge */}
            <div className="hud-cluster-panel-header">
              <div>
                <h2 className="hud-cluster-header-title">CHOOSE CLUSTER</h2>
                <div className="hud-cluster-header-sub">
                  Taken clusters are locked — once you pick, your cluster is reserved.
                </div>
              </div>

              <div className="hud-reserved-badge">
                <span className="hud-reserved-count">{reservedCount}/30</span>
                <span className="hud-reserved-label">reserved</span>
              </div>
            </div>

            {/* 6 Columns x 5 Rows Grid (30 Nodes) */}
            <div className="hud-6x5-grid">
              {Array.from({ length: TOTAL_CLUSTERS }, (_, i) => i + 1).map((id) => {
                const takenByOther = taken[id] && taken[id] !== teamId;
                const isMine       = myCluster === id;
                const isLoading    = busy === id;
                const nodeCode     = `C${String(id).padStart(2, '0')}`;

                return (
                  <button
                    key={id}
                    type="button"
                    className={`hud-node-card${takenByOther ? ' is-taken' : ''}${isMine ? ' is-mine' : ''}${isLoading ? ' is-loading' : ''}`}
                    disabled={!!takenByOther || isLoading || busy !== null}
                    onClick={() => handlePick(id)}
                    aria-label={`Cluster node ${id}${takenByOther ? ' — locked' : isMine ? ' — reserved by you' : ' — available'}`}
                  >
                    {/* Top-left small node code */}
                    <span className="hud-node-code">{nodeCode}</span>

                    {/* Big glowing number in center */}
                    <span className="hud-node-num">
                      {isLoading ? '…' : id}
                    </span>

                    {/* Bottom status badge for taken or selected */}
                    {takenByOther && (
                      <span className="hud-node-status locked-tag">LOCKED</span>
                    )}
                    {isMine && (
                      <span className="hud-node-status mine-tag">MY CLUSTER</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="hud-footer-hint">
          LOCK PROTOCOL ARMED &middot; 30 NODES RECEPTIVE &middot; BROADCAST FREQ 1420 MHz
        </div>
      </div>
    </div>
  );
}
