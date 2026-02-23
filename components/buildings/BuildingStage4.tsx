// Stage 4: Decorated building (streak 30–59 days)
interface Props { className?: string }

export default function BuildingStage4({ className }: Props) {
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      {/* Ground */}
      <rect x="5" y="148" width="110" height="6" rx="2" fill="var(--color-building-stage4)" />
      {/* Building body */}
      <rect x="18" y="48" width="84" height="100" rx="2" fill="var(--color-building-stage4)" opacity="0.15" />
      <rect x="18" y="48" width="84" height="100" rx="2" fill="none" stroke="var(--color-building-stage4)" strokeWidth="2.5" />
      {/* Decorative roof / parapet */}
      <rect x="14" y="40" width="92" height="10" rx="1" fill="var(--color-building-stage4)" />
      <polygon points="12,40 60,18 108,40" fill="var(--color-building-stage4)" opacity="0.85" />
      {/* Awnings over ground floor windows */}
      <path d="M26,94 Q34,88 42,94" fill="var(--color-building-stage4)" opacity="0.7" />
      <path d="M76,94 Q84,88 92,94" fill="var(--color-building-stage4)" opacity="0.7" />
      {/* Ground floor windows */}
      <rect x="26" y="94" width="16" height="15" rx="1" fill="var(--color-building-stage4)" opacity="0.55" />
      <rect x="78" y="94" width="16" height="15" rx="1" fill="var(--color-building-stage4)" opacity="0.55" />
      {/* Decorative door with arch */}
      <rect x="50" y="115" width="20" height="33" rx="2" fill="var(--color-building-stage4)" opacity="0.65" />
      <ellipse cx="60" cy="115" rx="10" ry="6" fill="var(--color-building-stage4)" opacity="0.65" />
      {/* Second floor windows */}
      <rect x="26" y="62" width="14" height="13" rx="1" fill="var(--color-building-stage4)" opacity="0.55" />
      <rect x="53" y="62" width="14" height="13" rx="1" fill="var(--color-building-stage4)" opacity="0.55" />
      <rect x="80" y="62" width="14" height="13" rx="1" fill="var(--color-building-stage4)" opacity="0.55" />
      {/* Signage band */}
      <rect x="22" y="80" width="76" height="10" rx="1" fill="var(--color-building-stage4)" opacity="0.3" />
      {/* Floor divider */}
      <line x1="18" y1="90" x2="102" y2="90" stroke="var(--color-building-stage4)" strokeWidth="1.5" opacity="0.6" />
    </svg>
  )
}
