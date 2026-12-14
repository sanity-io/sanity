import {type ReleaseDocument} from '@sanity/client'
import {memo, type RefObject} from 'react'

import {type UseScheduledDraftMenuActionsReturn} from '../../../../singleDocRelease/hooks/useScheduledDraftMenuActions'
import {type ReleaseDetailLinkLocation} from '../../../__telemetry__/releases.telemetry'
import {type CopyToDraftsOptions} from '../../../hooks/useCopyToDrafts'
import {type VersionContextMenuState} from '../../../hooks/useVersionContextMenu'
import {VersionContextMenu} from './VersionContextMenu'

/**
 * @internal
 */
export interface VersionContextMenuPopoverProps {
  /** The menu state returned by `useVersionContextMenu`. */
  contextMenu: VersionContextMenuState
  /** The popover ref returned by `useVersionContextMenu`. */
  popoverRef: RefObject<HTMLDivElement | null>
  /** The element the context menu was opened on. The menu opens at the pointer, not at it. */
  referenceElement?: HTMLElement | null
  /** Closes the menu: Escape, a press outside it and choosing an item ask for it. */
  onClose?: () => void
  documentGroupId: string
  documentType: string
  /** Where the menu is opened, reported when "View release" is followed */
  releaseLinkLocation: Extract<ReleaseDetailLinkLocation, 'document_inspector' | 'document_header'>
  /** The perspective the menu acts on: 'published', 'draft', or a release ID. */
  bundleId: string
  releases: ReleaseDocument[]
  releasesLoading: boolean
  versionId: string
  onDiscard: () => void
  onCreateRelease: () => void
  onCopyToDrafts: (options: CopyToDraftsOptions) => Promise<void>
  onCreateVersion: (targetRelease: string) => void
  disabled?: boolean
  locked?: boolean
  isGoingToUnpublish?: boolean
  release?: ReleaseDocument
  isScheduledDraft?: boolean
  scheduledDraftMenuActions?: UseScheduledDraftMenuActionsReturn
  /**
   * Whether the UI permits discarding versions.
   * Defaults to `true`.
   */
  isDiscardable?: boolean
  /**
   * Whether the popover should be rendered in a portal. If the trigger is
   * already contained in a portal there is no need to also make the context
   * menu a portal (and it also breaks click-outside detection).
   */
  portal?: boolean
}

/**
 * Renders the version context menu at the point where the context menu was
 * opened. Use together with `useVersionContextMenu` and
 * `VersionContextMenuDialogs`.
 *
 * @internal
 */
export const VersionContextMenuPopover = memo(function VersionContextMenuPopover(
  props: VersionContextMenuPopoverProps,
) {
  const {
    contextMenu,
    popoverRef,
    onClose,
    documentGroupId,
    versionId,
    documentType,
    bundleId,
    releases,
    releasesLoading,
    onDiscard,
    onCreateRelease,
    onCopyToDrafts,
    onCreateVersion,
    disabled = false,
    locked = false,
    isGoingToUnpublish = false,
    release,
    isScheduledDraft = false,
    scheduledDraftMenuActions,
    isDiscardable = true,
    portal = true,
    releaseLinkLocation,
  } = props

  // The menu and its permission checks only exist while it is open
  if (!contextMenu.open) return null

  return (
    <VersionContextMenu
      menuProps={{
        anchor: contextMenu.point,
        onOpenChange: (open) => {
          if (!open) onClose?.()
        },
        open: true,
        popover: {placement: 'bottom-start', portal},
        ref: popoverRef,
      }}
      documentGroupId={documentGroupId}
      releaseLinkLocation={releaseLinkLocation}
      releases={releases}
      releasesLoading={releasesLoading}
      fromRelease={bundleId}
      versionId={versionId}
      onDiscard={onDiscard}
      onCreateRelease={onCreateRelease}
      onCopyToDrafts={onCopyToDrafts}
      disabled={disabled}
      onCreateVersion={onCreateVersion}
      locked={locked}
      type={documentType}
      isGoingToUnpublish={isGoingToUnpublish}
      release={release}
      isScheduledDraft={isScheduledDraft}
      scheduledDraftMenuActions={scheduledDraftMenuActions}
      isDiscardable={isDiscardable}
    />
  )
})
