// Stage 2: Walls taking shape (streak 7–13 days)
interface Props { className?: string }

export default function BuildingStage2({ className }: Props) {
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      {/* Ground */}
      <rect x="5" y="148" width="110" height="6" rx="2" fill="var(--color-building-stage2)" />
      {/* Ground floor walls */}
      <rect x="20" y="100" width="80" height="48" rx="1" fill="var(--color-building-stage2)" opacity="0.25" />
      <rect x="20" y="100" width="5" height="48" fill="var(--color-building-stage2)" />
      <rect x="95" y="100" width="5" height="48" fill="var(--color-building-stage2)" />
      <rect x="20" y="100" width="80" height="5" fill="var(--color-building-stage2)" />
      {/* Ground floor windows */}
      <rect x="30" y="112" width="18" height="14" rx="1" fill="var(--color-building-stage2)" opacity="0.5" />
      <rect x="72" y="112" width="18" height="14" rx="1" fill="var(--color-building-stage2)" opacity="0.5" />
      {/* Partial second floor (in progress) */}
      <rect x="25" y="70" width="70" height="5" fill="var(--color-building-stage2)" />
      <rect x="25" y="75" width="5" height="25" fill="var(--color-building-stage2)" />
      <rect x="90" y="75" width="5" height="25" fill="var(--color-building-stage2)" />
      {/* Scaffolding still present on upper portion */}
      <line x1="20" y1="60" x2="100" y2="60" stroke="var(--color-building-stage2)" strokeWidth="2" opacity="0.4" />
      <rect x="18" y="60" width="3" height="40" fill="var(--color-building-stage2)" opacity="0.4" />
      <rect x="99" y="60" width="3" height="40" fill="var(--color-building-stage2)" opacity="0.4" />
    </svg>
  )
}
