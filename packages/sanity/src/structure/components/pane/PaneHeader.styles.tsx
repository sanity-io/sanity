import {Card, Layer, TextSkeleton, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'
import {Flex, type FlexProps, Text, type TextProps} from 'ui5'

import {
  layout,
  root,
  rootBorder,
  rootNoBorder,
  titleCard,
  titleCardBgVar,
  titleCardFgVar,
  titleText,
  titleTextSkeleton,
} from './PaneHeader.styles.css'
import {headerScrollBorder} from './scrollBorder.css'

interface RootProps {
  $border?: boolean
  $borderOnScroll?: boolean
}

export function Root(props: ComponentProps<typeof Layer> & RootProps) {
  const {$border, $borderOnScroll, className, ...rest} = props
  return (
    <Layer
      {...rest}
      className={clsx(
        root,
        $border ? rootBorder : rootNoBorder,
        $borderOnScroll && headerScrollBorder,
        className,
      )}
    />
  )
}

export function Layout(props: FlexProps) {
  const {className, ...rest} = props
  return <Flex {...rest} className={clsx(layout, className)} />
}

export function TitleCard(props: ComponentProps<typeof Card>) {
  const {className, style, ...rest} = props
  const {color} = useThemeV2()
  const {bg, fg} = color.selectable.default.enabled

  return (
    <Card
      {...rest}
      className={clsx(titleCard, className)}
      style={{[titleCardBgVar]: bg, [titleCardFgVar]: fg, ...style} as CSSProperties}
    />
  )
}

export function TitleTextSkeleton(props: ComponentProps<typeof TextSkeleton>) {
  const {className, ...rest} = props
  return <TextSkeleton {...rest} className={clsx(titleTextSkeleton, className)} />
}

export function TitleText(props: TextProps<'div'>) {
  const {className, ...rest} = props
  return <Text {...rest} className={clsx(titleText, className)} />
}
