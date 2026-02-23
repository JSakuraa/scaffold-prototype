// Decay: crumbling building (streak broken)
interface Props { className?: string }

export default function BuildingDecay({ className }: Props) {
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      {/* Ground */}
      <rect x="5" y="148" width="110" height="6" rx="2" fill="var(--color-building-decay)" />
      {/* Rubble / fallen pieces at base */}
      <rect x="10" y="140" width="18" height="8" rx="1" fill="var(--color-building-decay)" opacity="0.5" transform="rotate(-8 10 140)" />
      <rect x="88" y="142" width="14" height="6" rx="1" fill="var(--color-building-decay)" opacity="0.5" transform="rotate(12 88 142)" />
      <rect x="55" y="143" width="10" height="5" rx="1" fill="var(--color-building-decay)" opacity="0.4" transform="rotate(-4 55 143)" />
      {/* Main structure — damaged */}
      <rect x="22" y="62" width="76" height="80" rx="2" fill="var(--color-building-decay)" opacity="0.12" />
      <rect x="22" y="62" width="76" height="80" rx="2" fill="none" stroke="var(--color-building-decay)" strokeWidth="2" strokeDasharray="8 3" />
      {/* Broken roof — jagged silhouette */}
      <polyline
        points="17,62 35,42 48,52 60,35 72,48 86,38 103,62"
        fill="none"
        stroke="var(--color-building-decay)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Crack lines on facade */}
      <polyline points="42,62 38,90 45,100 40,120" stroke="var(--color-building-decay)" strokeWidth="1.5" fill="none" opacity="0.6" strokeLinejoin="round" />
      <polyline points="75,75 80,95 74,110 78,130" stroke="var(--color-building-decay)" strokeWidth="1.5" fill="none" opacity="0.6" strokeLinejoin="round" />
      {/* Broken / missing windows */}
      <rect x="30" y="80" width="15" height="12" rx="1" fill="none" stroke="var(--color-building-decay)" strokeWidth="1.5" opacity="0.5" />
      {/* Broken corner — missing chunk */}
      <polygon points="95,62 120,62 120,90 98,85" fill="var(--color-background)" />
      <polyline points="95,62 110,68 115,85 98,85" stroke="var(--color-building-decay)" strokeWidth="2" fill="none" opacity="0.7" strokeLinejoin="round" />
      {/* Partial door frame */}
      <rect x="50" y="122" width="20" height="20" rx="1" fill="none" stroke="var(--color-building-decay)" strokeWidth="1.5" opacity="0.5" strokeDasharray="4 2" />
    </svg>
  )
}
