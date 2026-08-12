import { useEffect, useRef, useState } from 'react';

interface TimerProps {
  seconds: number;
  keyResetTrigger: string; // when this string changes the timer resets
  onExpire: () => void;
  paused?: boolean;
}

export function Timer({ seconds, keyResetTrigger, onExpire, paused }: TimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const startRef = useRef<number>(Date.now());
  const totalRef = useRef<number>(seconds);
  const firedRef = useRef(false);

  useEffect(() => {
    setRemaining(seconds);
    startRef.current = Date.now();
    totalRef.current = seconds;
    firedRef.current = false;
  }, [keyResetTrigger, seconds]);

  useEffect(() => {
    if (paused) return;
    const iv = window.setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      const left = Math.max(0, totalRef.current - elapsed);
      setRemaining(left);
      if (left <= 0 && !firedRef.current) {
        firedRef.current = true;
        onExpire();
      }
    }, 200);
    return () => clearInterval(iv);
  }, [paused, onExpire, keyResetTrigger]);

  const pct = Math.max(0, Math.min(100, (remaining / totalRef.current) * 100));
  const cls = pct < 20 ? 'danger' : pct < 45 ? 'warn' : '';
  const mm = Math.floor(remaining / 60);
  const ss = Math.floor(remaining % 60);
  const text = `${mm}:${ss.toString().padStart(2, '0')}`;

  return (
    <div className="timer" aria-label="Question timer">
      <div className="timer-bar">
        <div className={`timer-fill ${cls}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="timer-text">{text}</div>
    </div>
  );
}
