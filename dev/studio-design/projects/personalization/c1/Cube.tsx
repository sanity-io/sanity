import {type StateTone} from './stateTone'

/** The outline cube that leads the global perspective (old studio pane/Cube.tsx, global form only). */
export function CubeIcon({tone, size = 18}: {tone: StateTone; size?: number}) {
  const edge = {stroke: tone.icon, strokeLinejoin: 'round' as const, strokeWidth: 1.7}
  return (
    <svg aria-hidden="true" fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <path d="M3.5 7.25 12 12v9.5l-8.5-4.75v-9.5Z" fill="var(--card-bg-color)" {...edge} />
      <path d="M12 12l8.5-4.75v9.5L12 21.5V12Z" fill="var(--card-bg-color)" {...edge} />
      <path d="M12 2.5 20.5 7.25 12 12 3.5 7.25 12 2.5Z" fill="var(--card-bg-color)" {...edge} />
    </svg>
  )
}
