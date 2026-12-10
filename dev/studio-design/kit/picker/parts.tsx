// The five parts both picker views are built from: project chip, row header, letter switch, status
// chip and surface tag. Consistency comes from these, so neither view draws its own.

import {Badge, Box, Button, Flex, Inline, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'

import {missingSeams, BASE_TITLE} from '../baseline'
import {
  type OptionDef,
  type ProjectKey,
  PROJECTS,
  type RowDef,
  type Surface,
  SURFACE_TITLES,
} from '../options/define'
import {type Choice} from '../options/selection'

/** The project chip: the only colour in the picker. `short` shows the two-letter code. */
export function ProjectChip(props: {project: ProjectKey; short?: boolean}) {
  const info = PROJECTS[props.project]
  return (
    <span
      data-testid={`project-chip-${props.project}`}
      title={info.title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        borderRadius: 999,
        padding: props.short ? '1px 6px' : '2px 8px',
        background: info.color,
        color: '#101112',
        fontSize: 11,
        fontWeight: 600,
        lineHeight: '16px',
        whiteSpace: 'nowrap',
      }}
    >
      {props.short ? props.project.toUpperCase() : info.title}
    </span>
  )
}

/** A dot in the project colour, for the scope switch and the launcher. */
export function ProjectDot(props: {project: ProjectKey}) {
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-block',
        width: 8,
        height: 8,
        borderRadius: 999,
        background: PROJECTS[props.project].color,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.25)',
      }}
    />
  )
}

export type StatusWord = 'Baseline' | 'Exploring' | 'Picked' | 'In PR' | 'Shipped' | 'Lineage'

const STATUS_TONE: Record<StatusWord, 'default' | 'primary' | 'positive' | 'caution' | 'suggest'> =
  {
    'Baseline': 'default',
    'Exploring': 'primary',
    'Picked': 'suggest',
    'In PR': 'caution',
    'Shipped': 'positive',
    'Lineage': 'default',
  }

/** One set of status words for every project. "In PR" is a picked option with a PR link. */
export function statusWord(option: OptionDef): StatusWord {
  if (option.status === 'picked' && option.links.pr) return 'In PR'
  return (
    {exploring: 'Exploring', picked: 'Picked', shipped: 'Shipped', lineage: 'Lineage'} as const
  )[option.status]
}

/** The row's own status: the status of its most advanced option. */
export function rowStatus(row: RowDef): StatusWord {
  const words = row.options.map(statusWord)
  for (const w of ['In PR', 'Picked', 'Shipped', 'Exploring'] as const) {
    if (words.includes(w)) return w
  }
  return 'Lineage'
}

export function StatusChip(props: {status: StatusWord}) {
  return (
    <Badge tone={STATUS_TONE[props.status]} fontSize={0} data-testid={`status-${props.status}`}>
      {props.status}
    </Badge>
  )
}

export function SurfaceTag(props: {surface: Surface}) {
  return (
    <span
      style={{
        display: 'inline-block',
        border: '1px solid var(--card-border-color)',
        borderRadius: 4,
        padding: '0 6px',
        fontSize: 11,
        lineHeight: '18px',
        color: 'var(--card-muted-fg-color)',
        whiteSpace: 'nowrap',
      }}
    >
      {SURFACE_TITLES[props.surface]}
    </span>
  )
}

/** The row header: project, Figma row id, title, status. A row is one design question. */
export function RowHeader(props: {row: RowDef; size?: 'small' | 'large'}) {
  const {row} = props
  const large = props.size === 'large'
  return (
    <Flex align="center" gap={2} wrap="wrap">
      <ProjectChip project={row.project} short />
      <Text size={large ? 2 : 1} weight="semibold">
        <code>{row.row}</code>
      </Text>
      <Box flex={1} style={{minWidth: 0}}>
        <Text size={large ? 2 : 1} textOverflow="ellipsis">
          {row.title}
        </Text>
      </Box>
      <StatusChip status={rowStatus(row)} />
    </Flex>
  )
}

/** Baseline first, then the row's letters. A letter whose seams are missing is shown but cannot switch. */
export function LetterSwitch(props: {
  row: RowDef
  value: Choice
  onChange: (choice: Choice) => void
  size?: 'small'
  hideLineage?: boolean
}) {
  const {row, value, onChange} = props
  const options = props.hideLineage
    ? row.options.filter((o) => o.status !== 'lineage')
    : row.options
  return (
    <Inline gap={1} data-testid={`letter-switch-${row.row}`}>
      <Button
        mode={value === 'baseline' ? 'default' : 'bleed'}
        tone={value === 'baseline' ? 'primary' : 'default'}
        fontSize={props.size === 'small' ? 0 : 1}
        padding={2}
        text={BASE_TITLE}
        onClick={() => onChange('baseline')}
        selected={value === 'baseline'}
      />
      {options.map((option) => {
        const missing = missingSeams(option)
        const button = (
          <Button
            key={option.letter}
            mode={value === option.letter ? 'default' : 'bleed'}
            tone={value === option.letter ? 'primary' : 'default'}
            fontSize={props.size === 'small' ? 0 : 1}
            padding={2}
            text={option.letter}
            disabled={missing.length > 0}
            selected={value === option.letter}
            onClick={() => onChange(option.letter)}
            data-testid={`letter-${row.row}-${option.letter}`}
          />
        )
        if (!missing.length) return button
        return (
          <Tooltip
            key={option.letter}
            portal
            content={
              <Box padding={2}>
                <Text size={1}>Needs seam: {missing.map((s) => s.title).join(', ')}</Text>
              </Box>
            }
          >
            <span>{button}</span>
          </Tooltip>
        )
      })}
    </Inline>
  )
}

/** "Needs seam", shown on an option whose hook in core is not in this build yet. */
export function NeedsSeamChip(props: {option: OptionDef}) {
  const missing = missingSeams(props.option)
  if (!missing.length) return null
  return (
    <Tooltip
      portal
      content={
        <Box padding={2} style={{maxWidth: 300}}>
          {missing.map((seam) => (
            <Text key={seam.id} size={1}>
              {seam.title} ({seam.status}): {seam.slot}
            </Text>
          ))}
        </Box>
      }
    >
      <Badge tone="caution" fontSize={0} data-testid="needs-seam">
        Needs seam
      </Badge>
    </Tooltip>
  )
}
