// Focused: the catalog, one row at a time. The rail lists every design question (the old studio's
// groups, then rows born here under their Figma track); the main area shows the row's cards, each
// with its drawing: Today first, then every past option, then the options born here.
//
// A card does what its `runs` says. Live: switches in place. Old studio: opens the archive studio
// in a new tab with that option set. Future: shows its drawing and links; nothing runs it yet.

import {LaunchIcon} from '@sanity/icons/Launch'
import {Box, Button, Card, Flex, Inline, Stack, Text} from '@sanity/ui'
import {useMemo, useState} from 'react'

import {
  archiveLink,
  type CatalogCard,
  type CatalogRow,
  catalogCounts,
  GROUP_ORDER,
} from '../catalog/catalog'
import {OptionDiagram, SpecDiagram} from '../catalog/drawing/diagram'
import diagrams from '../catalog/drawing/diagrams.json'
import {type DiagramEntry} from '../catalog/drawing/types'
import {PROJECT_ORDER, type ProjectKey} from '../options/define'
import {choiceFor, type Selection} from '../options/selection'
import {setChoice, useSelection} from '../options/store'
import {ProjectChip} from './parts'

const ENTRIES = (diagrams as unknown as {diagrams: Record<string, DiagramEntry>}).diagrams

/** The card in force on a row: the live choice when the row has a registry row, else Today. */
function appliedKey(row: CatalogRow, selection: Selection): string {
  const live = row.cards.find((c) => c.live)?.live?.row
  if (!live) return 'today'
  const choice = choiceFor(selection, live)
  if (choice === 'baseline') return 'today'
  return row.cards.find((c) => c.live?.letter === choice)?.key ?? 'today'
}

function groupsOf(rows: CatalogRow[]): [string, CatalogRow[]][] {
  const map = new Map<string, CatalogRow[]>()
  for (const row of rows) map.set(row.group, [...(map.get(row.group) ?? []), row])
  return [...map.entries()].sort(([a], [b]) => {
    const ia = GROUP_ORDER.indexOf(a)
    const ib = GROUP_ORDER.indexOf(b)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
  })
}

