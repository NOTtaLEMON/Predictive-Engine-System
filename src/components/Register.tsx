import { useState, useEffect, type FormEvent } from 'react';
import { registerTeam } from '../api/mockBackend';
import { Background } from './Background';
import { TelemetryStrip } from './TelemetryStrip';

interface Props {
  onRegistered: (teamId: string) => void;
}

const MEMBER_COUNT = 4;

const STATUS_PHRASES = [
  'SCANNING CLUSTER SIGNALS...',
  'AWAITING CREW TELEMETRY...',
  'COCKPIT UPLINK STANDBY...',
  'SIGNAL STABLE · READY FOR SYNC',
];

export function Register({ onRegistered }: Props) {
  const [name, setName] = useState('');
  const [leader, setLeader] = useState('');
  const [members, setMembers] = useState<string[]>(Array(MEMBER_COUNT).fill(''));
  const [err, setErr] = useState<string | null>(null);
  const [launchStep, setLaunchStep] = useState<string | null>(null); // null | 'auth' | '3' | '2' | '1' | 'confirmed'
  const [busy, setBusy] = useState(false);

  // Typewriter effect state
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Typewriter loop
  useEffect(() => {
    const currentPhrase = STATUS_PHRASES[phraseIdx];
    let timer: ReturnType<typeof setTimeout>;

    if (!isDeleting && displayedText.length < currentPhrase.length) {
      timer = setTimeout(() => {
        setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
      }, 55);
    } else if (!isDeleting && displayedText.length === currentPhrase.length) {
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, 2400);
    } else if (isDeleting && displayedText.length > 0) {
      timer = setTimeout(() => {
        setDisplayedText(displayedText.slice(0, -1));
      }, 25);
    } else if (isDeleting && displayedText.length === 0) {
      setIsDeleting(false);
      setPhraseIdx((prev) => (prev + 1) % STATUS_PHRASES.length);
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, phraseIdx]);

  function setMember(i: number, v: string) {
    setMembers((prev) => prev.map((m, idx) => (idx === i ? v : m)));
  }

  // Calculate form completion progress (6 fields total)
  const filledMembersCount = members.filter((m) => m.trim().length > 0).length;
  const totalFields = 2 + MEMBER_COUNT; // name + leader + 4 members
  const filledCount =
    (name.trim() ? 1 : 0) + (leader.trim() ? 1 : 0) + filledMembersCount;
  const progressPercent = Math.round((filledCount / totalFields) * 100);
  const allFieldsFilled = filledCount === totalFields;

  // SVG Progress Ring calculations
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setErr('TEAM NAME IS REQUIRED FOR UPLINK');
      return;
    }
    if (!leader.trim()) {
      setErr('COMMANDER / LEADER CALLSIGN REQUIRED');
      return;
    }
    if (!allFieldsFilled) {
      setErr('ALL CREW MEMBERS MUST BE LOGGED PRIOR TO LAUNCH');
      return;
    }

    setErr(null);
    setBusy(true);

    try {
      // Initiate launch sequence countdown
      setLaunchStep('auth');
      await new Promise((r) => setTimeout(r, 350));

      setLaunchStep('3');
      await new Promise((r) => setTimeout(r, 350));

      setLaunchStep('2');
      await new Promise((r) => setTimeout(r, 350));

      setLaunchStep('1');
      await new Promise((r) => setTimeout(r, 350));

      setLaunchStep('confirmed');
      const t = await registerTeam({ name, leader, members });

      // Short pause to show confirmed status before transitioning
      await new Promise((r) => setTimeout(r, 600));
      onRegistered(t.id);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'UPLINK TRANSMISSION FAILED');
      setBusy(false);
      setLaunchStep(null);
    }
  }

  return (
    <div className="register-page hud-theme">
      <Background />
      <TelemetryStrip />

      <div className="register-inner">
        {/* Ambient HUD Header */}
        <div className="hud-hero">
          <div className="hud-eyebrow">
            <span className="hud-tag-box">TERMINAL // 01</span>
            <span className="hud-dot-sep">·</span>
            <span>CODING CLUB RVCE</span>
            <span className="hud-dot-sep">·</span>
            <span className="hud-freq">FREQ 1420 MHz</span>
          </div>
          <h1 className="hud-title">PREDICTIVE ENGINE</h1>
          <div className="hud-sub">SPACESHIP COCKPIT UPLINK INTERFACE</div>
        </div>

        {/* Main Cockpit HUD Panel with corner targeting reticles */}
        <div className="hud-panel-wrapper">
          {/* 4 External L-shaped targeting reticles */}
          <div className="hud-reticle hud-reticle-tl" aria-hidden="true" />
          <div className="hud-reticle hud-reticle-tr" aria-hidden="true" />
          <div className="hud-reticle hud-reticle-bl" aria-hidden="true" />
          <div className="hud-reticle hud-reticle-br" aria-hidden="true" />

          <div className="hud-panel">
            {/* Top Scanning Laser Sweep Line */}
            <div className="hud-scanline" aria-hidden="true" />

            {/* Panel Header: Status Bar + Progress Gauge */}
            <div className="hud-panel-header">
              <div className="hud-status-bar">
                <span className="hud-live-dot" />
                <span className="hud-status-text">
                  {displayedText}
                  <span className="hud-cursor-char">_</span>
                </span>
              </div>

              {/* Circular Sync / Progress Gauge */}
              <div className="hud-gauge-wrap" title={`Form Sync: ${progressPercent}%`}>
                <svg className="hud-gauge-svg" viewBox="0 0 54 54">
                  <circle
                    className="hud-gauge-bg"
                    cx="27"
                    cy="27"
                    r={radius}
                  />
                  <circle
                    className={`hud-gauge-progress ${allFieldsFilled ? 'complete' : ''}`}
                    cx="27"
                    cy="27"
                    r={radius}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="hud-gauge-label">
                  <span className="hud-gauge-num">{progressPercent}%</span>
                  <span className="hud-gauge-sub">SYNC</span>
                </div>
              </div>
            </div>

            <form className="hud-form" onSubmit={submit}>
              {/* Field 1: Team Name (Floating Label + Target Brackets) */}
              <div className={`hud-field-group ${name ? 'has-value' : ''}`}>
                <span className="field-bracket bracket-l" aria-hidden="true" />
                <span className="field-bracket bracket-r" aria-hidden="true" />
                <input
                  id="team-name"
                  className="hud-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  required
                  autoComplete="off"
                  autoCapitalize="words"
                  placeholder=" "
                />
                <label className="hud-floating-label" htmlFor="team-name">
                  TEAM CALLSIGN / NAME
                </label>
              </div>

              {/* Field 2: Team Leader / Commander */}
              <div className={`hud-field-group ${leader ? 'has-value' : ''}`} style={{ marginTop: 14 }}>
                <span className="field-bracket bracket-l" aria-hidden="true" />
                <span className="field-bracket bracket-r" aria-hidden="true" />
                <input
                  id="team-leader"
                  className="hud-input"
                  value={leader}
                  onChange={(e) => setLeader(e.target.value)}
                  maxLength={40}
                  required
                  autoComplete="off"
                  autoCapitalize="words"
                  placeholder=" "
                />
                <label className="hud-floating-label" htmlFor="team-leader">
                  COMMANDER / LEADER NAME
                </label>
              </div>

              {/* Crew Manifest Header */}
              <div className="hud-manifest-header">
                <span className="hud-manifest-title">CREW MANIFEST</span>
                <span className={`hud-manifest-counter ${filledMembersCount === MEMBER_COUNT ? 'all-logged' : ''}`}>
                  [{filledMembersCount}/{MEMBER_COUNT} LOGGED]
                </span>
              </div>

              {/* Crew Member Rows */}
              <div className="hud-crew-list">
                {members.map((m, i) => (
                  <div
                    key={i}
                    className={`hud-crew-row ${m.trim() ? 'row-active' : ''}`}
                  >
                    <span className="hud-crew-tag">
                      0{i + 1}·CREW
                    </span>
                    <div className="hud-crew-input-wrap">
                      <input
                        className="hud-crew-input"
                        value={m}
                        onChange={(e) => setMember(i, e.target.value)}
                        placeholder={`CREW OPERATIVE ${i + 1}`}
                        maxLength={40}
                        autoComplete="off"
                        autoCapitalize="words"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {err && (
                <div className="hud-alert-box">
                  <span className="hud-alert-icon">⚠</span>
                  <span className="hud-alert-msg">{err}</span>
                </div>
              )}

              {/* Launch Sequence Submit Button */}
              <button
                type="submit"
                className={`hud-launch-btn ${!allFieldsFilled ? 'is-dimmed' : ''} ${launchStep === 'confirmed' ? 'is-confirmed' : ''}`}
                disabled={busy || !allFieldsFilled}
              >
                <span className="hud-btn-shimmer" aria-hidden="true" />
                <span className="hud-btn-text">
                  {launchStep === 'auth' && 'AUTHORIZING UPLINK...'}
                  {launchStep === '3' && 'COUNTDOWN: 3...'}
                  {launchStep === '2' && 'COUNTDOWN: 2...'}
                  {launchStep === '1' && 'COUNTDOWN: 1...'}
                  {launchStep === 'confirmed' && '✔ UPLINK ESTABLISHED · CONFIRMED'}
                  {!launchStep && (allFieldsFilled ? 'INITIALIZE COCKPIT UPLINK ❯❯' : `FILL ALL FIELDS TO INITIALIZE [${filledCount}/${totalFields}]`)}
                </span>
              </button>

              {launchStep === 'confirmed' && (
                <div className="hud-launch-confirmed-text">
                  TRANSMISSION LOCKED · COMMENCING ORBITAL CLUSTER HANDOFF
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="hud-footer-hint">
          TERMINAL PROTOCOL 30-CLUSTERS · FIRST UPLINK FIRST LOCKED · ORBIT SEC-04
        </div>
      </div>
    </div>
  );
}
