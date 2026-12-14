import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Box, Flex, Skeleton, Text, TextSkeleton} from '../../../../ui-kit'
import {
  descriptionSkeleton,
  descriptionText,
  mediaSkeleton,
  rootFlex,
  statusBox,
  subtitleSkeleton,
  titleSkeleton,
} from './DetailPreview.css'

export function RootFlex(props: ComponentProps<typeof Flex>) {
  return <Flex alignItems="center" {...props} className={clsx(rootFlex, props.className)} />
}

export function StatusBox(props: ComponentProps<typeof Box>) {
  return <Box {...props} className={clsx(statusBox, props.className)} />
}

export function MediaSkeleton(props: ComponentProps<typeof Skeleton>) {
  return (
    <Skeleton animated radius={2} {...props} className={clsx(mediaSkeleton, props.className)} />
  )
}

export function TitleSkeleton(props: ComponentProps<typeof TextSkeleton>) {
  return (
    <TextSkeleton
      animated
      radius={1}
      size={1}
      {...props}
      className={clsx(titleSkeleton, props.className)}
    />
  )
}

export function SubtitleSkeleton(props: ComponentProps<typeof TextSkeleton>) {
  return (
    <TextSkeleton
      animated
      radius={1}
      size={1}
      {...props}
      className={clsx(subtitleSkeleton, props.className)}
    />
  )
}

export function DescriptionSkeleton(props: ComponentProps<typeof TextSkeleton>) {
  return (
    <TextSkeleton
      animated
      radius={1}
      size={1}
      {...props}
      className={clsx(descriptionSkeleton, props.className)}
    />
  )
}

export function DescriptionText(props: ComponentProps<typeof Text>) {
  return <Text {...props} className={clsx(descriptionText, props.className)} />
}