export function Focused(props: {project: ProjectKey | 'all'; rows: CatalogRow[]}) {
  const rows = useMemo(
    () =>
      props.project === 'all'
        ? [...props.rows].sort(
            (a, b) => PROJECT_ORDER.indexOf(a.project) - PROJECT_ORDER.indexOf(b.project),
          )
        : props.rows.filter((r) => r.project === props.project),
    [props.project, props.rows],
  )
  const selection = useSelection()
  const [openRow, setOpenRow] = useState<string | null>(null)
  const current = rows.find((r) => r.id === openRow) ?? rows[0]
  const groups = useMemo(() => groupsOf(rows), [rows])
  const [folded, setFolded] = useState<Record<string, boolean>>({})
  const counts = catalogCounts(rows)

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

  return (
    <Flex style={{minHeight: 0, flex: 1}}>
      <Card
        borderRight
        style={{width: 250, flex: 'none', overflow: 'auto'}}
        padding={2}
        data-testid="focused-rail"
      >
        <Stack gap={1}>
          <Box paddingX={2} paddingY={2}>
            <Text size={0} muted>
              {counts.rows} rows · {counts.options} options · {counts.live} live · {counts.archive}{' '}
              old studio · {counts.future} future
            </Text>
          </Box>
          {groups.map(([group, groupRows]) => {
            const isFolded = folded[group] ?? false
            return (
              <Stack key={group} gap={1}>
                <Card
                  as="button"
                  radius={2}
                  paddingX={2}
                  paddingTop={3}
                  paddingBottom={1}
                  onClick={() => setFolded((f) => ({...f, [group]: !isFolded}))}
                  style={{textAlign: 'left', border: 0, width: '100%', background: 'none'}}
                >
                  <Flex gap={2}>
                    <Text size={0} weight="semibold" muted>
                      {isFolded ? '›' : '⌄'}
                    </Text>
                    <Box flex={1}>
                      <Text size={0} weight="semibold" muted>
                        {group.toUpperCase()}
                      </Text>
                    </Box>
                    <Text size={0} muted>
                      {groupRows.length}
                    </Text>
                  </Flex>
                </Card>
                {!isFolded &&
                  groupRows.map((row) => {
                    const key = appliedKey(row, selection)
                    const card = row.cards.find((c) => c.key === key)
                    return (
                      <Card
                        key={row.id}
                        as="button"
                        radius={2}
                        padding={2}
                        tone={row.id === current.id ? 'primary' : 'default'}
                        selected={row.id === current.id}
                        onClick={() => setOpenRow(row.id)}
                        style={{textAlign: 'left', border: 0, width: '100%'}}
                        data-testid={`rail-row-${row.id}`}
                      >
                        <Flex gap={2} align="center">
                          <Box style={{width: 34, flex: 'none'}}>
                            <Text
                              size={0}
                              weight="semibold"
                              style={{color: 'var(--card-muted-fg-color)'}}
                            >
                              {row.tag}
                            </Text>
                          </Box>
                          <Box flex={1} style={{minWidth: 0}}>
                            <Text
                              size={1}
                              textOverflow="ellipsis"
                              style={{color: 'var(--card-fg-color)'}}
                            >
                              {row.title}
                            </Text>
                          </Box>
                          <LetterBadge text={card?.letter ?? 'Today'} />
                        </Flex>
                      </Card>
                    )
                  })}
              </Stack>
            )
          })}
        </Stack>
      </Card>
      <Box flex={1} padding={3} style={{overflow: 'auto'}} data-testid="focused-main">
        <Stack gap={3}>
          <Flex gap={2} align="flex-start">
            <Stack gap={2} flex={1}>
              <Text size={2} weight="semibold">
                {current.tag} {current.title}
              </Text>
              <Text size={1} muted>
                Showing{' '}
                {appliedCard?.letter === 'Today' ? 'Today' : `option ${appliedCard?.letter}`}. Live
                cards switch here; Old studio cards open the archive studio with that option set.
              </Text>
            </Stack>
            <Inline gap={2}>
              <ProjectChip project={current.project} short />
              {current.figmaRow && (
                <Text size={0} muted>
                  <code>{current.figmaRow}</code>
                </Text>
              )}
            </Inline>
          </Flex>
          {current.cover && (
            <Text size={1} muted>
              {current.cover}
            </Text>
          )}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
              gap: 10,
            }}
          >
            {current.cards.map((card) => (
              <OptionCard
                key={card.key}
                row={current}
                card={card}
                selected={card.key === applied}
              />
            ))}
          </div>
          {current.where && (
            <Text size={0} muted>
              Where: {current.where}
            </Text>
          )}
        </Stack>
      </Box>
    </Flex>
  )
}

function LetterBadge(props: {text: string}) {
  return (
    <span
      style={{
        border: '1px solid var(--card-border-color)',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        lineHeight: '16px',
        minWidth: 18,
        padding: '0 5px',
        textAlign: 'center',
        color: 'var(--card-fg-color)',
      }}
    >
      {props.text === 'Today' ? 'T' : props.text}
    </span>
  )
}

const RUNS_CHIP: Record<string, {text: string; bg: string; fg: string}> = {
  today: {text: 'Today', bg: '#1f2937', fg: '#fff'},
  live: {text: 'Live', bg: '#d7f5dd', fg: '#14532d'},
  archive: {text: 'Old studio', bg: '#e8e3fb', fg: '#3b2a86'},
  future: {text: 'Future', bg: '#eceff3', fg: '#3f4652'},
}

const STATUS_DOT: Record<CatalogCard['status'], {color: string; word: string}> = {
  today: {color: '#1f2937', word: 'what ships'},
  picked: {color: '#16a34a', word: 'picked'},
  shipped: {color: '#16a34a', word: 'shipped'},
  candidate: {color: '#7c3aed', word: 'candidate'},
  exploration: {color: '#9ca3af', word: 'exploration'},
  archived: {color: '#9ca3af', word: 'archived'},
  lineage: {color: '#9ca3af', word: 'lineage'},
}

function Chip(props: {text: string; bg: string; fg: string}) {
  return (
    <span
      style={{
        background: props.bg,
        color: props.fg,
        borderRadius: 999,
        fontSize: 10,
        fontWeight: 600,
        lineHeight: '16px',
        padding: '0 6px',
        whiteSpace: 'nowrap',
      }}
    >
      {props.text}
    </span>
  )
}

