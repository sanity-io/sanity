import {type ReleaseDocument, type SanityDocument} from '@sanity/client'
import {type ObjectSchemaType} from '@sanity/types'
import {type SystemBundle, type TargetPerspective} from 'sanity'

import {type CompanionDoc} from '../../../../../core/canvas/types'
import {type PerspectiveNotWriteableReason} from '../../../../../core/perspective/isPerspectiveWriteable'
import {type VariantBannerCase} from './getVariantBannerCase'

/**
 * Everything the document pane needs to decide which banner it shows, as plain data. Built by
 * `useDocumentBannerState`, read by the conditions in `documentBannerRegistry` and by
 * `resolveDocumentBanner`, which never renders or subscribes to anything itself.
 *
 * An optional field holds what one banner renders, and is set only when that banner's own
 * condition holds; the banner's other conditions (form view, permissions) live in the registry.
 */
export interface DocumentBannerState {
  /** The pane shows the form, not a custom component view. */
  isFormView: boolean
  isPermissionsLoading: boolean
  /** The current user may edit (or create) the document. */
  permissionGranted: boolean
  requiredPermission: 'update' | 'create'
  documentId: string
  displayed: Partial<SanityDocument> | null
  schemaType: ObjectSchemaType
  selectedPerspective: TargetPerspective

  /** Viewing a version from an archived (or published) release, or an archived scheduled draft. */
  archivedReleaseId?: string
  /** The document is deleted and not being deleted right now. */
  isDeleted: boolean
  /** A new document can't be created in the selected perspective. */
  newDocumentDestination?: {reason: PerspectiveNotWriteableReason}
  /** The document's scheduled draft is paused. */
  isPausedScheduledDraft: boolean
  /** The displayed version belongs to the selected scheduled release. */
  scheduledRelease?: ReleaseDocument
  variantBannerCase: VariantBannerCase
  /** The document has no version in the selected release. */
  notInRelease?: {
    documentId: string
    currentRelease: Exclude<TargetPerspective, SystemBundle>
    isScheduledRelease: boolean
  }
  /**
   * A draft is left over while the draft model is off, or for a live-edit type. Not set while a
   * release is selected.
   */
  obsoleteDraft?: {reason: 'LIVE_EDIT_ACTIVE' | 'DRAFT_MODEL_INACTIVE'; draftId: string}

  /** Editing the draft overrides the document's scheduled draft. */
  isScheduledDraftOverridden: boolean
  /** The revision in the URL was not found. */
  revisionNotFound: boolean
  /** The parent pane's reference no longer points at this document. */
  referenceChanged?: {refValue: string | undefined}
  /** The schema type is deprecated, with the reason it gives. */
  deprecatedTypeReason?: string
  /** The document is linked to a Canvas document. */
  canvasLink?: {documentId: string; companionDoc: CompanionDoc; isLockedByCanvas: boolean}
  /** The selected release is archived. */
  archivedSelectedRelease?: ReleaseDocument
  /** The selected release unpublishes the document. */
  unpublishingRelease?: ReleaseDocument
  /** A published, non-live-edit document can be edited in the drafts perspective. */
  canSeeDraft: boolean
  /** The document only exists in releases, viewed from the drafts or published perspective. */
  openReleaseToEdit?: {
    releaseId: string
    releases: ReleaseDocument[]
    currentRelease: ReleaseDocument | undefined
  }
}
