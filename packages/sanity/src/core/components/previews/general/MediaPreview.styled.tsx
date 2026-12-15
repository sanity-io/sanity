import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Box, Flex, Skeleton, VStack} from '../../../../ui-kit'
import {
  mediaFlex,
  mediaSkeleton,
  progressFlex,
  rootBox,
  tooltipContentStack,
} from './MediaPreview.css'

export function RootBox(props: ComponentProps<typeof Box>) {
  return <Box {...props} className={clsx(rootBox, props.className)} />
}

export function MediaFlex(props: ComponentProps<typeof Flex>) {
  return (
    <Flex
      alignItems="center"
      justifyContent="center"
      {...props}
      className={clsx(mediaFlex, props.className)}
    />
  )
}

export function MediaSkeleton(props: ComponentProps<typeof Skeleton>) {
  return (
    <Skeleton animated radius={2} {...props} className={clsx(mediaSkeleton, props.className)} />
  )
}

export function ProgressFlex(props: ComponentProps<typeof Flex>) {
  return (
    <Flex
      alignItems="center"
      justifyContent="center"
      {...props}
      className={clsx(progressFlex, props.className)}
    />
  )
}

export function TooltipContentStack(props: ComponentProps<typeof VStack>) {
  return <VStack gap={2} {...props} className={clsx(tooltipContentStack, props.className)} />
}
