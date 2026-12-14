import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type ReactNode, type RefAttributes} from 'react'

import {Flex, type FlexProps, Grid, type GridProps} from '../../../../kit'
import {fromToMarker} from './FromTo.stylex'
import {FromToArrow} from './FromToArrow'

/** @internal */
export type FromToProps = {
  align?: 'top' | 'center' | 'bottom'
  layout?: 'grid' | 'inline'
  from?: ReactNode
  to?: ReactNode
} & Omit<HTMLProps<HTMLDivElement>, 'children' | 'as' | 'height' | 'wrap'>

const styles = stylex.create({
  inlineLayout: {
    maxWidth: '100%',
    display: 'inline-flex',
  },
  gridLayout: {
    gridTemplateColumns: `minmax(0, 1fr) ${primitives['--sanity-space-5']} minmax(0, 1fr)`,
  },
  inlineColumn: {flexShrink: 0},
  blockColumn: {alignItems: 'stretch'},
})

const FROM_TO_MARKER = stylex.props(fromToMarker).className

const FLEX_ALIGN: Record<string, 'flex-start' | 'center' | 'flex-end'> = {
  top: 'flex-start',
  center: 'center',
  bottom: 'flex-end',
  default: 'flex-start',
}

/** @internal */
export function FromTo(props: FromToProps & RefAttributes<HTMLDivElement>) {
  const {ref, align = 'top', layout = 'inline', from, to, className, ...restProps} = props

  const columnStyles = layout === 'inline' ? styles.inlineColumn : styles.blockColumn

  const children = (
    <>
      {from && (
        <>
          <Flex alignItems={FLEX_ALIGN[align]} xstyle={columnStyles}>
            {from}
          </Flex>
          <Flex alignItems="center" justifyContent="center" padding={2}>
            <FromToArrow />
          </Flex>
        </>
      )}
      <Flex alignItems={FLEX_ALIGN[align]} xstyle={columnStyles}>
        {to}
      </Flex>
    </>
  )

  const layoutClassName = [FROM_TO_MARKER, className].filter(Boolean).join(' ')

  if (layout === 'inline') {
    return (
      <Flex
        {...(restProps as FlexProps)}
        className={layoutClassName}
        ref={ref}
        xstyle={styles.inlineLayout}
        data-from-to-layout
      >
        {children}
      </Flex>
    )
  }

  // Cast: HTMLProps is not assignable to GridProps because Grid marks legacy
  // `columns`/`rows` as `never`.
  return (
    <Grid
      {...(restProps as GridProps)}
      className={layoutClassName}
      ref={ref}
      xstyle={styles.gridLayout}
      data-from-to-layout
    >
      {children}
    </Grid>
  )
}
