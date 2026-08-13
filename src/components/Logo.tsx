export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-logo"
      aria-label="Coding Club logo"
    >
      <rect width="64" height="64" rx="10" fill="#12181f" stroke="#4ea3ff" strokeWidth="2" />
      <text
        x="32"
        y="42"
        textAnchor="middle"
        fontFamily="JetBrains Mono, monospace"
        fontSize="22"
        fill="#4ea3ff"
        fontWeight="700"
      >
        {'</>'}
      </text>
    </svg>
  );
}
