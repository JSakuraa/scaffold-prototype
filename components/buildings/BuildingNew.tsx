interface BuildingNewProps {
  className?: string
}

export default function BuildingNew({ className }: BuildingNewProps) {
  return (
    <svg
      viewBox="0 0 120 160"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Ground */}
      <rect x="5" y="148" width="110" height="6" rx="2" fill="var(--color-building-new)" />

      {/* Empty lot boundary markers */}
      <line x1="15" y1="148" x2="15" y2="120" stroke="var(--color-building-new)" strokeWidth="3" strokeLinecap="round" />
      <line x1="105" y1="148" x2="105" y2="120" stroke="var(--color-building-new)" strokeWidth="3" strokeLinecap="round" />

      {/* Horizontal fence line */}
      <line x1="15" y1="130" x2="105" y2="130" stroke="var(--color-building-new)" strokeWidth="2" strokeDasharray="6 4" />

      {/* Small survey markers */}
      <circle cx="15" cy="120" r="4" fill="none" stroke="var(--color-building-new)" strokeWidth="2" />
      <circle cx="105" cy="120" r="4" fill="none" stroke="var(--color-building-new)" strokeWidth="2" />

      {/* Dashed outline of future building footprint */}
      <rect
        x="25" y="70"
        width="70" height="78"
        rx="2"
        fill="none"
        stroke="var(--color-building-new)"
        strokeWidth="1.5"
        strokeDasharray="5 4"
        opacity="0.5"
      />

      {/* "+" marker in center of empty lot */}
      <line x1="60" y1="100" x2="60" y2="118" stroke="var(--color-building-new)" strokeWidth="2" strokeLinecap="round" />
      <line x1="51" y1="109" x2="69" y2="109" stroke="var(--color-building-new)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
