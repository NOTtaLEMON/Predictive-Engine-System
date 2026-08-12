export function RankBadge({ position }: { position: number }) {
  const cls =
    position === 1 ? 'gold' : position === 2 ? 'silver' : position === 3 ? 'bronze' : '';
  return <span className={`rank-badge ${cls}`}>#{position}</span>;
}

export function PositionBanner({ position }: { position: number }) {
  if (position > 3) return null;
  const cls = position === 1 ? 'gold' : position === 2 ? 'silver' : 'bronze';
  const label =
    position === 1
      ? 'Leading the leaderboard — powerups unlocked'
      : position === 2
      ? 'Silver seat — powerups unlocked'
      : 'Bronze seat — powerups unlocked';
  return (
    <div className={`position-banner ${cls}`}>
      <span style={{ fontSize: 18 }}>★</span>
      <span>{label}</span>
    </div>
  );
}
