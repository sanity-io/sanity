import {Box, Flex} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {inlineBox, inlineFlexBox, popoverContainer, previewContainer} from './styledComponents.css'

export function InlineBox(props: ComponentProps<'div'> & {inlineFlex?: boolean}) {
  const {className, inlineFlex, ...rest} = props

  return (
    <div
      {...rest}
      className={clsx(inlineBox, inlineFlex && inlineFlexBox, className)}
      data-inline-box=""
    />
  )
}

export function PreviewContainer(props: ComponentProps<typeof Flex>) {
  const {className, ...rest} = props

  return (
    <Flex
      alignItems="center"
      display="inline-flex"
      {...rest}
      className={clsx(previewContainer, className)}
    />
  )
}

export function PopoverContainer(props: ComponentProps<typeof Box>) {
  const {className, ...rest} = props

  return (
    <Box
      maxHeight="40vh"
      overflowY="auto"
      {...rest}
      className={clsx(popoverContainer, className)}
    />
  )
}
