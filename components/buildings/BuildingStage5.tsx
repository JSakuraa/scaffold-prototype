// Stage 5: Landmark building (streak 60+ days)
interface Props { className?: string }

export default function BuildingStage5({ className }: Props) {
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      {/* Ground */}
      <rect x="5" y="148" width="110" height="6" rx="2" fill="var(--color-building-stage5)" />
      {/* Main tower body */}
      <rect x="25" y="50" width="70" height="98" rx="2" fill="var(--color-building-stage5)" opacity="0.15" />
      <rect x="25" y="50" width="70" height="98" rx="2" fill="none" stroke="var(--color-building-stage5)" strokeWidth="2.5" />
      {/* Side wings */}
      <rect x="10" y="90" width="20" height="58" rx="1" fill="var(--color-building-stage5)" opacity="0.2" />
      <rect x="10" y="90" width="20" height="58" rx="1" fill="none" stroke="var(--color-building-stage5)" strokeWidth="1.5" />
      <rect x="90" y="90" width="20" height="58" rx="1" fill="var(--color-building-stage5)" opacity="0.2" />
      <rect x="90" y="90" width="20" height="58" rx="1" fill="none" stroke="var(--color-building-stage5)" strokeWidth="1.5" />
      {/* Ornate cornice */}
      <rect x="20" y="44" width="80" height="8" rx="2" fill="var(--color-building-stage5)" />
      {/* Central spire */}
      <polygon points="55,8 65,8 63,44 57,44" fill="var(--color-building-stage5)" />
      <polygon points="50,18 70,18 63,44 57,44" fill="var(--color-building-stage5)" opacity="0.7" />
      <circle cx="60" cy="8" r="4" fill="var(--color-building-stage5)" />
      {/* Star / ornament at top */}
      <text x="55" y="10" fontSize="10" fill="var(--color-building-stage5)">★</text>
      {/* Ground floor: windows + grand door */}
      <rect x="32" y="110" width="14" height="15" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      <rect x="74" y="110" width="14" height="15" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      <rect x="50" y="112" width="20" height="36" rx="3" fill="var(--color-building-stage5)" opacity="0.7" />
      <ellipse cx="60" cy="112" rx="10" ry="7" fill="var(--color-building-stage5)" opacity="0.7" />
      {/* Second + third floor windows */}
      <rect x="32" y="78" width="12" height="11" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      <rect x="54" y="78" width="12" height="11" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      <rect x="76" y="78" width="12" height="11" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      <rect x="32" y="60" width="12" height="11" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      <rect x="54" y="60" width="12" height="11" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      <rect x="76" y="60" width="12" height="11" rx="1" fill="var(--color-building-stage5)" opacity="0.6" />
      {/* Horizontal floor dividers */}
      <line x1="25" y1="105" x2="95" y2="105" stroke="var(--color-building-stage5)" strokeWidth="1" opacity="0.5" />
      <line x1="25" y1="74" x2="95" y2="74" stroke="var(--color-building-stage5)" strokeWidth="1" opacity="0.5" />
    </svg>
  )
}
