export function RankBadge({ position }: { position: number }) {
  const cls =
    position === 1 ? 'gold' : position === 2 ? 'silver' : position === 3 ? 'bronze' : '';
  return <span className={`rank-badge ${cls}`}>#{position}</span>;
}

interface BannerProps {
  position: number;
  hasPowerups: boolean;
}

export function PositionBanner({ position, hasPowerups }: BannerProps) {
  if (position > 3 || !hasPowerups) return null;
  const cls = position === 1 ? 'gold' : position === 2 ? 'silver' : 'bronze';
  return <div className={`position-banner ${cls}`}>// powerups unlocked · one-time use</div>;
}
