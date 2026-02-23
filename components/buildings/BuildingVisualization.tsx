import type { BuildingState } from '@/lib/types'
import BuildingNew from './BuildingNew'
import BuildingStage1 from './BuildingStage1'
import BuildingStage2 from './BuildingStage2'
import BuildingStage3 from './BuildingStage3'
import BuildingStage4 from './BuildingStage4'
import BuildingStage5 from './BuildingStage5'
import BuildingDecay from './BuildingDecay'

interface Props {
  buildingState: BuildingState
  className?: string
}

const LABELS: Record<BuildingState, string> = {
  new: 'Empty lot — start your streak to begin construction',
  'stage-1': 'Building: Stage 1 of 5 — scaffolding up (streak 1–6 days)',
  'stage-2': 'Building: Stage 2 of 5 — walls taking shape (streak 7–13 days)',
  'stage-3': 'Building: Stage 3 of 5 — complete structure (streak 14–29 days)',
  'stage-4': 'Building: Stage 4 of 5 — decorated building (streak 30–59 days)',
  'stage-5': 'Building: Stage 5 of 5 — landmark building (streak 60+ days)',
  decay: 'Crumbling building — streak broken, check in to rebuild',
}

export default function BuildingVisualization({ buildingState, className }: Props) {
  const label = LABELS[buildingState]

  const svgClass = className ?? 'w-full h-auto'

  let Building: React.ComponentType<{ className?: string }>
  switch (buildingState) {
    case 'stage-1':
      Building = BuildingStage1
      break
    case 'stage-2':
      Building = BuildingStage2
      break
    case 'stage-3':
      Building = BuildingStage3
      break
    case 'stage-4':
      Building = BuildingStage4
      break
    case 'stage-5':
      Building = BuildingStage5
      break
    case 'decay':
      Building = BuildingDecay
      break
    default:
      Building = BuildingNew
  }

  return (
    <div role="img" aria-label={label}>
      <Building className={svgClass} />
    </div>
  )
}