function Drawing(props: {row: CatalogRow; card: CatalogCard}) {
  let {card} = props
  // Today borrows the drawing of the past option it is, when there is one.
  if (card.key === 'today') {
    const picked = props.row.cards.find((c) => c.status === 'picked' && c.origin === 'old')
    if (picked) card = picked
    else return <OptionDiagram spec={{shapes: []}} />
  }
  const entry = card.drawingKey ? ENTRIES[card.drawingKey] : undefined
  if (entry) return <SpecDiagram entry={entry} />
  return <OptionDiagram spec={card.drawing} />
}

function OptionCard(props: {row: CatalogRow; card: CatalogCard; selected: boolean}) {
  const {card, row, selected} = props
  const runsKey = card.key === 'today' ? 'today' : card.runs
  const chip = RUNS_CHIP[runsKey]
  const dot = STATUS_DOT[card.status]
  const act = () => {
    if (card.live) setChoice(card.live.row, card.live.letter)
    else if (card.runs === 'archive' && card.archive)
      window.open(archiveLink(card.archive.component, card.archive.option), '_blank', 'noopener')
  }
  const clickable = Boolean(card.live) || card.runs === 'archive'
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      data-testid={`catalog-card-${row.id}-${card.key}`}
      onClick={clickable ? act : undefined}
      onKeyDown={(event) => {
        if (clickable && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          act()
        }
      }}
      title={
        card.live
          ? 'Switch to this option here'
          : card.runs === 'archive'
            ? 'Opens the old studio in a new tab with this option set'
            : 'Not built yet'
      }
      style={{
        position: 'relative',
        borderRadius: 10,
        padding: selected ? 11 : 12,
        border: selected ? '2px solid #7c5cf0' : '1px solid var(--card-border-color)',
        background: selected ? 'rgba(124, 92, 240, 0.06)' : 'var(--card-bg-color)',
        boxShadow: selected ? '0 2px 10px rgba(110, 70, 220, 0.18)' : '0 1px 2px rgba(0,0,0,0.06)',
        cursor: clickable ? 'pointer' : 'default',
        opacity: card.runs === 'future' && card.key !== 'today' ? 0.75 : 1,
      }}
    >
      {selected && (
        <span style={{position: 'absolute', top: 6, right: 9, color: '#7c5cf0', fontSize: 13}}>
          ✓
        </span>
      )}
      <Stack gap={3}>
        <div style={{width: '100%'}}>
          <Drawing row={row} card={card} />
        </div>
        <Stack gap={2}>
          <Text size={1} weight="medium">
            {card.key === 'today' ? 'Today' : `${card.letter} · ${card.title}`}
          </Text>
          <Text size={0} muted style={{minHeight: 30}}>
            {card.oneLiner}
          </Text>
          <Flex gap={2} align="center" wrap="wrap">
            <Inline gap={1}>
              <span
                style={{
                  display: 'inline-block',
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  background: dot.color,
                }}
              />
              <Text size={0} muted>
                {dot.word}
              </Text>
            </Inline>
            <Box flex={1} />
            {card.status === 'picked' && card.key !== 'today' && (
              <Chip text="Picked" bg="#dcfce7" fg="#14532d" />
            )}
            <Chip {...chip} />
          </Flex>
          {(card.waitsFor?.length ?? 0) > 0 && (
            <Text size={0} muted>
              Live here once seam {card.waitsFor?.join(', ')} is in the build.
            </Text>
          )}
          <Flex gap={1} wrap="wrap" onClick={(e) => e.stopPropagation()}>
            {card.pr && <LinkButton href={card.pr} text={`#${card.pr.split('/').pop()}`} />}
            {card.figma && <LinkButton href={card.figma} text="Figma" />}
            {card.story && <LinkButton href={card.story} text="Storybook" />}
            {card.archive && card.runs !== 'future' && card.key !== 'today' && card.live && (
              <LinkButton
                href={archiveLink(card.archive.component, card.archive.option)}
                text="Old studio"
              />
            )}
          </Flex>
        </Stack>
      </Stack>
    </div>
  )
}

function LinkButton(props: {href: string; text: string}) {
  return (
    <Button
      as="a"
      href={props.href}
      target="_blank"
      rel="noreferrer"
      mode="bleed"
      fontSize={0}
      padding={1}
      icon={LaunchIcon}
      text={props.text}
    />
  )
}
