import * as stylex from '@stylexjs/stylex'

import {
  Box,
  type BoxProps,
  Flex,
  type FlexProps,
  Skeleton,
  type SkeletonProps,
  Text,
  type TextProps,
  TextSkeleton,
  type TextSkeletonProps,
} from '../../../../kit'

// The heights and widths are `PREVIEW_SIZES.detail.media` and the percentages of a 200px line:
// StyleX only takes literals here
const styles = stylex.create({
  root: {height: 73},
  status: {whiteSpace: 'nowrap'},
  media: {width: 73, height: 73},
  title: {maxWidth: 160, width: '80%'},
  subtitle: {maxWidth: 120, width: '60%'},
  description: {maxWidth: 180, width: '90%'},
  descriptionText: {
    color: 'var(--card-muted-fg-color)',
    // Two lines of text size 1, which is 19px high
    maxHeight: 38,
  },
})

export function RootFlex(props: FlexProps) {
  return <Flex alignItems="center" {...props} xstyle={styles.root} />
}

export function StatusBox(props: BoxProps) {
  return <Box {...props} xstyle={styles.status} />
}

export function MediaSkeleton(props: Omit<SkeletonProps, 'animated' | 'radius'>) {
  return <Skeleton animated radius={2} {...props} xstyle={styles.media} />
}

export function TitleSkeleton(props: Omit<TextSkeletonProps, 'animated' | 'radius' | 'size'>) {
  return <TextSkeleton animated radius={1} size={1} {...props} xstyle={styles.title} />
}

export function SubtitleSkeleton(props: Omit<TextSkeletonProps, 'animated' | 'radius' | 'size'>) {
  return <TextSkeleton animated radius={1} size={1} {...props} xstyle={styles.subtitle} />
}

export function DescriptionSkeleton(
  props: Omit<TextSkeletonProps, 'animated' | 'radius' | 'size'>,
) {
  return <TextSkeleton animated radius={1} size={1} {...props} xstyle={styles.description} />
}

export function DescriptionText(props: TextProps) {
  return <Text {...props} xstyle={styles.descriptionText} />
}
