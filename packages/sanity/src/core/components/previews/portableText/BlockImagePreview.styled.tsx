import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'

import {Box, Card, Flex} from '../../../../ui-kit'
import {headerFlex, mediaCard, ratioVar, rootBox} from './BlockImagePreview.css'

export function HeaderFlex(props: ComponentProps<typeof Flex>) {
  return <Flex alignItems="center" {...props} className={clsx(headerFlex, props.className)} />
}

export function MediaCard(props: ComponentProps<typeof Card> & {$ratio: number}) {
  const {$ratio, className, style, ...rest} = props

  return (
    <Card
      {...rest}
      className={clsx(mediaCard, className)}
      style={{...style, [ratioVar]: $ratio} as CSSProperties}
    />
  )
}

export function RootBox(props: ComponentProps<typeof Box>) {
  return <Box overflow="hidden" {...props} className={clsx(rootBox, props.className)} />
}
