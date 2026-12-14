import {type ReactElement} from 'react'
import {
  Text,
  VStack,
  type Placement,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {VisionTooltip} from './VisionTooltip'

interface AgentActionsTooltipProps {
  /** What the control does; left out for a control whose own text says so */
  title?: string
  placement?: Placement
  children: ReactElement<Record<string, unknown>>
}

/**
 * Tooltip of a control that calls Sanity Agent Actions: what it does, and that it spends the
 * organization's AI credits, which nothing else in the tool would say before the request is made
 */
export function AgentActionsTooltip(props: AgentActionsTooltipProps) {
  const {title, placement = 'bottom', children} = props
  const {t} = useTranslation(visionLocaleNamespace)
  return (
    <VisionTooltip
      content={
        <VStack gap={2}>
          {title && (
            <Text size={1} as="div" trim={true}>
              {title}
            </Text>
          )}
          <Text muted size={1} as="div" trim={true}>
            {t('vision.agent-actions.credits')}
          </Text>
        </VStack>
      }
      placement={placement}
    >
      {children}
    </VisionTooltip>
  )
}
