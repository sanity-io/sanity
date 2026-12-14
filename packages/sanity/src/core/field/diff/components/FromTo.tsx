import {Flex, type FlexProps, Grid, type GridProps} from '@sanity/ui'
import {type HTMLProps, type ReactNode, type RefAttributes} from 'react'

import {FromToArrow} from './FromToArrow'

/** @internal */
export type FromToProps = {
  align?: 'top' | 'center' | 'bottom'
  layout?: 'grid' | 'inline'
  from?: ReactNode
  to?: ReactNode
} & Omit<HTMLProps<HTMLDivElement>, 'children' | 'as' | 'height' | 'wrap'>

const FLEX_ALIGN: Record<string, 'flex-start' | 'center' | 'flex-end'> = {
  top: 'flex-start',
  center: 'center',
  bottom: 'flex-end',
  default: 'flex-start',
}

/** @internal */
export function FromTo(props: FromToProps & RefAttributes<HTMLDivElement>) {
  const {ref, align = 'top', layout = 'inline', from, to, ...restProps} = props

  const columnProps =
    layout === 'inline'
      ? ({alignItems: FLEX_ALIGN[align], flexShrink: 0} as const)
      : ({alignItems: 'stretch'} as const)

  const children = (
    <>
      {from && (
        <>
          <Flex {...columnProps}>{from}</Flex>
          <Flex alignItems="center" justifyContent="center" padding={2}>
            <FromToArrow />
          </Flex>
        </>
      )}
      <Flex {...columnProps}>{to}</Flex>
    </>
  )

  if (layout === 'inline') {
    return (
      <Flex
        {...(restProps as FlexProps)}
        ref={ref}
        display="inline-flex"
        maxWidth="100%"
        data-from-to-layout
      >
        {children}
      </Flex>
    )
  }

  // Cast: HTMLProps is not assignable to GridProps
  return (
    <Grid
      {...(restProps as GridProps)}
      ref={ref}
      gridTemplateColumns="minmax(0, 1fr) var(--sui-space-5) minmax(0, 1fr)"
      data-from-to-layout
    >
      {children}
    </Grid>
  )
}
