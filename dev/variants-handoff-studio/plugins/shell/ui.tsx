// S-T1 · Shared parts for every tool page on the shell (Personalisation agent). They draw what the Figma visual pass
// draws (Variants · Product areas, page "V · Visual pass · tools on Studio Patterns 5"): a page header, bordered cards
// with a header and a footer, and the Studio Patterns D1 tool-page table (header row, ~52px rows, cell padding that
// lines up with the header). Only Sanity UI and its theme, so light and dark both follow the studio theme.
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {DocumentIcon} from '@sanity/icons/Document'
import {Badge, type BadgeTone, Box, Button, Card, Flex, Heading, Stack, Text} from '@sanity/ui'
import {Menu, MenuButton, MenuItem} from '@sanity/ui/menu'
import {type CSSProperties, type ReactNode} from 'react'

const CAUTION_TEXT: CSSProperties = {color: 'var(--card-badge-caution-fg-color)'}
const CRITICAL_TEXT: CSSProperties = {color: 'var(--card-badge-critical-fg-color)'}

/** Text in the caution or critical tone, for a warning line under a row's title. */
export function ToneText(props: {tone: 'caution' | 'critical'; children: ReactNode}) {
  return (
    <Text size={1} style={props.tone === 'caution' ? CAUTION_TEXT : CRITICAL_TEXT}>
      {props.children}
    </Text>
  )
}

/**
 * One tool page: a title, one line under it, actions top right (F-pattern), then the page's sections. `note` is a
 * quiet line at the very end for prototype facts (track, mock data, clock), so they stay findable without crowding
 * the header.
 */
export function ToolPage(props: {
  title: ReactNode
  subtitle?: ReactNode
  badges?: ReactNode
  actions?: ReactNode
  /** Above the title, e.g. a back link. */
  before?: ReactNode
  note?: ReactNode
  children: ReactNode
}) {
  const {title, subtitle, badges, actions, before, note, children} = props
  return (
    <Box paddingX={5} paddingTop={5} paddingBottom={6}>
      <Stack gap={5}>
        <Stack gap={4}>
          {before}
          <Flex gap={3} align="flex-end">
            <Stack flex={1} gap={3}>
              <Flex gap={2} align="center" wrap="wrap">
                <Heading as="h2" size={2}>
                  {title}
                </Heading>
                {badges}
              </Flex>
              {subtitle && (
                <Text muted size={1}>
                  {subtitle}
                </Text>
              )}
            </Stack>
            {actions && (
              <Flex gap={2} align="center">
                {actions}
              </Flex>
            )}
          </Flex>
        </Stack>
        {children}
        {note && (
          <Text muted size={0}>
            {note}
          </Text>
        )}
      </Stack>
    </Box>
  )
}

/** A bordered card. With a title it gets a header row; with a footer, a footer row. */
export function ToolCard(props: {
  title?: ReactNode
  count?: number | string
  countTone?: BadgeTone
  headerActions?: ReactNode
  footer?: ReactNode
  children: ReactNode
  padded?: boolean
}) {
  const {title, count, countTone = 'default', headerActions, footer, children, padded} = props
  return (
    <Card radius={3} border overflow="hidden">
      {title && (
        <Card borderBottom paddingX={4} paddingY={3}>
          <Flex gap={2} align="center">
            <Text size={1} weight="semibold">
              {title}
            </Text>
            {count !== undefined && <Badge tone={countTone}>{count}</Badge>}
            {headerActions && (
              <Flex flex={1} justify="flex-end" gap={2}>
                {headerActions}
              </Flex>
            )}
          </Flex>
        </Card>
      )}
      {padded ? <Box padding={4}>{children}</Box> : children}
      {footer && (
        <Card borderTop paddingX={4} paddingY={3}>
          {typeof footer === 'string' ? (
            <Text muted size={1}>
              {footer}
            </Text>
          ) : (
            footer
          )}
        </Card>
      )}
    </Card>
  )
}

/** A short explanation in a card: a title, an optional badge, a paragraph. */
export function Callout(props: {title: ReactNode; badge?: ReactNode; children: ReactNode}) {
  return (
    <Card radius={3} border paddingX={4} paddingY={4}>
      <Stack gap={3}>
        <Flex gap={2} align="center">
          <Text size={1} weight="semibold">
            {props.title}
          </Text>
          {props.badge}
        </Flex>
        <Text muted size={1}>
          {props.children}
        </Text>
      </Stack>
    </Card>
  )
}

/** A row of equal tiles: a number, a label, one line. */
export function StatTiles(props: {tiles: {value: ReactNode; label: string; detail?: ReactNode}[]}) {
  return (
    <Flex gap={3}>
      {props.tiles.map((tile) => (
        <Card key={tile.label} flex={1} radius={3} border padding={4}>
          <Stack gap={3}>
            <Heading as="p" size={2}>
              {tile.value}
            </Heading>
            <Text size={1} weight="medium">
              {tile.label}
            </Text>
            {tile.detail && (
              <Text muted size={1} textOverflow="ellipsis">
                {tile.detail}
              </Text>
            )}
          </Stack>
        </Card>
      ))}
    </Flex>
  )
}

export interface Column {
  key: string
  title: string
  /** Pixels, or 'fill' to take the rest (the default). */
  width?: number | 'fill'
  align?: 'start' | 'end'
}

const template = (columns: Column[]) =>
  columns
    .map((c) => (c.width === undefined || c.width === 'fill' ? 'minmax(0, 1fr)' : `${c.width}px`))
    .join(' ')

const cellStyle = (column: Column): CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: column.align === 'end' ? 'flex-end' : 'flex-start',
  minWidth: 0,
})

