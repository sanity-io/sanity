import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {customTextInputBox} from './CustomTextInputBox.css'

type CustomTextInputBoxProps = ComponentProps<typeof Box> & {
  $background?: boolean
  $smallClearButton?: boolean
}

export function CustomTextInputBox({
  $background,
  $smallClearButton,
  className,
  ...rest
}: CustomTextInputBoxProps) {
  return (
    <Box
      {...rest}
      className={clsx(customTextInputBox, className)}
      data-background={$background ? '' : undefined}
      data-small-clear-button={$smallClearButton ? '' : undefined}
    />
  )
}
