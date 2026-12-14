import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {memo, useCallback, useDeferredValue} from 'react'
import {type DocumentBadgeDescription} from 'sanity'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {RenderBadgeCollectionState} from '../../../components/RenderBadgeCollectionState'
import {useDocumentPane} from '../useDocumentPane'

interface DocumentBadgesInnerProps {
  states: DocumentBadgeDescription[]
}

type BadgeVariant = 'info' | 'success' | 'warning' | 'error'

const BADGE_VARIANTS: Record<string, BadgeVariant | undefined> = {
  primary: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'error',
}

const styles = stylex.create({
  badge: {
    display: 'inline-flex',
    whiteSpace: 'nowrap',
  },
})

const DocumentBadgesInner = memo(function DocumentBadgesInner({states}: DocumentBadgesInnerProps) {
  if (states.length === 0) {
    return null
  }
  return (
    <HStack align="center" gap={1} wrap="wrap">
      {states.map((badge, index) => (
        <Tooltip
          key={`${badge.label}-${index}`}
          content={badge.title}
          disabled={!badge.title}
          placement="top"
          portal
        >
          <span {...stylex.props(styles.badge)}>
            <Badge
              label={badge.label}
              variant={badge.color ? BADGE_VARIANTS[badge.color] : undefined}
            />
          </span>
        </Tooltip>
      ))}
    </HStack>
  )
})

const DocumentBadgesDeferred = memo(function DocumentBadgesDeferred(
  props: DocumentBadgesInnerProps,
) {
  /**
   * The purpose of this component is to allow deferring the rendering of document action hook states if the main thread becomes very busy.
   * The `useDeferredValue` doesn't have an effect unless it's used to delay rendering a component that has `React.memo` to prevent unnecessary re-renders.
   */
  const states = useDeferredValue(props.states)
  return <DocumentBadgesInner states={states} />
})

export function DocumentBadges() {
  const {badges, editState} = useDocumentPane()

  const renderDocumentBadges = useCallback<
    (props: {states: DocumentBadgeDescription[]}) => React.ReactNode
  >(({states}) => <DocumentBadgesDeferred states={states} />, [])

  if (!editState || !badges) return null

  return (
    <RenderBadgeCollectionState badges={badges} badgeProps={editState}>
      {renderDocumentBadges}
    </RenderBadgeCollectionState>
  )
}
