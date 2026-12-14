import {type ComponentProps} from 'react'

import {VisionButton} from '../VisionButton'
import {AnimatedSparklesIcon} from './AnimatedSparklesIcon'

export interface GenerateQueryButtonProps extends Omit<
  ComponentProps<typeof VisionButton>,
  'icon' | 'mode' | 'text' | 'tone'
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
    <VisionButton
      data-testid="vision-generate-query"
      {...rest}
      icon={AnimatedSparklesIcon}
      mode="bleed"
      text={text}
      tone="primary"
    />
  )
}
