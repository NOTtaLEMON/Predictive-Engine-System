import { useEffect, useState } from 'react';
import { Register } from './components/Register';
import { Dashboard } from './components/Dashboard';
import { HostPanel } from './components/HostPanel';

const STORAGE_KEY = 'pe.teamId';

function readHostParam(): boolean {
  return new URLSearchParams(window.location.search).has('host');
}

function setHostParam(on: boolean) {
  const url = new URL(window.location.href);
  if (on) url.searchParams.set('host', '1');
  else url.searchParams.delete('host');
  window.history.pushState({}, '', url.toString());
}

export default function App() {
  const [host, setHost] = useState<boolean>(readHostParam);
  const [teamId, setTeamId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null
  );

  useEffect(() => {
    const onPop = () => setHost(readHostParam());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (teamId) window.localStorage.setItem(STORAGE_KEY, teamId);
    else window.localStorage.removeItem(STORAGE_KEY);
  }, [teamId]);

  function goHost(on: boolean) {
    setHostParam(on);
    setHost(on);
  }

  if (host) return <HostPanel onExit={() => goHost(false)} />;
  if (!teamId) return <Register onRegistered={setTeamId} />;
  return (
    <Dashboard
      teamId={teamId}
      onOpenHost={() => goHost(true)}
      onClearSession={() => setTeamId(null)}
    />
  );
}
