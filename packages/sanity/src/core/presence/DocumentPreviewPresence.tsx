import {AvatarGroup, AvatarGroupOverflow} from '@astryxdesign/core/AvatarGroup'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Tooltip, type TooltipProps} from '../../ui-components/tooltip/Tooltip'
import {UserAvatar} from '../components/userAvatar/UserAvatar'
import {useTranslation} from '../i18n/hooks/useTranslation'
import {useActiveReleases} from '../releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../releases/util/getReleaseIdFromReleaseDocumentId'
import {type DocumentPresence} from '../store/presence/types'
import {useWorkspace} from '../studio/workspace'
import {getVersionFromId} from '../util/draftUtils'
import {isNonNullable} from '../util/isNonNullable'

/** @internal */
export interface DocumentPreviewPresenceProps {
  presence: Omit<DocumentPresence, 'path'>[]
  /**
   * Whether hovering the avatars opens a tooltip that says who is editing. Document list rows with
   * the versions flyout pass `false`: the flyout is the row's only overlay, and says who is editing
   * in its first line. Defaults to `true`.
   */
  tooltip?: boolean
}

const PRESENCE_MENU_POPOVER_PROPS: TooltipProps = {
  portal: true,
}

/**
 * With Variants on, the tooltip opens to the left of the avatars, over its own row's title, so it
 * never covers the next row in a document list. Above or below only when there is no room on the
 * left. With Variants off it keeps main's placement.
 */
const VARIANTS_PRESENCE_MENU_POPOVER_PROPS: TooltipProps = {
  fallbackPlacements: ['top', 'bottom'],
  placement: 'left',
  portal: true,
}

const styles = stylex.create({
  avatarStackBox: {
    margin: `calc(${primitives['--sanity-space-1']} * -1)`,
  },
})

/** Past this many avatars the stack shows the last avatar and a counter of the others. */
const MAX_AVATARS = 2

/**
 * @hidden
 * @internal */
export function DocumentPreviewPresence(props: DocumentPreviewPresenceProps) {
  const {presence, tooltip = true} = props
  // Previews render in every studio, with or without the releases plugin, so these strings live
  // in the always registered `studio` namespace
  const {t} = useTranslation()
  const isVariantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)

  const {data: releases} = useActiveReleases()

  const uniquePresence = useMemo(
    () =>
      Array.from(new Set(presence.map((a) => a.user.id)))
        .map((id) => {
          return presence.find((a) => a.user.id === id)
        })
        .filter(isNonNullable),
    [presence],
  )

  const tooltipContent = useMemo(() => {
    if (uniquePresence.length === 1) {
      const firstPresence = uniquePresence[0]
      const documentId = firstPresence?.documentId
      const versionId = documentId ? getVersionFromId(documentId) : undefined
      const displayName = firstPresence.user.displayName

      if (!versionId) {
        return t('presence.tooltip.one-without-release', {displayName})
      }

      const release = releases.find((r) => getReleaseIdFromReleaseDocumentId(r._id) === versionId)
      const releaseTitle = release?.metadata?.title
      return t('presence.tooltip.one', {
        displayName,
        releaseTitle: releaseTitle || t('presence.tooltip.untitled-release'),
      })
    }

    if (uniquePresence.length > 1) {
      return t('presence.tooltip.other', {count: uniquePresence.length})
    }

    return undefined
  }, [releases, t, uniquePresence])

  const visiblePresence =
    uniquePresence.length > MAX_AVATARS ? uniquePresence.slice(-1) : uniquePresence
  const hiddenCount = uniquePresence.length - visiblePresence.length

  const avatars = (
    <div {...stylex.props(styles.avatarStackBox)} aria-label={tooltipContent}>
      <AvatarGroup size={20}>
        {visiblePresence.map((item) => (
          // With Variants on, the tooltip and the stack's `aria-label` name everyone, so each avatar
          // leaves out the browser's own name tooltip, which would show as a third layer over the
          // row. With Variants off each avatar keeps it, as on main.
          <UserAvatar hideTitle={isVariantsEnabled} key={item.user.id} size={0} user={item.user} />
        ))}
        {hiddenCount > 0 ? <AvatarGroupOverflow count={hiddenCount} /> : null}
      </AvatarGroup>
    </div>
  )

  if (!tooltip) {
    return avatars
  }

  return (
    <Tooltip
      content={tooltipContent}
      {...(isVariantsEnabled ? VARIANTS_PRESENCE_MENU_POPOVER_PROPS : PRESENCE_MENU_POPOVER_PROPS)}
    >
      {avatars}
    </Tooltip>
  )
}
