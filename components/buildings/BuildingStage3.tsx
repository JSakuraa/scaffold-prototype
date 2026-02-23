// Stage 3: Complete structure (streak 14–29 days)
interface Props { className?: string }

export default function BuildingStage3({ className }: Props) {
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      {/* Ground */}
      <rect x="5" y="148" width="110" height="6" rx="2" fill="var(--color-building-stage3)" />
      {/* Main building body */}
      <rect x="20" y="55" width="80" height="93" rx="2" fill="var(--color-building-stage3)" opacity="0.2" />
      <rect x="20" y="55" width="80" height="93" rx="2" fill="none" stroke="var(--color-building-stage3)" strokeWidth="2.5" />
      {/* Roof */}
      <polygon points="15,55 60,30 105,55" fill="var(--color-building-stage3)" />
      {/* Ground floor windows */}
      <rect x="30" y="110" width="16" height="14" rx="1" fill="var(--color-building-stage3)" opacity="0.6" />
      <rect x="74" y="110" width="16" height="14" rx="1" fill="var(--color-building-stage3)" opacity="0.6" />
      {/* Ground floor door */}
      <rect x="50" y="118" width="20" height="30" rx="2" fill="var(--color-building-stage3)" opacity="0.7" />
      {/* Second floor windows */}
      <rect x="30" y="75" width="16" height="14" rx="1" fill="var(--color-building-stage3)" opacity="0.6" />
      <rect x="74" y="75" width="16" height="14" rx="1" fill="var(--color-building-stage3)" opacity="0.6" />
      <rect x="52" y="75" width="16" height="14" rx="1" fill="var(--color-building-stage3)" opacity="0.6" />
      {/* Floor divider */}
      <line x1="20" y1="105" x2="100" y2="105" stroke="var(--color-building-stage3)" strokeWidth="1.5" />
    </svg>
  )
}
