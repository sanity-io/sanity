import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Fragment, type ReactNode} from 'react'

import {StudioCard} from '../../astryx'

// At or above this many rows, a `multiColumn` section splits into two side-by-side columns so a
// long list (e.g. six targeting conditions) reads as a compact block instead of a tall stack.
// Below it, a short list stays single-column — two columns of one or two rows just looks sparse.
const MULTI_COLUMN_THRESHOLD = 5

const styles = stylex.create({
  // The panel sizes to its content (so a short two-row panel doesn't leave a wide empty gap) but
  // never grows past a sensible max, at which point long values truncate instead of stretching
  // the pane.
  //
  // margin-top drops the panel by the title's top half-leading (the title is bold, text size 4) so
  // its top border lines up with the title's visible cap-height beside it (a text line-box is
  // taller than its glyphs, so the title cap sits a few px below its layout top). Compensating on
  // the panel — moving it down — rather than lifting the title up avoids clipping the title's caps
  // under an overflow-hidden header. Derived from theme font metrics so it tracks the type scale.
  panel: {
    flex: 'none',
    marginTop: `calc((${primitives['--sanity-font-text-4-line-height']} - ${primitives['--sanity-font-text-4-font-size']}) / 2)`,
    width: 'fit-content',
  },
  maxWidth: (px: number) => ({maxWidth: `${px}px`}),
  // One grid per section so every row shares column tracks and stays aligned:
  //  - glyph  (auto) — only present when the section has glyphs
  //  - label  (max-content) — sizes to the widest label, so labels never truncate and values start
  //                           on one clean left edge
  //  - value  (minmax(0, 1fr)) — takes the rest; min-width:0 lets a long value truncate in its column
  // grid-auto-rows keeps every row on an even minimum height, matching the old rhythm.
  grid: {
    alignItems: 'center',
    columnGap: 12,
    display: 'grid',
    gridAutoRows: 'minmax(25px, auto)',
    rowGap: 6,
  },
  gridWithGlyphs: {
    gridTemplateColumns: 'auto max-content minmax(0, 1fr)',
  },
  gridWithoutGlyphs: {
    gridTemplateColumns: 'max-content minmax(0, 1fr)',
  },
  glyph: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    width: 20,
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
  sectionTitle: {
    color: 'var(--card-muted-fg-color)',
    textTransform: 'uppercase',
  },
})

/**
 * A single row: an optional leading `icon` (a glyph accompanying the label), a `label`, and a
 * `value`. `null`/`false` rows are skipped, so callers can inline conditions.
 */
interface DetailPropertyRow {
  icon?: ReactNode
  label: string
  value: ReactNode
}

/** A group of rows, optionally headed by a section title. */
export interface DetailPropertiesSection {
  title?: string
  rows: (DetailPropertyRow | null | false | undefined)[]
  /**
   * When set, a section with several rows splits into two side-by-side columns (each a self-aligned
   * `[glyph] [label] [value]` grid), collapsing back to one column when the panel is too narrow to
   * hold both. Off by default, so single-column sections (e.g. Releases) are unaffected.
   */
  multiColumn?: boolean
}

// One aligned [glyph] [label] [value] grid for a set of rows. Factored out so a multi-column
// section can render two of them side by side while each keeps its own internal alignment.
function PropertyRowsGrid({
  rows,
  hasGlyphs,
}: {
  rows: DetailPropertyRow[]
  hasGlyphs: boolean
}): React.JSX.Element {
  return (
    <div
      {...stylex.props(styles.grid, hasGlyphs ? styles.gridWithGlyphs : styles.gridWithoutGlyphs)}
    >
      {rows.map((row, rowIndex) => (
        // oxlint-disable-next-line no-array-index-key
        <Fragment key={rowIndex}>
          {hasGlyphs && <div {...stylex.props(styles.glyph)}>{row.icon}</div>}
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.muted}>
            {row.label}
          </Text>
          {/* Pure-text value on one left edge; a long value truncates (title tooltip shows the full
              text) rather than wrapping and breaking the single-line grid. */}
          <div>
            {typeof row.value === 'string' ? (
              <div title={row.value}>
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type="supporting"
                >
                  {row.value}
                </Text>
              </div>
            ) : (
              row.value
            )}
          </div>
        </Fragment>
      ))}
    </div>
  )
}

/**
 * The bordered "properties" surface beside the identity block on an entity detail page. Renders N
 * labeled sections as an aligned `[glyph] [label] [value]` grid: a leading-glyph column, a
 * content-sized label column, and a value column of pure single-line text (semantic colour carries
 * meaning; no chips). The panel sizes to its content up to `maxWidth`; values that overflow truncate
 * with a tooltip rather than wrap. Shared by the Releases and Variant-definition detail pages so both
 * read as one family.
 *
 * @internal
 */
export function DetailPropertiesPanel(props: {
  sections: DetailPropertiesSection[]
  testId?: string
  /** Upper bound on the panel width; it shrinks to fit its content below this. */
  maxWidth?: number
}): React.JSX.Element {
  const {sections, testId, maxWidth = 300} = props

  return (
    <StudioCard
      border
      data-testid={testId}
      padding={3}
      radius={3}
      tone="transparent"
      xstyle={[styles.panel, styles.maxWidth(maxWidth)]}
    >
      <VStack gap={5}>
        {sections.map((section, sectionIndex) => {
          const rows = section.rows.filter((row): row is DetailPropertyRow => Boolean(row))
          if (rows.length === 0) return null
          // Only reserve the glyph column when a row in this section actually carries a glyph.
          const hasGlyphs = rows.some((row) => Boolean(row.icon))
          // A multi-column section splits its rows into two balanced columns that wrap back to one
          // when the panel is squeezed (flex-wrap, so no container-query fragility). The first
          // (left) column takes the ceiling half, so an odd count leans left.
          const splitIntoColumns = section.multiColumn && rows.length >= MULTI_COLUMN_THRESHOLD
          const leftCount = Math.ceil(rows.length / 2)

          return (
            // Sections are positional and static, so the index is a stable key.
            // oxlint-disable-next-line no-array-index-key
            <VStack key={sectionIndex} gap={2}>
              {section.title && (
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  size="xsm"
                  type="supporting"
                  weight="semibold"
                  xstyle={styles.sectionTitle}
                >
                  {section.title}
                </Text>
              )}
              {splitIntoColumns ? (
                <HStack gap={5} wrap="wrap">
                  <PropertyRowsGrid hasGlyphs={hasGlyphs} rows={rows.slice(0, leftCount)} />
                  <PropertyRowsGrid hasGlyphs={hasGlyphs} rows={rows.slice(leftCount)} />
                </HStack>
              ) : (
                <PropertyRowsGrid hasGlyphs={hasGlyphs} rows={rows} />
              )}
            </VStack>
          )
        })}
      </VStack>
    </StudioCard>
  )
}
