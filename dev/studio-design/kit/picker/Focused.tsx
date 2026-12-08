// The catalog body of the Design options window, ported from the old studio's ConfigBody: a rail of
// groups and rows on the left, the selected row's cards on the right, each with its drawing.
//
// The rail groups rows by project, then by Figma track. (The old studio grouped them by release,
// "Open beta" and "GA candidates"; who gets an option is now its rollout stage, a chip on each card.)
// Today is always the first card. A card does what its
// `runs` says. Live: switches in place. Old studio: opens the archive studio in a new tab with that
// option set. Future: drawn only, shown like the old "Not drawn" card.

import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {LaunchIcon} from '@sanity/icons/Launch'
import {Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {useMemo, useState} from 'react'

import {getSeam} from '../baseline'
import {archiveLink, type CatalogCard, type CatalogRow} from '../catalog/catalog'
import {OptionDiagram, SpecDiagram} from '../catalog/drawing/diagram'
import diagrams from '../catalog/drawing/diagrams.json'
import {type DiagramEntry} from '../catalog/drawing/types'
import {PROJECT_ORDER, type ProjectKey, PROJECTS} from '../options/define'
import {choiceFor, type Selection} from '../options/selection'
import {setChoice, useSelection} from '../options/store'
import {rolloutLabel, STAGE_AUDIENCE, STAGE_TITLES} from '../rollout/stages'
import {compareTracks, trackLink, trackName, type TrackId} from '../tracks'
import {ProjectChip} from './parts'
import {RescopePanel} from './Rescope'
import {type Dot, ICON_18, Label, StatusDot, SURFACE} from './surface'

const ENTRIES = (diagrams as unknown as {diagrams: Record<string, DiagramEntry>}).diagrams

/** The card in force on a row: the live choice when the row has a registry row, else Today. */
export function appliedKey(row: CatalogRow, selection: Selection): string {
  const live = row.cards.find((c) => c.live)?.live?.row
  if (!live) return 'today'
  const choice = choiceFor(selection, live)
  if (choice === 'baseline') return 'today'
  return row.cards.find((c) => c.live?.letter === choice)?.key ?? 'today'
}

/** Lineage cards (retired picks, archived options) are kept, and shown only when asked. */
export function isLineage(card: CatalogCard): boolean {
  return card.status === 'lineage' || card.status === 'archived'
}

export function scopeRows(rows: CatalogRow[], project: ProjectKey | 'all'): CatalogRow[] {
  return project === 'all'
    ? [...rows].sort((a, b) => PROJECT_ORDER.indexOf(a.project) - PROJECT_ORDER.indexOf(b.project))
    : rows.filter((r) => r.project === project)
}

interface RailGroup {
  key: string
  project: ProjectKey
  track: TrackId | undefined
  rows: CatalogRow[]
}

/** One group per project and track, projects in their fixed order, tracks by number. */
function groupsOf(rows: CatalogRow[]): RailGroup[] {
  const map = new Map<string, RailGroup>()
  for (const row of rows) {
    const key = `${row.project}|${row.track ?? ''}`
    const group = map.get(key) ?? {key, project: row.project, track: row.track, rows: []}
    group.rows.push(row)
    map.set(key, group)
  }
  return [...map.values()].sort(
    (a, b) =>
      PROJECT_ORDER.indexOf(a.project) - PROJECT_ORDER.indexOf(b.project) ||
      compareTracks(a.track, b.track),
  )
}

export function Focused(props: {
  project: ProjectKey | 'all'
  rows: CatalogRow[]
  showLineage: boolean
}) {
  const rows = useMemo(() => scopeRows(props.rows, props.project), [props.project, props.rows])
  const selection = useSelection()
  const [openRow, setOpenRow] = useState<string | null>(null)
  const current = rows.find((r) => r.id === openRow) ?? rows[0]
  const groups = useMemo(() => groupsOf(rows), [rows])
  const [unfolded, setUnfolded] = useState<Record<string, boolean>>({})

  if (!current) {
    return (
      <Box padding={4}>
        <Text muted size={1}>
          No rows in this project yet.
        </Text>
      </Box>
    )
  }

  const applied = appliedKey(current, selection)
  const appliedCard = current.cards.find((c) => c.key === applied)
  const cards = current.cards.filter((c) => props.showLineage || !isLineage(c) || c.key === applied)
  const hiddenLineage = current.cards.length - cards.length

  return (
    <Flex style={{flex: 1, minHeight: 0}}>
      <Box
        data-testid="focused-rail"
        padding={2}
        style={{
          ...SURFACE.panel,
          flexShrink: 0,
          margin: '0 0 12px 12px',
          overflow: 'auto',
          width: 250,
        }}
      >
        <Stack gap={3}>
          {groups.map(({key: group, project, track, rows: groupRows}, index) => {
            // The first group stays open; the others fold until opened or holding the selected row.
            const collapsible = index > 0
            const folded =
              collapsible && !unfolded[group] && !groupRows.some((r) => r.id === current.id)
            const changedHere = groupRows.filter((r) => appliedKey(r, selection) !== 'today').length
            // With every project shown, each project's first track starts with the project's name.
            const firstOfProject = props.project === 'all' && groups[index - 1]?.project !== project
            return (
              <Stack gap={1} key={group}>
                {firstOfProject ? (
                  <Flex align="center" gap={2} paddingX={2} paddingTop={index ? 2 : 0}>
                    <ProjectChip project={project} short />
                    <Text size={1} weight="medium">
                      {PROJECTS[project].title}
                    </Text>
                  </Flex>
                ) : null}
                {collapsible ? (
                  <Card
                    aria-expanded={!folded}
                    as="button"
                    data-testid="rail-group-toggle"
                    onClick={() => setUnfolded((u) => ({...u, [group]: folded}))}
                    padding={2}
                    radius={2}
                    style={{cursor: 'pointer', textAlign: 'left', width: '100%', border: 0}}
                    tone="default"
                  >
                    <Flex align="center" gap={2}>
                      <ChevronDownIcon
                        style={{fontSize: 15, transform: folded ? 'rotate(-90deg)' : undefined}}
                      />
                      <Box flex={1}>
                        <Label>{trackName(track)}</Label>
                      </Box>
                      <TrackFigmaLink track={track} />
                      {changedHere ? (
                        <StatusDot color="caution" title={`${changedHere} changed from Today`} />
                      ) : null}
                      <Text muted size={0}>
                        {groupRows.length}
                      </Text>
                    </Flex>
                  </Card>
                ) : (
                  <Flex align="center" gap={2} paddingX={2} paddingTop={1}>
                    <Box flex={1}>
                      <Label accent>{trackName(track)}</Label>
                    </Box>
                    <TrackFigmaLink track={track} />
                    {changedHere ? (
                      <StatusDot color="caution" title={`${changedHere} changed from Today`} />
                    ) : null}
                  </Flex>
                )}
                {folded
                  ? null
                  : groupRows.map((row) => (
                      <RailRow
                        key={row.id}
                        onSelect={() => setOpenRow(row.id)}
                        row={row}
                        selected={row.id === current.id}
                        selection={selection}
                      />
                    ))}
              </Stack>
            )
          })}
        </Stack>
      </Box>

      <Box flex={1} padding={3} style={{overflow: 'auto'}} data-testid="focused-main">
        <Stack gap={3}>
          <Stack gap={2}>
            <Flex align="baseline" gap={3}>
              <Box flex={1}>
                <Text size={2} weight="medium">
                  {current.tag} {current.title}
                </Text>
              </Box>
              <Flex align="center" gap={2}>
                <ProjectChip project={current.project} short />
                {current.figmaRow ? (
                  <Text muted size={0} title="Figma row">
                    <code>{current.figmaRow}</code>
                  </Text>
                ) : null}
              </Flex>
            </Flex>
            <Text muted size={0} data-testid="showing-line">
              {appliedCard?.key === 'today'
                ? 'Showing Today.'
                : `Showing option ${appliedCard?.letter}.`}{' '}
              Click a card to apply it. Old studio cards open the archive studio in a new tab.
            </Text>
            {current.cover ? (
              <Text muted size={1}>
                {current.cover}
              </Text>
            ) : null}
          </Stack>
          <div
            role="radiogroup"
            style={{
              display: 'grid',
              gap: 12,
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            }}
          >
            {cards.map((card) => (
              <OptionCard card={card} chosen={card.key === applied} key={card.key} row={current} />
            ))}
          </div>
          {hiddenLineage > 0 ? (
            <Text muted size={0}>
              {hiddenLineage} lineage {hiddenLineage === 1 ? 'option is' : 'options are'} folded
              away. Show lineage options, in the footer, lists {hiddenLineage === 1 ? 'it' : 'them'}
              .
            </Text>
          ) : null}
          {current.where ? (
            <Text muted size={0}>
              Where: {current.where}
            </Text>
          ) : null}
        </Stack>
      </Box>
    </Flex>
  )
}

function RailRow(props: {
  row: CatalogRow
  selection: Selection
  selected: boolean
  onSelect: () => void
}) {
  const {row, selection, selected, onSelect} = props
  const key = appliedKey(row, selection)
  const card = row.cards.find((c) => c.key === key)
  const changed = key !== 'today'
  const letter = card?.key === 'today' ? 'T' : (card?.letter ?? 'T')
  return (
    <Card
      aria-current={selected}
      as="button"
      data-testid={`rail-row-${row.id}`}
      onClick={onSelect}
      padding={2}
      radius={2}
      selected={selected}
      style={{cursor: 'pointer', textAlign: 'left', width: '100%', border: 0}}
      tone="default"
    >
      <Flex align="center" gap={2}>
        <Box style={{width: 30, flex: 'none'}}>
          <Text size={0} style={{color: 'var(--card-muted-fg-color)'}}>
            {row.tag}
          </Text>
        </Box>
        <Box flex={1} style={{minWidth: 0}}>
          <Text size={1} style={{color: 'var(--card-fg-color)'}}>
            {row.title}
          </Text>
        </Box>
        {changed ? <StatusDot color="caution" title="Differs from Today" /> : null}
        <span
          style={{
            alignItems: 'center',
            border: '1px solid var(--card-border-color)',
            borderRadius: 9999,
            color: 'var(--card-fg-color)',
            display: 'flex',
            flex: 'none',
            fontSize: 11,
            height: 18,
            justifyContent: 'center',
            minWidth: 18,
          }}
          title={letter === 'T' ? 'Today' : `Option ${letter}`}
        >
          {letter}
        </span>
      </Flex>
    </Card>
  )
}

/** Where a card runs, as a small chip beside its status. */
const RUNS_CHIP: Record<string, {text: string; title: string; tone: Dot}> = {
  today: {text: 'Today', title: 'What the baseline ships', tone: 'default'},
  live: {text: 'Live', title: 'Switches here, on today’s code', tone: 'positive'},
  archive: {
    text: 'Old studio',
    title: 'Runs in the archive studio, on the code it was built on',
    tone: 'suggest',
  },
  future: {text: 'Future', title: 'Drawn or specified only; nothing runs it yet', tone: 'default'},
}

const STATUS: Record<CatalogCard['status'], {word: string; dot: Dot}> = {
  today: {word: 'what ships', dot: 'positive'},
  picked: {word: 'picked', dot: 'positive'},
  shipped: {word: 'shipped', dot: 'positive'},
  earlier: {word: 'earlier pick', dot: 'default'},
  candidate: {word: 'candidate', dot: 'suggest'},
  exploration: {word: 'exploration', dot: 'default'},
  archived: {word: 'lineage', dot: 'default'},
  lineage: {word: 'lineage', dot: 'default'},
}

/** Who gets the option, and when: `Open beta`, `→ Open beta`, `Open beta → GA · 12 Mar 2027`. */
function StageChip(props: {card: CatalogCard}) {
  const label = rolloutLabel(props.card.rollout)
  if (!label) return null
  const stage = props.card.rollout?.stage
  const history = props.card.rollout?.history ?? []
  const title = [
    stage
      ? `Now: ${STAGE_TITLES[stage]} (${STAGE_AUDIENCE[stage]})`
      : 'Not rolled out to anyone yet',
    props.card.rollout?.target
      ? `Next: ${STAGE_TITLES[props.card.rollout.target.stage]}${props.card.rollout.target.when ? `, ${props.card.rollout.target.when}` : ', no date yet'}${props.card.rollout.target.milestone ? ` (${props.card.rollout.target.milestone.title})` : ''}`
      : null,
    ...history.map((h) => `${h.date}: ${STAGE_TITLES[h.stage]}${h.note ? ` (${h.note})` : ''}`),
  ]
    .filter(Boolean)
    .join('\n')
  return (
    <span
      data-testid="stage-chip"
      style={{
        background: stage
          ? 'color-mix(in srgb, var(--card-badge-primary-dot-color) 22%, var(--card-bg-color))'
          : 'transparent',
        border: stage ? '1px solid transparent' : '1px dashed var(--card-border-color)',
        borderRadius: 9999,
        color: 'var(--card-fg-color)',
        fontSize: 11,
        lineHeight: '16px',
        padding: '0 6px',
        whiteSpace: 'nowrap',
      }}
      title={title}
    >
      {label}
    </span>
  )
}

function RunsChip(props: {runs: string}) {
  const chip = RUNS_CHIP[props.runs]
  return (
    <span
      data-testid="runs-chip"
      style={{
        alignItems: 'center',
        border: '1px solid var(--card-border-color)',
        borderRadius: 9999,
        color: 'var(--card-fg-color)',
        display: 'inline-flex',
        fontSize: 11,
        gap: 4,
        lineHeight: '16px',
        padding: '0 6px',
        whiteSpace: 'nowrap',
      }}
      title={chip.title}
    >
      <StatusDot color={chip.tone} title={chip.title} />
      {chip.text}
    </span>
  )
}

function Drawing(props: {card: CatalogCard}) {
  const {card} = props
  const entry = card.drawingKey ? ENTRIES[card.drawingKey] : undefined
  if (entry) return <SpecDiagram entry={entry} />
  return <OptionDiagram spec={card.drawing} />
}

function OptionCard(props: {row: CatalogRow; card: CatalogCard; chosen: boolean}) {
  const {card, row, chosen} = props
  const today = card.key === 'today'
  const runs = today ? 'today' : card.runs
  const future = !today && card.runs === 'future'
  const status = STATUS[card.status]
  const missing =
    !today && card.runs !== 'live' && card.status !== 'picked'
      ? (card.waitsFor ?? []).map((id) => getSeam(id)?.title ?? id)
      : []
  const clickable = Boolean(card.live) || card.runs === 'archive'
  const [rescoping, setRescoping] = useState(false)
  const act = () => {
    if (card.live) setChoice(card.live.row, card.live.letter)
    else if (card.runs === 'archive' && card.archive)
      window.open(archiveLink(card.archive.component, card.archive.option), '_blank', 'noopener')
  }
  const border = chosen
    ? '2px solid var(--card-badge-suggest-dot-color)'
    : `1px ${future ? 'dashed' : 'solid'} var(--card-border-color)`

  return (
    <div
      aria-checked={chosen}
      aria-disabled={!clickable}
      data-testid={`catalog-card-${row.id}-${card.key}`}
      onClick={clickable ? act : undefined}
      onKeyDown={(event) => {
        if (clickable && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          act()
        }
      }}
      role="radio"
      style={{
        background: chosen ? SURFACE.selected : 'var(--card-bg-color)',
        border,
        borderRadius: 10,
        boxShadow: chosen ? '0 2px 10px rgba(110, 70, 220, 0.18)' : SURFACE.raised.boxShadow,
        cursor: clickable ? 'pointer' : 'default',
        opacity: future ? 0.6 : isLineage(card) ? 0.7 : 1,
        padding: chosen ? 11 : 12,
        position: 'relative',
      }}
      tabIndex={clickable ? 0 : -1}
      title={
        card.live
          ? 'Switch to this option here'
          : card.runs === 'archive'
            ? 'Opens the old studio in a new tab with this option set'
            : 'Not built yet'
      }
    >
      <Stack gap={3}>
        <div style={{width: '100%'}}>
          <Drawing card={card} />
        </div>
        <Stack gap={2}>
          <Text size={1} weight="medium">
            {today ? 'Today' : `${card.letter} · ${card.title}`}
          </Text>
          <Text muted size={0} style={{minHeight: 32}}>
            {card.oneLiner}
          </Text>
          <Flex align="center" gap={2} wrap="wrap">
            <StatusDot color={status.dot} title={status.word} />
            <Text muted size={0}>
              {status.word}
            </Text>
            <Box flex={1} />
            {card.status === 'picked' && !today ? (
              <span
                style={{
                  background:
                    'color-mix(in srgb, var(--card-badge-positive-dot-color) 22%, var(--card-bg-color))',
                  borderRadius: 9999,
                  color: 'var(--card-fg-color)',
                  fontSize: 11,
                  lineHeight: '16px',
                  padding: '0 6px',
                }}
              >
                Picked
              </span>
            ) : null}
            <StageChip card={card} />
            <RunsChip runs={runs} />
          </Flex>
          {missing.length ? (
            <Flex align="center" gap={2} data-testid="needs-seam">
              <span
                style={{
                  background:
                    'color-mix(in srgb, var(--card-badge-caution-dot-color) 22%, var(--card-bg-color))',
                  borderRadius: 9999,
                  color: 'var(--card-fg-color)',
                  fontSize: 11,
                  lineHeight: '16px',
                  padding: '0 6px',
                  whiteSpace: 'nowrap',
                }}
              >
                Needs seam
              </span>
              <Text muted size={0}>
                {missing.join(', ')}
              </Text>
            </Flex>
          ) : null}
          {card.notYet && card.runs !== 'live' && card.status !== 'picked' ? (
            <Text muted size={0} data-testid="not-yet">
              Not ported yet: {card.notYet}
            </Text>
          ) : null}
          <Flex gap={2} wrap="wrap">
            {card.figma ? <LinkButton href={card.figma} label="Figma" /> : null}
            {card.story ? <LinkButton href={card.story} label="Storybook" /> : null}
            {card.pr ? <LinkButton href={card.pr} label={`#${card.pr.split('/').pop()}`} /> : null}
            {card.live && card.archive ? (
              <LinkButton
                href={archiveLink(card.archive.component, card.archive.option)}
                label="Old studio"
              />
            ) : null}
            {card.planKey ? (
              <Button
                data-testid="rescope"
                fontSize={1}
                mode={rescoping ? 'default' : 'bleed'}
                onClick={(e: {stopPropagation: () => void}) => {
                  e.stopPropagation()
                  setRescoping((r) => !r)
                }}
                padding={2}
                style={{height: 31}}
                text="Rescope"
              />
            ) : null}
          </Flex>
          {rescoping ? <RescopePanel card={card} onClose={() => setRescoping(false)} /> : null}
        </Stack>
      </Stack>
      {chosen ? (
        <span
          style={{
            color: 'var(--card-badge-suggest-dot-color)',
            position: 'absolute',
            right: 6,
            top: 4,
          }}
        >
          <CheckmarkIcon style={{fontSize: 20}} />
        </span>
      ) : null}
    </div>
  )
}

/** The track's page in Figma, the source of truth for its name. */
function TrackFigmaLink(props: {track: TrackId | undefined}) {
  if (!props.track) return null
  return (
    <a
      aria-label="Open the track in Figma"
      data-testid="track-figma-link"
      href={trackLink(props.track)}
      onClick={(e) => e.stopPropagation()}
      rel="noreferrer"
      style={{color: 'var(--card-muted-fg-color)', display: 'inline-flex'}}
      target="_blank"
      title="Open the track in Figma"
    >
      <LaunchIcon style={{fontSize: 15}} />
    </a>
  )
}

/** A link as a secondary button with the external-link icon. */
function LinkButton(props: {href: string; label: string}) {
  return (
    <Button
      as="a"
      fontSize={1}
      href={props.href}
      icon={<LaunchIcon style={ICON_18} />}
      mode="ghost"
      onClick={(e: {stopPropagation: () => void}) => e.stopPropagation()}
      padding={2}
      rel="noreferrer"
      style={{height: 31}}
      target="_blank"
      text={props.label}
    />
  )
}
