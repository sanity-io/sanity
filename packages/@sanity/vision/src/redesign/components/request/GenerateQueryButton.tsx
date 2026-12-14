import {Button} from '@astryxdesign/core/Button'
import {Icon} from '@astryxdesign/core/Icon'
import {type ComponentProps} from 'react'

import {AnimatedSparklesIcon} from './AnimatedSparklesIcon'

export interface GenerateQueryButtonProps extends Omit<
  ComponentProps<typeof Button>,
  'icon' | 'label' | 'size' | 'variant'
> {
  /** Visible label next to the sparkles icon */
  text: string
}

/**
 * Opens the generate-query bar. Labelled (not icon-only), with twinkling sparkles
 * so the Agent Actions entry point stays discoverable under the query.
 * The remaining props reach the `Button`, so a wrapping `Tooltip` can attach its
 * ref and handlers.
 */
export function GenerateQueryButton(props: GenerateQueryButtonProps) {
  const {text, ...rest} = props

  return (
    <Button
      label={text}
      variant="ghost"
      icon={<Icon icon={AnimatedSparklesIcon} />}
      size="sm"
      data-testid="vision-generate-query"
      {...rest}
    />
  )
}
