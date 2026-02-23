// Stage 1: Foundation & scaffolding (streak 1–6 days)
interface Props { className?: string }

export default function BuildingStage1({ className }: Props) {
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      {/* Ground */}
      <rect x="5" y="148" width="110" height="6" rx="2" fill="var(--color-building-stage1)" />
      {/* Foundation slab */}
      <rect x="20" y="138" width="80" height="10" rx="1" fill="var(--color-building-stage1)" />
      {/* Scaffolding poles */}
      <rect x="24" y="60" width="4" height="78" rx="1" fill="var(--color-building-stage1)" />
      <rect x="92" y="60" width="4" height="78" rx="1" fill="var(--color-building-stage1)" />
      <rect x="54" y="80" width="4" height="58" rx="1" fill="var(--color-building-stage1)" opacity="0.7" />
      {/* Horizontal scaffold rungs */}
      <rect x="24" y="60" width="72" height="4" rx="1" fill="var(--color-building-stage1)" />
      <rect x="24" y="85" width="72" height="3" rx="1" fill="var(--color-building-stage1)" opacity="0.8" />
      <rect x="24" y="110" width="72" height="3" rx="1" fill="var(--color-building-stage1)" opacity="0.8" />
      {/* Cross bracing */}
      <line x1="24" y1="60" x2="96" y2="138" stroke="var(--color-building-stage1)" strokeWidth="2" opacity="0.5" />
      <line x1="96" y1="60" x2="24" y2="138" stroke="var(--color-building-stage1)" strokeWidth="2" opacity="0.5" />
    </svg>
  )
}
