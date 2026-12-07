// Stacked: every project as a layer, rows grouped by where they land on screen, and a clash line
// when two projects change the same surface.

import {Box, Button, Card, Flex, Inline, Stack, Text} from '@sanity/ui'

import {PROJECT_ORDER, PROJECTS, type RowDef, SURFACE_ORDER} from '../options/define'
import {changeCounts, choiceFor, findClashes} from '../options/selection'
import {resolveClash, setChoice, toggleProject, useSelection} from '../options/store'
import {LetterSwitch, ProjectChip, ProjectDot, SurfaceTag} from './parts'

export function Stacked(props: {rows: RowDef[]}) {
  const {rows} = props
  const selection = useSelection()
  const counts = changeCounts(selection, rows)
  const clashes = findClashes(selection, rows)
  const visible = rows.filter((r) => selection.projects.includes(r.project))
  const changed = visible.filter((r) => choiceFor(selection, r) !== 'baseline')
  const onBaseline = visible.filter((r) => choiceFor(selection, r) === 'baseline')
  const mainProjects = new Set(onBaseline.map((r) => r.project)).size

  return (
    <Stack gap={3} padding={3} style={{overflow: 'auto', flex: 1}} data-testid="stacked">
      <Flex gap={2} align="center" wrap="wrap" data-testid="layers">
        <Text size={1} weight="semibold" muted>
          Projects on
        </Text>
        {PROJECT_ORDER.map((p) => {
          const on = selection.projects.includes(p)
          const hasRows = rows.some((r) => r.project === p)
          return (
            <Button
              key={p}
              mode={on ? 'ghost' : 'bleed'}
              fontSize={1}
              padding={2}
              onClick={() => toggleProject(p)}
              data-testid={`layer-${p}`}
              title={on ? 'Switch this project off' : 'Switch this project on'}
            >
              <Inline gap={2}>
                <ProjectDot project={p} />
                <Text
                  size={1}
                  muted={!on}
                  style={{textDecoration: on ? undefined : 'line-through'}}
                >
                  {PROJECTS[p].title}
                  {hasRows ? ` ${counts[p]}` : ''}
                  {on ? '' : ', hidden'}
                </Text>
              </Inline>
            </Button>
          )
        })}
      </Flex>

      {SURFACE_ORDER.map((surface) => {
        const group = changed.filter((r) => r.surfaces.includes(surface))
        if (!group.length) return null
        const clash = clashes.find((c) => c.surface === surface)
        return (
          <Card key={surface} radius={3} border padding={3} data-testid={`surface-${surface}`}>
            <Stack gap={3}>
              <Box>
                <SurfaceTag surface={surface} />
              </Box>
              {group.map((row) => (
                <StackedLine key={row.row} row={row} />
              ))}
              {clash && (
                <Card tone="caution" radius={2} padding={2} data-testid={`clash-${surface}`}>
                  <Flex gap={2} align="center" wrap="wrap">
                    <Text size={1}>
                      {clash.projects.length === 2 ? 'Two' : clash.projects.length} projects change
                      this surface.
                    </Text>
                    <Button
                      mode={clash.resolution === 'both' ? 'default' : 'bleed'}
                      fontSize={1}
                      padding={2}
                      text="Show both"
                      onClick={() => resolveClash(surface, 'both')}
                    />
                    {clash.projects.map((p) => (
                      <Button
                        key={p}
                        mode={clash.resolution === p ? 'default' : 'bleed'}
                        fontSize={1}
                        padding={2}
                        text={`Show ${p.toUpperCase()} only`}
                        onClick={() => resolveClash(surface, p)}
                      />
                    ))}
                  </Flex>
                </Card>
              )}
            </Stack>
          </Card>
        )
      })}

      {!changed.length && (
        <Text size={1} muted>
          Every row is on Baseline.
        </Text>
      )}

      <details>
        <summary style={{cursor: 'pointer'}}>
          <Text as="span" size={1} muted>
            Rows still on Baseline are folded: {onBaseline.length}{' '}
            {onBaseline.length === 1 ? 'row' : 'rows'} across {mainProjects}{' '}
            {mainProjects === 1 ? 'project' : 'projects'}.
          </Text>
        </summary>
        <Stack gap={2} paddingTop={3}>
          {onBaseline.map((row) => (
            <StackedLine key={row.row} row={row} showSurfaces />
          ))}
        </Stack>
      </details>
    </Stack>
  )
}

function StackedLine(props: {row: RowDef; showSurfaces?: boolean}) {
  const {row} = props
  const selection = useSelection()
  return (
    <Flex gap={2} align="center" wrap="wrap" data-testid={`stacked-row-${row.row}`}>
      <ProjectChip project={row.project} short />
      <Text size={1} weight="semibold">
        <code>{row.row}</code>
      </Text>
      <Box flex={1} style={{minWidth: 120}}>
        <Text size={1} textOverflow="ellipsis">
          {row.title}
        </Text>
      </Box>
      {props.showSurfaces && row.surfaces.map((s) => <SurfaceTag key={s} surface={s} />)}
      <LetterSwitch
        row={row}
        size="small"
        hideLineage
        value={choiceFor(selection, row)}
        onChange={(c) => setChoice(row, c)}
      />
    </Flex>
  )
}
