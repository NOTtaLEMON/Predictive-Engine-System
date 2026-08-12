import { useEffect, useState } from 'react';
import { TeamSelect } from './components/TeamSelect';
import { Dashboard } from './components/Dashboard';

const STORAGE_KEY = 'pe.teamId';

export default function App() {
  const [teamId, setTeamId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null
  );

  useEffect(() => {
    if (teamId) window.localStorage.setItem(STORAGE_KEY, teamId);
    else window.localStorage.removeItem(STORAGE_KEY);
  }, [teamId]);

  if (!teamId) return <TeamSelect onPick={setTeamId} />;
  return <Dashboard teamId={teamId} onLeave={() => setTeamId(null)} />;
}
