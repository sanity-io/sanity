import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type CSSProperties} from 'react'

import {SPACE_VARS} from '../../../astryx/card/responsive'
import {mergeStyleXProps} from '../mergeStyleXProps'
import {getGridTemplateColumns} from './getGridTemplateColumns'

const styles = stylex.create({
  root: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'var(--form-columns-0)',
      [media.media0]: 'var(--form-columns-1)',
      [media.media1]: 'var(--form-columns-2)',
      [media.media2]: 'var(--form-columns-3)',
      [media.media3]: 'var(--form-columns-4)',
      [media.media4]: 'var(--form-columns-5)',
      [media.media5]: 'var(--form-columns-6)',
    },
  },
  alignStart: {alignItems: 'flex-start'},
  alignEnd: {alignItems: 'flex-end'},
  gap: (gap: string) => ({gap}),
  columnGap: (columnGap: string) => ({columnGap}),
  rowGap: (rowGap: string) => ({rowGap}),
  marginTop: (marginTop: string) => ({marginTop}),
  zeroMarginTop: {marginTop: primitives['--sanity-space-0']},
})

/** The breakpoints a responsive value spans: the base plus one per theme breakpoint. */
const BREAKPOINT_COUNT = 7

/**
 * A grid that lays out its children in the `options.columns` of a schema type.
 *
 * Gaps and margins are theme space indexes (0 to 9).
 *
 * @internal
 */
export function ColumnsGrid(
  props: Omit<ComponentProps<'div'>, 'color'> & {
    columns?: number | number[]
    align?: 'start' | 'end'
    gap?: number
    columnGap?: number
    rowGap?: number
    marginTop?: number
  },
) {
  const {
    columns,
    align = 'start',
    gap,
    columnGap,
    rowGap,
    marginTop,
    className,
    style,
    ...rest
  } = props

  const templates = [columns === undefined ? 'none' : getGridTemplateColumns(columns)].flat()
  const vars: Record<string, string> = {}
  for (let index = 0; index < BREAKPOINT_COUNT; index++) {
    vars[`--form-columns-${index}`] = templates[Math.min(index, templates.length - 1)]
  }

  const sx = stylex.props(
    styles.root,
    align === 'start' ? styles.alignStart : styles.alignEnd,
    gap !== undefined && styles.gap(SPACE_VARS[gap]),
    columnGap !== undefined && styles.columnGap(SPACE_VARS[columnGap]),
    rowGap !== undefined && styles.rowGap(SPACE_VARS[rowGap]),
    marginTop !== undefined && styles.marginTop(SPACE_VARS[marginTop]),
  )

  return (
    <div
      {...rest}
      {...mergeStyleXProps(
        {className: sx.className, style: {...sx.style, ...(vars as CSSProperties)}},
        {className, style},
      )}
    />
  )
}
