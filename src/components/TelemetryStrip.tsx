import { useEffect, useState } from 'react';

export function TelemetryStrip() {
  const [seconds, setSeconds] = useState(0);
  const [uplink, setUplink] = useState(98.8);
  const [pwr, setPwr] = useState(100);
  const [thrust, setThrust] = useState(4.82);
  const [freq, setFreq] = useState(1420.4);

  // Mission clock ticking every second
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Telemetry fluctuation every 1.5s
  useEffect(() => {
    const interval = setInterval(() => {
      setUplink(+(98.2 + Math.random() * 1.6).toFixed(1));
      setPwr(+(99.1 + Math.random() * 0.9).toFixed(1));
      setThrust(+(4.78 + Math.random() * 0.08).toFixed(2));
      setFreq(+(1420.35 + Math.random() * 0.1).toFixed(2));
    }, 1600);
    return () => clearInterval(interval);
  }, []);

  const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  const missionClock = `T+${hrs}:${mins}:${secs}`;

  return (
    <header className="telemetry-strip" aria-label="Spaceship HUD Telemetry">
      <div className="telemetry-inner">
        <div className="telemetry-item">
          <span className="telemetry-label">SYS</span>
          <span className="telemetry-val ok">ONLINE</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">UPLINK</span>
          <span className="telemetry-val cyan">{uplink}%</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">PWR</span>
          <span className="telemetry-val amber">{pwr}%</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">THRUST</span>
          <span className="telemetry-val">{thrust}G</span>
        </div>
        <div className="telemetry-item">
          <span className="telemetry-label">FREQ</span>
          <span className="telemetry-val">{freq} MHz</span>
        </div>
        <div className="telemetry-item mission-clock-item">
          <span className="telemetry-label">MISSION TIME</span>
          <span className="telemetry-val clock">{missionClock}</span>
        </div>
      </div>
    </header>
  );
}
