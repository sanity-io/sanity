// Focused: one project, track by track. The rail follows the project's Figma file; lineage sits at
// the end, folded.

import {LaunchIcon} from '@sanity/icons/Launch'
import {Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'
import {useMemo, useState} from 'react'

import {missingSeams} from '../baseline'
import {type OptionDef, type ProjectKey, type RowDef} from '../options/define'
import {choiceFor, type Choice} from '../options/selection'
import {setChoice, useSelection} from '../options/store'
import {NeedsSeamChip, RowHeader, StatusChip, statusWord, SurfaceTag} from './parts'

export function Focused(props: {project: ProjectKey; rows: RowDef[]}) {
  const rows = useMemo(() => props.rows.filter((r) => r.project === props.project), [props])
  const selection = useSelection()
  const [openRow, setOpenRow] = useState<string | null>(rows[0]?.row ?? null)
  const current = rows.find((r) => r.row === openRow) ?? rows[0]

  const tracks = useMemo(() => {
    const map = new Map<string, RowDef[]>()
    for (const row of rows) map.set(row.track, [...(map.get(row.track) ?? []), row])
    return [...map.entries()]
  }, [rows])
  const lineage = rows.flatMap((r) => r.options.filter((o) => o.status === 'lineage'))

  if (!current) {
    return (
      <Box padding={4}>
        <Text muted size={1}>
          No rows in this project yet. Add them in projects/&lt;project&gt;/rows.ts.
        </Text>
      </Box>
    )
  }

  return (
    <Flex style={{minHeight: 0, flex: 1}}>
      <Card
        borderRight
        style={{width: 230, flex: 'none', overflow: 'auto'}}
        padding={2}
        data-testid="focused-rail"
      >
        <Stack gap={1}>
          {tracks.map(([track, trackRows]) => (
            <Stack key={track} gap={1}>
              <Box paddingX={2} paddingTop={3} paddingBottom={1}>
                <Text size={0} weight="semibold" muted>
                  {track}
                </Text>
              </Box>
              {trackRows.map((row) => {
                const choice = choiceFor(selection, row)
                return (
                  <Card
                    key={row.row}
                    as="button"
                    radius={2}
                    padding={2}
                    tone={row.row === current.row ? 'primary' : 'default'}
                    selected={row.row === current.row}
                    onClick={() => setOpenRow(row.row)}
                    style={{textAlign: 'left', border: 0, width: '100%'}}
                  >
                    <Flex gap={2} align="center">
                      <Text size={1} weight="semibold" style={{color: 'var(--card-fg-color)'}}>
                        <code>{row.row}</code>
                      </Text>
                      <Box flex={1} style={{minWidth: 0}}>
                        <Text
                          size={1}
                          textOverflow="ellipsis"
                          style={{color: 'var(--card-fg-color)'}}
                        >
                          {row.title}
                        </Text>
                      </Box>
                      <Text
                        size={1}
                        weight="semibold"
                        style={{color: 'var(--card-muted-fg-color)'}}
                      >
                        {choice === 'baseline' ? 'Baseline' : choice}
                      </Text>
                    </Flex>
                  </Card>
                )
              })}
            </Stack>
          ))}
          <details style={{marginTop: 12}}>
            <summary style={{cursor: 'pointer', padding: '4px 8px'}}>
              <Text as="span" size={0} weight="semibold" muted>
                Lineage · {lineage.length} {lineage.length === 1 ? 'option' : 'options'}
              </Text>
            </summary>
            <Stack gap={2} padding={2}>
              {lineage.map((o) => (
                <Text key={`${o.row}${o.letter}`} size={0} muted>
                  <code>
                    {o.row} {o.letter}
                  </code>{' '}
                  {o.title}: lost “{o.lineage?.round}”, {o.lineage?.date}, to {o.lineage?.won}.
                </Text>
              ))}
            </Stack>
          </details>
        </Stack>
      </Card>
      <Box flex={1} padding={3} style={{overflow: 'auto'}} data-testid="focused-main">
        <Stack gap={3}>
          <RowHeader row={current} size="large" />
          <Flex gap={2} wrap="wrap" align="center">
            {current.surfaces.map((s) => (
              <SurfaceTag key={s} surface={s} />
            ))}
            <Button
              as="a"
              href={current.options[0]?.links.figma}
              target="_blank"
              rel="noreferrer"
              mode="bleed"
              fontSize={1}
              padding={2}
              icon={LaunchIcon}
              text="Figma row"
            />
            {current.baseline.pr && (
              <Button
                as="a"
                href={current.baseline.pr}
                target="_blank"
                rel="noreferrer"
                mode="bleed"
                fontSize={1}
                padding={2}
                text={`#${current.baseline.pr.split('/').pop()} merged`}
              />
            )}
            <Tooltip
              portal
              content={
                <Box padding={2}>
                  <Text size={1}>Next: two options side by side on the same document.</Text>
                </Box>
              }
            >
              <span>
                <Button mode="ghost" fontSize={1} padding={2} text="Compare two" disabled />
              </span>
            </Tooltip>
          </Flex>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 8,
            }}
          >
            <OptionCard
              label="Baseline"
              status="Baseline"
              summary={current.baseline.summary}
              selected={choiceFor(selection, current) === 'baseline'}
              onSelect={() => setChoice(current, 'baseline')}
            />
            {current.options.map((option) => (
              <OptionCard
                key={option.letter}
                option={option}
                label={`${option.letter} · ${option.title}`}
                status={statusWord(option)}
                summary={option.summary}
                selected={choiceFor(selection, current) === option.letter}
                onSelect={() => setChoice(current, option.letter as Choice)}
              />
            ))}
          </div>
        </Stack>
      </Box>
    </Flex>
  )
}

function OptionCard(props: {
  label: string
  status: ReturnType<typeof statusWord> | 'Baseline'
  summary: string
  selected: boolean
  onSelect: () => void
  option?: OptionDef
}) {
  const {option} = props
  const blocked = option ? missingSeams(option).length > 0 : false
  return (
    <Card
      as="button"
      radius={3}
      padding={3}
      border
      tone={props.selected ? 'primary' : 'default'}
      selected={props.selected}
      aria-disabled={blocked}
      onClick={blocked ? undefined : props.onSelect}
      style={{textAlign: 'left', cursor: blocked ? 'not-allowed' : 'pointer'}}
      data-testid={`option-card-${props.label.split(' ')[0]}`}
    >
      <Stack gap={3}>
        <Flex gap={2} align="center">
          <Box flex={1}>
            <Text size={1} weight="semibold" style={{color: 'var(--card-fg-color)'}}>
              {props.label}
            </Text>
          </Box>
          {option && <NeedsSeamChip option={option} />}
          <StatusChip status={props.status} />
        </Flex>
        <Text size={1} style={{color: 'var(--card-muted-fg-color)'}}>
          {props.summary}
        </Text>
        {option?.lineage && (
          <Text size={0} style={{color: 'var(--card-muted-fg-color)'}}>
            Lost “{option.lineage.round}” on {option.lineage.date} to {option.lineage.won}.{' '}
            {option.lineage.why}
          </Text>
        )}
        {option?.portedFrom && (
          <Text size={0} style={{color: 'var(--card-muted-fg-color)'}}>
            From {option.portedFrom}
          </Text>
        )}
      </Stack>
    </Card>
  )
}
