import {clsx} from 'clsx'

import {Box, type BoxProps} from '../../../../../../ui-kit'
import {inlineBox, popoverContainer, previewContainer} from './styledComponents.css'

export function InlineBox({className, ...props}: BoxProps) {
  return <Box data-inline-box="" {...props} className={clsx(inlineBox, className)} />
}

export function PreviewContainer({className, ...props}: BoxProps) {
  return <Box data-preview-container="" {...props} className={clsx(previewContainer, className)} />
}

export function PopoverContainer({className, ...props}: BoxProps) {
  return <Box {...props} className={clsx(popoverContainer, className)} />
}