/** A grouping line inside a table, e.g. "Live · 2". */
export interface TableGroup<Row> {
  title: string
  rows: Row[]
}

/**
 * The D1 tool-page table: a header row, then rows of at least 52px, cells padded like the header. Rows can be grouped.
 * `rowProps` puts data attributes, a focus style or anything else on a row's Card.
 */
export function ToolTable<Row>(props: {
  columns: Column[]
  rows?: Row[]
  groups?: TableGroup<Row>[]
  rowKey: (row: Row) => string
  renderCell: (row: Row, column: Column) => ReactNode
  rowProps?: (row: Row) => Record<string, unknown> & {style?: CSSProperties}
  /** A title row above the column headers. */
  title?: ReactNode
  count?: number | string
  footer?: ReactNode
  empty?: ReactNode
}) {
  const {columns, rows, groups, rowKey, renderCell, rowProps, title, count, footer, empty} = props
  const grid = template(columns)
  const all = groups ? groups.flatMap((g) => g.rows) : (rows ?? [])
  const renderRow = (row: Row) => {
    const extra = rowProps?.(row) ?? {}
    const {style, ...rest} = extra
    return (
      <Card
        key={rowKey(row)}
        borderTop
        style={{display: 'grid', gridTemplateColumns: grid, minHeight: 52, ...style}}
        {...rest}
      >
        {columns.map((column) => (
          <Box key={column.key} paddingX={3} paddingY={3} style={cellStyle(column)}>
            {renderCell(row, column)}
          </Box>
        ))}
      </Card>
    )
  }
  return (
    <ToolCard title={title} count={count} footer={footer}>
      <Box style={{display: 'grid', gridTemplateColumns: grid}}>
        {columns.map((column) => (
          <Box key={column.key} paddingX={3} paddingY={3} style={cellStyle(column)}>
            <Text size={1} weight="medium">
              {column.title}
            </Text>
          </Box>
        ))}
      </Box>
      {all.length === 0 && empty && (
        <Card borderTop padding={4}>
          <Text muted size={1}>
            {empty}
          </Text>
        </Card>
      )}
      {groups
        ? groups
            .filter((g) => g.rows.length > 0)
            .map((group) => (
              <Box key={group.title}>
                <Card borderTop tone="transparent" paddingX={3} paddingY={3}>
                  <Text muted size={1} weight="semibold">
                    {group.title}
                  </Text>
                </Card>
                {group.rows.map(renderRow)}
              </Box>
            ))
        : all.map(renderRow)}
    </ToolCard>
  )
}

/** A cell's title with a muted line under it, and badges beside the title. */
export function TwoLine(props: {
  title: ReactNode
  subtitle?: ReactNode
  badges?: ReactNode
  extra?: ReactNode
}) {
  return (
    <Stack gap={2} style={{minWidth: 0}}>
      <Flex gap={2} align="center" wrap="wrap">
        <Text size={1} weight="medium" textOverflow="ellipsis">
          {props.title}
        </Text>
        {props.badges}
      </Flex>
      {props.subtitle && (
        <Text muted size={1} textOverflow="ellipsis">
          {props.subtitle}
        </Text>
      )}
      {props.extra}
    </Stack>
  )
}

/** The D1 document cell: a document icon in a bordered square, the title and one muted line. */
export function DocumentCell(props: {title: ReactNode; subtitle?: ReactNode; icon?: ReactNode}) {
  return (
    <Flex gap={3} align="center" style={{minWidth: 0}}>
      <Card radius={2} border style={{width: 33, height: 33, flexShrink: 0}}>
        <Flex align="center" justify="center" height="fill">
          <Text muted size={2}>
            {props.icon ?? <DocumentIcon />}
          </Text>
        </Flex>
      </Card>
      <TwoLine title={props.title} subtitle={props.subtitle} />
    </Flex>
  )
}

export interface PickerOption {
  value: string
  title: string
}

/**
 * A labelled picker on Sanity UI's MenuButton: a ghost button that opens a Menu, the chosen item ticked. Studio's own
 * menus look like this; a native <select> opens the operating system's menu instead.
 */
export function PickerMenu(props: {
  id: string
  label: string
  value: string
  options: PickerOption[]
  onChange: (value: string) => void
  /** An empty choice at the top, e.g. "Any". */
  emptyLabel?: string
}) {
  const {id, label, value, options, onChange, emptyLabel} = props
  const current = options.find((o) => o.value === value)
  return (
    <Stack gap={3} flex={1}>
      <Text muted size={1} weight="medium">
        {label}
      </Text>
      <MenuButton
        id={id}
        button={
          <Button
            mode="ghost"
            fontSize={1}
            padding={3}
            width="fill"
            justify="space-between"
            iconRight={ChevronDownIcon}
            text={current?.title ?? emptyLabel ?? 'Choose'}
            data-picker={id}
          />
        }
        menu={
          <Menu style={{maxHeight: 320, overflowY: 'auto'}}>
            {emptyLabel !== undefined && (
              <MenuItem
                text={emptyLabel}
                pressed={value === ''}
                iconRight={value === '' ? CheckmarkIcon : undefined}
                onClick={() => onChange('')}
              />
            )}
            {options.map((option) => (
              <MenuItem
                key={option.value}
                text={option.title}
                pressed={option.value === value}
                iconRight={option.value === value ? CheckmarkIcon : undefined}
                onClick={() => onChange(option.value)}
              />
            ))}
          </Menu>
        }
        popover={{
          portal: true,
          placement: 'bottom-start',
          matchReferenceWidth: true,
        }}
      />
    </Stack>
  )
}
