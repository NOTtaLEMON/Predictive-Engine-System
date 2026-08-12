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
      <rect width="64" height="64" rx="14" fill="#f6efdc" />
      <path
        d="M14 44 L28 22 L38 36 L50 20"
        stroke="#c98a2b"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="20" r="4" fill="#c98a2b" />
      <text
        x="32"
        y="58"
        textAnchor="middle"
        fontFamily="Kalam, cursive"
        fontSize="10"
        fill="#2b2620"
        fontWeight="700"
      >
        {'</>'}
      </text>
    </svg>
  );
}
