import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type ReactNode, type RefAttributes} from 'react'

import {mergeStyleXProps} from '../../../form/components/mergeStyleXProps'
import {FromToArrow} from './FromToArrow'

/** @internal */
export type FromToProps = {
  align?: 'top' | 'center' | 'bottom'
  layout?: 'grid' | 'inline'
  from?: ReactNode
  to?: ReactNode
} & Omit<HTMLProps<HTMLDivElement>, 'children' | 'as' | 'height' | 'wrap'>

const styles = stylex.create({
  inline: {
    display: 'inline-flex',
    maxWidth: '100%',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: `minmax(0, 1fr) ${primitives['--sanity-space-5']} minmax(0, 1fr)`,
  },
  column: {
    display: 'flex',
  },
  inlineColumn: {
    flexShrink: 0,
  },
  gridColumn: {
    alignItems: 'stretch',
  },
  top: {
    alignItems: 'flex-start',
  },
  center: {
    alignItems: 'center',
  },
  bottom: {
    alignItems: 'flex-end',
  },
  arrow: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    padding: primitives['--sanity-space-2'],
  },
})

/** @internal */
export function FromTo(props: FromToProps & RefAttributes<HTMLDivElement>) {
  const {ref, align = 'top', layout = 'inline', from, to, className, style, ...restProps} = props

  // A column of the grid always stretches, as the columns of the inline layout align their content
  const columnStyles = stylex.props(
    styles.column,
    layout === 'inline' ? styles.inlineColumn : styles.gridColumn,
    layout === 'inline' && styles[align],
  )
  const rootStyles = mergeStyleXProps(
    stylex.props(layout === 'inline' ? styles.inline : styles.grid, stylex.defaultMarker()),
    {className, style},
  )

  return (
    <div {...restProps} {...rootStyles} data-from-to-layout ref={ref}>
      {from && (
        <>
          <div {...columnStyles}>{from}</div>
          <div {...stylex.props(styles.arrow)}>
            <FromToArrow />
          </div>
        </>
      )}
      <div {...columnStyles}>{to}</div>
    </div>
  )
}
