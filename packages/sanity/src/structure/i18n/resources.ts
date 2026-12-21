/* eslint sort-keys: "error" */
import {defineLocalesResources} from '../../core/i18n/helpers'

/**
 * Defined locale strings for the structure tool, in US English.
 *
 * @internal
 */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
const structureLocaleStrings = defineLocalesResources('structure', {
  /**
   * Label for the "Copy document ID" menu item
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.copy-document-id.label': 'Copy document ID',
  /**
   * Tooltip for the copy actions dropdown button in the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.copy-document-url.label': 'Copy',
  /**
   * Label for the "Copy document URL" menu item
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.copy-link-to-document.label': 'Copy document URL',
  /**
   * Tooltip when action button is disabled because the operation is not ready
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.delete.disabled.not-ready': 'Operation not ready',
  /**
   * Tooltip when action button is disabled because the document does not exist
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.delete.disabled.nothing-to-delete':
    "This document doesn't yet exist or is already deleted",
  /**
   * Tooltip when action button is disabled because the selected release or variant does not contain this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.delete.disabled.target-not-found':
    'The selected release or variant does not contain this document',
  /**
   * Tooltip when action button is disabled because the document exists in scheduled releases
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.delete.disabled.scheduled-release':
    'This document cannot be deleted as it exists within scheduled releases',
  /**
   * Label for the "Delete" document action button
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.delete.label': 'Delete',
  /**
   * Label for the "Delete" document action while the document is being deleted
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.delete.running.label': 'Deleting…',
  /**
   * Tooltip when action is disabled because the document is linked to Canvas
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.disabled-by-canvas.tooltip':
    'Some document actions are disabled for documents linked to Canvas',
  /**
   * Message prompting the user to confirm discarding changes
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.confirm-dialog.confirm-discard-changes':
    'Are you sure you want to discard all changes since last published?',
  /**
   * Message prompting the user to confirm discarding changes
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.confirm-dialog.confirm-discard-changes-draft':
    'Are you sure you want to discard all changes and delete this draft document?',
  /**
   * Header for the confirm discard dialog
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.confirm-dialog.header.text': 'Discard changes?',
  /**
   * Tooltip when action is disabled because the document has no unpublished changes
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.disabled.no-change': 'This document has no unpublished changes',
  /**
   * Tooltip when action is disabled because the document is not published
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.disabled.not-published': 'This document is not published',
  /**
   * Tooltip when action button is disabled because the operation is not ready
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.disabled.not-ready': 'Operation not ready',
  /**
   * Tooltip when action is disabled because the selected release or variant does not contain this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.disabled.target-not-found':
    'The selected release or variant does not contain this document',
  /**
   * Label for the "Discard changes" document action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.discard-changes.label': 'Discard changes',

  /**
   * Tooltip when action is disabled because the operation is not ready
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.duplicate.disabled.not-ready': 'Operation not ready',
  /**
   * Tooltip when action is disabled because the document doesn't exist
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.duplicate.disabled.nothing-to-duplicate':
    "This document doesn't yet exist so there's nothing to duplicate",
  /**
   * Tooltip when action is disabled because the selected release or variant does not contain this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.duplicate.disabled.target-not-found':
    'The selected release or variant does not contain this document',
  /**
   * Label for the "Duplicate" document action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.duplicate.label': 'Duplicate',
  /**
   * Label for the "Duplicate" document action while the document is being duplicated
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.duplicate.running.label': 'Duplicating…',
  /**
   * Tooltip when publish button is disabled because the document is already published, and published time is unavailable.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.already-published.no-time-ago.tooltip': 'Already published',
  /**
   * Tooltip when publish button is disabled because the document is already published.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.already-published.tooltip': 'Published {{timeSincePublished}}',

  /**
   * Tooltip when action is disabled because the studio is not ready.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.disabled.not-ready': 'Operation not ready',
  /**
   * Tooltip when action is disabled because the version is published as part of its release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.disabled.not-publishable': 'This version is published as part of its release',
  /**
   * Tooltip when action is disabled because the selected release or variant does not contain this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.disabled.target-not-found':
    'The selected release or variant does not contain this document',
  /**
   * Label for action when there are pending changes.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.draft.label': 'Publish',
  /**
   * Label for the "Publish" document action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.label': 'Publish',
  /** Label for the "Publish" document action when the document has live edit enabled.*/
  'action.publish.live-edit.label': 'Publish',
  /**
   * Fallback tooltip for the "Publish" document action when publish is invoked for a document with live edit enabled.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.live-edit.publish-disabled':
    'Cannot publish since Live Edit is enabled for this document type',
  /** Tooltip for the "Publish" document action when the document has live edit enabled.*/
  'action.publish.live-edit.tooltip':
    'Live Edit is enabled for this content type and publishing happens automatically as you make changes',
  /**
   * Tooltip when publish button is disabled because there are no changes.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.no-changes.tooltip': 'No unpublished changes',
  /**
   * Label for the "Publish" document action when there are no changes.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.published.label': 'Published',
  /**
   * Label for the "Publish" document action while publish is being executed.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.running.label': 'Publishing…',
  /**
   * Label for the "Publish" document action while publish is being executed.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.validation-in-progress.label': 'Validating document…',
  /**
   * Toast description when trying to publish with validation errors
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.validation-issues-toast.description':
    'Please fix the validation errors before publishing',
  /**
   * Toast title when trying to publish with validation errors
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.validation-issues-toast.title': 'Validation errors',
  /**
   * Tooltip when the "Publish" document action is disabled due to validation issues
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.validation-issues.tooltip':
    'There are validation errors that need to be fixed before this document can be published',
  /**
   * Tooltip when publish button is waiting for validation and async tasks to complete.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.publish.waiting': 'Waiting for tasks to finish before publishing',

  /**
   * Message prompting the user to confirm that they want to restore to an earlier revision
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.restore.confirm.message': 'Are you sure you want to restore this document?',
  /**
   * Fallback tooltip for when user is looking at the initial revision
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.restore.disabled.cannot-restore-initial': "You can't restore to the initial revision",

  /**
   * Label for the "Restore" document action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.restore.label': 'Revert to revision',
  /**
   * Default tooltip for the action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.restore.tooltip': 'Restore to this revision',

  /**
   * Tooltip when action is disabled because the version is already marked for unpublishing
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.unpublish.disabled.already-unpublished': 'This document is already set to be unpublished',
  /**
   * Tooltip when action is disabled because the document is not already published
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.unpublish.disabled.not-published': 'This document is not published',
  /**
   * Tooltip when action is disabled because the operation is not ready
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.unpublish.disabled.not-ready': 'Operation not ready',
  /**
   * Tooltip when action is disabled because the selected release or variant does not contain this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.unpublish.disabled.target-not-found':
    'The selected release or variant does not contain this document',
  /**
   * Label for the "Unpublish" document action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'action.unpublish.label': 'Unpublish',
  /** Fallback tooltip for the Unpublish document action when publish is invoked for a document with live edit enabled.*/
  'action.unpublish.live-edit.disabled':
    'This document has live edit enabled and cannot be unpublished',
  /**
   * Description for the archived release banner, rendered when viewing the history of a version document from the publihed view
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.archived-release.description':
    'This document version belongs to the archived <VersionBadge>{{title}}</VersionBadge> release',
  /**
   * Description for the archived scheduled draft banner, rendered when viewing the history of a cardinality one release document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.archived-scheduled-draft.description': 'This scheduled draft is archived',
  /**
   * The explanation displayed when a user attempts to create a new draft document, but the draft model is not switched on
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.choose-new-document-destination.cannot-create-draft-document':
    'Cannot create a draft document.',
  /**
   * The explanation displayed when a user attempts to create a new published document, but the schema type doesn't support live-editing
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.choose-new-document-destination.cannot-create-published-document':
    'Cannot create a published document.',
  /**
   * The prompt displayed when a user must select a different perspective in order to create a document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.choose-new-document-destination.choose-destination':
    'Choose a destination for this document:',
  /**
   * The explanation displayed when a user attempts to create a new document in a release, but the selected release is inactive
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.choose-new-document-destination.release-inactive':
    'The <VersionBadge>{{title}}</VersionBadge> release is not active.',
  /**
   * The text for the restore button on the deleted document banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.deleted-document-banner.restore-button.text': 'Restore most recent revision',
  /**
   * The text content for the deleted document banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.deleted-document-banner.text': 'This document has been deleted.',
  /**
   * The text content for the deprecated document type banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.deprecated-document-type-banner.text': 'This document type has been deprecated.',
  /**
   * The text for publish action for discarding the version
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.live-edit-draft-banner.discard.tooltip': 'Discard draft to continue editing.',
  /**
   * The text for publish action for the draft banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.live-edit-draft-banner.publish.tooltip': 'Publish draft to continue editing.',

  /**
   * The text content for the live edit document when it's a draft
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.live-edit-draft-banner.text':
    'The type <strong>{{schemaType}}</strong> has <code>liveEdit</code> enabled, but a draft version of this document exists. Publish or discard the draft in order to continue live editing it.',
  /**
   * The label for the "compare draft" action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.obsolete-draft.actions.compare-draft.text': 'Compare draft',
  /**
   * Tooltip when compare draft is disabled because the published document does not exist
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.obsolete-draft.actions.compare-draft.tooltip':
    "The published document doesn't exist, so this draft can't be compared.",
  /**
   * The label for the "discard draft" action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.obsolete-draft.actions.discard-draft.text': 'Discard draft',
  /**
   * The label for the "publish draft" action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.obsolete-draft.actions.publish-draft.text': 'Publish draft',
  /**
   * The warning displayed when editing a document that has an obsolete draft because the draft model is not switched on
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.obsolete-draft.draft-model-inactive.text':
    'The workspace does not have drafts enabled, but a draft version of this document exists.',
  /**
   * The text content for the paused scheduled draft banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.paused-scheduled-draft.text':
    'Schedule paused while editing. Press Schedule to reactivate or pick a new date.',
  /**
   * The text for the permission check banner if the user only has one role, and it does not allow publishing this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.permission-check-banner.missing-permission_create_one':
    'Your role <Roles/> does not have permission to publish this document.',
  /**
   * The text for the permission check banner if the user only has multiple roles, but they do not allow publishing this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.permission-check-banner.missing-permission_create_other':
    'Your roles <Roles/> do not have permission to publish this document.',
  /**
   * The text for the permission check banner if the user only has one role, and it does not allow editing this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.permission-check-banner.missing-permission_update_one':
    'Your role <Roles/> does not have permission to edit this document.',
  /**
   * The text for the permission check banner if the user only has multiple roles, but they do not allow editing this document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.permission-check-banner.missing-permission_update_other':
    'Your roles <Roles/> do not have permission to edit this document.',
  /**
   * The pending text for the request permission button that appears for viewer roles
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.permission-check-banner.request-permission-button.sent': 'Editor request sent',
  /**
   * The text for the request permission button that appears for viewer roles
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.permission-check-banner.request-permission-button.text': 'Ask to edit',
  /**
   * Action that switches from the published perspective to drafts
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.published.see-draft.action': 'View draft',
  /**
   * Banner shown for non-live-edit documents with a published sibling in the published perspective
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.published.see-draft.text': 'This is a published document. Switch to drafts to edit it.',
  /**
   * Description for the archived release banner, rendered when viewing the history of a version document from the published view
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.published-release.description':
    "You are viewing a read-only document that was published as part of <VersionBadge>{{title}}</VersionBadge>. It can't be edited",
  /** The text for the reload button */
  'banners.reference-changed-banner.reason-changed.reload-button.text': 'Reload reference',
  /** The text for the reference change banner if the reason is that the reference has been changed */
  'banners.reference-changed-banner.reason-changed.text':
    'This reference has changed since you opened it.',
  /** The text for the close button */
  'banners.reference-changed-banner.reason-removed.close-button.text': 'Close reference',
  /** The text for the reference change banner if the reason is that the reference has been deleted */
  'banners.reference-changed-banner.reason-removed.text':
    'This reference has been removed since you opened it.',
  /**
   * The text that appears for the action button to add the current document to the global bundle, this happens when user is viewing an anonymous bundle
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.action.add-to-bundle': 'Add to bundle',
  /**
   * The text that appears for the action button to add the current document to the global release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.action.add-to-release': 'Add to release',
  /**
   * The text that appears for the action button to add the current document to the global release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.action.open-to-edit': 'Open release to edit',
  /**
   * Toast description in case an error occurs when adding a document to a release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.error.description':
    'An error occurred when adding document to the release: {{message}}',
  /**
   * Toast title in case an error occurs when adding a document to a release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.error.title': 'Error adding document to release',
  /** The text for the banner that appears when a document only has versions but is in a draft or published pinned release */
  'banners.release.navigate-to-edit-description': 'The document only exists in the',
  /** The text for the banner that appears when a document only has versions but is in a draft or published pinned release */
  'banners.release.navigate-to-edit-description-end_one': 'release',
  /** The text for the banner that appears when a document only has versions but is in a draft or published pinned release */
  'banners.release.navigate-to-edit-description-end_other': 'releases',
  /**
   * The text for the banner that appears when there are multiple versions but no drafts or published, only one extra releases
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.navigate-to-edit-description-multiple_one':
    'This document is part of the <VersionBadge/> release and {{count}} more release.',
  /**
   * The text for the banner that appears when there are multiple versions but no drafts or published, more than one extra releases
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.navigate-to-edit-description-multiple_other':
    'This document is part of the <VersionBadge/> release and {{count}} more releases',
  /**
   * The kind of an agent bundle, before its chip in the not-in-release banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.lead.bundle': 'bundle',
  /**
   * The word before a release's chip in the release banners ("the release [Winter sale]"). The chip renders it on one line
   * with the name, so the sentences leave it out.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.lead.release': 'release',
  /** The text for the banner that appears when a document is not part of any release
   * @deprecated – no longer in use
   * */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  'banners.release.navigate-to-edit-description-none': 'This document is not part of any release',
  /**
   * The text for the banner that appears when a document only has one version but is in a draft or published pinned release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.navigate-to-edit-description-single':
    'This document is part of the <VersionBadge/> release',
  /**
   * The text for the banner that appears when a document is not in the current global release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.not-in-release': 'Not in the <VersionBadge>{{title}}</VersionBadge> release.',
  /**
   * The not-in-release banner with Variants on: the chip carries the kind ("release") before the name
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.not-in-release-yet':
    "This document isn't in the <VersionBadge>{{title}}</VersionBadge> yet.",
  /**
   * The not-in-release banner with Variants on, for a scheduled release: it can't take new documents, so there is no "yet"
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.not-in-release-scheduled':
    "This document isn't in the <VersionBadge>{{title}}</VersionBadge>.",
  /**
   * Description of toast that will appear in case of latency between the user adding a document to a release and the UI reflecting it
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.waiting.description':
    'Please hold tight while the document is added to the release. It should not take longer than a few seconds.',
  /**
   * Title of toast that will appear in case of latency between the user adding a document to a release and the UI reflecting it
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.release.waiting.title': 'Adding document to release…',
  /**
   * The text for the revision not found banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.revision-not-found.description':
    "We couldn't find the document revision selected, please select another entry from the history list.",
  /**
   * The text content for the scheduled draft override banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.scheduled-draft-override-banner.text':
    'A scheduled draft for this document exists. If you publish changes now they will be overwritten when the schedule runs.',
  /**
   * The text content for the unpublished document banner when is part of a release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.unpublished-release-banner.text':
    'This document will be unpublished as part of the <VersionBadge>{{title}}</VersionBadge> release.',
  /**
   * The text content for the unpublished document banner letting the user know that the current published version is being shown
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.unpublished-release-banner.text-with-published':
    'Showing the current <strong>published</strong> version:',
  /**
   * The text that appears for the action button to add the current document to the selected variant
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.action.add-to-variant': 'Create variant',
  /**
   * The action on the variant-not-found banner: clears the selected variant, back to the Default content
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.action.back-to-default': 'Back to Default',
  /**
   * The variant banner's action while the document inventory is open: a link at the end of the
   * banner's sentence that opens the inventory's Create variant form, filled in for the variant
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.action.create-in-document-inventory': 'Create it in the document inventory.',
  /**
   * The action on the banner of a scheduled (locked) release: opens the release in the Releases tool
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.action.open-release': 'Open release',
  /**
   * The action on the Published banner when the selected variant has a draft: switches to Drafts, keeping the variant
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.action.switch-to-drafts': 'Switch to Drafts',
  /**
   * The text for the banner that appears when the selected variant matches no variant definition
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- the key stays defined for older studios and locale packages
  'banners.variant.definition-not-found':
    'The selected variant <VariantName>{{name}}</VariantName> could not be found.',
  /**
   * The text for the banner that appears when the selected variant matches no variant definition (it was deleted, or the URL names one that never existed)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.definition-not-found-unknown': 'The selected variant no longer exists.',
  /**
   * Toast description in case an error occurs when adding a document to a variant
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.error.description':
    'An error occurred when adding document to the variant: {{message}}',
  /**
   * Toast title in case an error occurs when adding a document to a variant
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.error.title': 'Error adding document to variant',
  /**
   * Added after the variant banner's sentence while the Create variant form in the document
   * inventory is open for the variant: the banner drops its own Create action and points to the
   * form instead
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.finish-in-document-inventory': 'Finish creating it in the document inventory.',
  /**
   * The word before a variant's chip in the variant banners ("the variant [Alpha]"), kept on one line with the chip
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.lead.variant': 'variant',
  /**
   * The text for the banner that appears when a document is not in the selected variant
   * @deprecated no longer in use. Kept with its original tags: published translations still carry
   * them, so reusing the key with other tags would break those locales.
   */
  // oxlint-disable-next-line no-deprecated -- the key stays defined for older studios and locale packages
  'banners.variant.not-in-variant':
    'No <PerspectiveTitle>{{perspectiveTitle}}</PerspectiveTitle> variant document exists for <VariantBadge>{{variantTitle}}</VariantBadge>.',
  /**
   * The text for the banner that appears in Drafts when the document has no draft for the selected variant.
   * `VariantBadge` renders the word "variant" and the variant's chip.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-drafts':
    'This document has no draft for the <VariantBadge>{{variantTitle}}</VariantBadge> yet. Create one to start editing.',
  /**
   * The variant banner in a scheduled release, which is locked. `ReleaseBadge` renders the word "release" and the release's chip
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-locked-release':
    'The scheduled <ReleaseBadge>{{releaseTitle}}</ReleaseBadge> is locked. Unschedule it to add a version for the <VariantBadge>{{variantTitle}}</VariantBadge>.',
  /**
   * The variant banner in Published, for a document without Drafts (live edit, or drafts off): the variant is created in place
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-published':
    'This document has no published version for the <VariantBadge>{{variantTitle}}</VariantBadge> yet. Create one to start editing.',
  /**
   * The variant banner in Published when the variant has no draft either: the action creates the draft and switches to Drafts
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-published-create-in-drafts':
    'This document has no published version for the <VariantBadge>{{variantTitle}}</VariantBadge> yet. Create one in <DraftsBadge>{{draftsTitle}}</DraftsBadge> to start editing.',
  /**
   * The variant banner in Published when the variant has a draft: the action switches to Drafts
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-published-switch-to-drafts':
    'This document has no published version for the <VariantBadge>{{variantTitle}}</VariantBadge> yet. Its draft is in <DraftsBadge>{{draftsTitle}}</DraftsBadge>.',
  /**
   * The variant banner in an open release (at a time, not yet scheduled) when the document has no version for the variant in it
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-release':
    'This document has no version for the <VariantBadge>{{variantTitle}}</VariantBadge> in the <ReleaseBadge>{{releaseTitle}}</ReleaseBadge> yet. Create one to start editing.',
  /**
   * The variant banner in an ASAP release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-release-asap':
    'This document has no version for the <VariantBadge>{{variantTitle}}</VariantBadge> in the ASAP <ReleaseBadge>{{releaseTitle}}</ReleaseBadge> yet. Create one to start editing.',
  /**
   * The variant banner in an undecided release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.not-in-variant-release-undecided':
    'This document has no version for the <VariantBadge>{{variantTitle}}</VariantBadge> in the undecided <ReleaseBadge>{{releaseTitle}}</ReleaseBadge> yet. Create one to start editing.',
  /**
   * The variant banner's sentence in Drafts without its instruction, followed by the link into the
   * document inventory while the inventory is open
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.statement.no-draft':
    'This document has no draft for the <VariantBadge>{{variantTitle}}</VariantBadge> yet.',
  /**
   * The variant banner's sentence in Published without its instruction, followed by the link into the document inventory
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.statement.no-published-version':
    'This document has no published version for the <VariantBadge>{{variantTitle}}</VariantBadge> yet.',
  /**
   * The variant banner's sentence in an open release without its instruction, followed by the link into the document inventory
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.statement.no-release-version':
    'This document has no version for the <VariantBadge>{{variantTitle}}</VariantBadge> in the <ReleaseBadge>{{releaseTitle}}</ReleaseBadge> yet.',
  /**
   * The variant banner's sentence in an ASAP release without its instruction, followed by the link into the document inventory
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.statement.no-release-version-asap':
    'This document has no version for the <VariantBadge>{{variantTitle}}</VariantBadge> in the ASAP <ReleaseBadge>{{releaseTitle}}</ReleaseBadge> yet.',
  /**
   * The variant banner's sentence in an undecided release without its instruction, followed by the link into the document inventory
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.statement.no-release-version-undecided':
    'This document has no version for the <VariantBadge>{{variantTitle}}</VariantBadge> in the undecided <ReleaseBadge>{{releaseTitle}}</ReleaseBadge> yet.',
  /**
   * Description of toast that will appear while the document is added to the variant
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.waiting.description':
    'Please hold tight while the document is added to the variant. It should not take longer than a few seconds.',
  /**
   * Title of toast that will appear while the document is added to the variant
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'banners.variant.waiting.title': 'Adding document to variant…',
  /** Browser/tab title when creating a new document of a given type */
  'browser-document-title.new-document': 'New {{schemaType}}',
  /** Browser/tab title when editing a document where the title cannot be resolved from preview configuration */
  'browser-document-title.untitled-document': 'Untitled',

  /**
   * The action menu button aria-label
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.action-menu-button.aria-label': 'Open document actions',
  /**
   * The action menu button tooltip
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.action-menu-button.tooltip': 'Document actions',

  /**
   * The aria-label for the collapse pane button on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.focus-pane-button.aria-label.collapse': 'Exit focus mode (show navigation)',
  /**
   * The aria-label for the focus pane button on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.focus-pane-button.aria-label.focus': 'Enter focus mode (hide navigation)',

  /**
   * The tooltip for the collapse pane button on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.focus-pane-button.tooltip.collapse': 'Exit focus mode',
  /**
   * The tooltip for the focus pane button on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.focus-pane-button.tooltip.focus': 'Enter focus mode',
  /**
   * The aria-label for the split pane button on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.split-pane-button.aria-label': 'Split pane right',
  /**
   * The tool tip for the split pane button on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.split-pane-button.tooltip': 'Split pane right',
  /**
   * The title for the close button on the split pane on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.split-pane-close-button.title': 'Close split pane',
  /**
   * The title for the close group button on the split pane on the document panel header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'buttons.split-pane-close-group-button.title': 'Close pane group',
  /**
   * The text for the canvas linked banner action button
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.edit-in-canvas-action': 'Edit in Canvas',
  /**
   * The text for the canvas linked banner when the document in editable mode
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.editable.linked-text': 'This document can be edited in Canvas.',
  /**
   * The description for the canvas linked banner popover in editable mode
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.editable.popover-description':
    'Canvas lets you write freely, then update content in Studio without manual field-by-field copying.',
  /**
   * The heading for the canvas linked banner popover in editable mode
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.editable.popover-heading': 'Free-form writing',
  /**
   * The text for the canvas linked banner when the document is a draft
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.linked-text.draft': 'This draft document is linked to Canvas',
  /**
   * The text for the canvas linked banner when the document is a live document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.linked-text.published': 'This live document is linked to Canvas',
  /**
   * The text for the canvas linked banner when the document is a version document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.linked-text.version': 'This version document is linked to Canvas',
  /**
   * The text for the canvas linked banner popover button
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.popover-button-text': 'Learn more',
  /**
   * The description for the canvas linked banner popover
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.popover-description':
    'Canvas lets you author in a free-form editor that automatically maps back to the Studio as structured content - as you type.',
  /**
   * The heading for the canvas linked banner popover
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'canvas.banner.popover-heading': 'Idea first authoring',
  /**
   * The description for the changes banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'changes.banner.description':
    'Showing the history for the <strong>{{perspective}}</strong> version of this document.',
  /**
   * The tooltip for the changes banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'changes.banner.tooltip':
    'This view shows the changes that occurred in a specific version of this document. Select a different version to see its changes',
  /** The label used in the changes inspector for the from selector */
  'changes.from.label': 'From',
  /**
   * The label for the history tab in the changes inspector
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'changes.tab.history': 'History',
  /**
   * The label for the review tab in the changes inspector
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'changes.tab.review-changes': 'Review changes',
  /** The label used in the changes inspector for the to selector */
  'changes.to.label': 'To',

  /**
   * The error message shown when the specified document comparison mode is not supported
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-version.error.invalidModeParam':
    '"{{input}}" is not a supported document comparison mode.',
  /**
   * The error message shown when the next document for comparison could not be extracted from the URL
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-version.error.invalidNextDocumentParam': 'The next document parameter is invalid.',
  /**
   * The error message shown when the document comparison URL could not be parsed
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-version.error.invalidParams.title': 'Unable to compare documents',
  /**
   * The error message shown when the previous document for comparison could not be extracted from the URL
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-version.error.invalidPreviousDocumentParam':
    'The previous document parameter is invalid.',
  /**
   * The error message shown when releases failed to load
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-version.error.loadReleases.title': 'Failed to load releases',
  /**
   * The error message shown when document versions or variants failed to load
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-version.error.loadVersions.title': 'Failed to load versions',
  /**
   * The text for the tooltip when the "Compare versions" action for a document is disabled
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.menu-item.disabled-reason':
    'There are no other versions of this document to compare.',
  /**
   * The text for the "Compare versions" action for a document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.menu-item.title': 'Compare versions',
  /**
   * The string used to label draft documents
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.status.draft': 'Draft',
  /**
   * The string used to label published documents
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.status.published': 'Published',
  /**
   * The title used when comparing versions of a document, with Content Variants on
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.comparison-view.title': 'Comparison view',
  /**
   * The title used when comparing versions of a document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.title': 'Compare versions',
  /**
   * The next side of Compare versions before a version is picked to compare with
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.empty.description': 'Pick a version above to compare with',
  /**
   * The next side's picker in Compare versions before a version is picked
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.picker.placeholder': 'Pick a version',
  /**
   * A side's picker in Compare versions when the URL names a version that does not exist
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.picker.missing': 'Missing version',
  /**
   * A side of Compare versions whose version no longer exists
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.missing-version': 'This version no longer exists. Pick another one above.',
  /**
   * The label before the left side's picker in Compare versions: the version the other side is compared against
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.side.reference': 'Reference',
  /**
   * The label before the right side's picker in Compare versions: the version whose changes are marked
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'compare-versions.side.compared': 'Comparing with',

  /**
   * The text in the "Cancel" button in the confirm delete dialog that cancels the action and closes the dialog
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cancel-button.text': 'Cancel',
  /**
   * Used in `confirm-delete-dialog.cdr-summary.title`
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-summary.document-count_one': '1 document',
  /**
   * Used in `confirm-delete-dialog.cdr-summary.title`
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-summary.document-count_other': '{{count}} documents',
  /**
   * The text that appears in the subtitle `<summary>` that lists the datasets below the title
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-summary.subtitle_one': 'Dataset: {{datasets}}',
  /**
   * The text that appears in the subtitle `<summary>` that lists the datasets below the title
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-summary.subtitle_other': 'Datasets: {{datasets}}',
  /** The text that appears in the subtitle `<summary>` that lists the datasets below the title */
  'confirm-delete-dialog.cdr-summary.subtitle_unavailable_one': 'Unavailable dataset',
  /** The text that appears in the subtitle `<summary>` that lists the datasets below the title */
  'confirm-delete-dialog.cdr-summary.subtitle_unavailable_other': 'Unavailable datasets',
  /**
   * The text that appears in the title `<summary>` that includes the list of CDRs (singular)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-summary.title_one': '{{documentCount}} in another dataset',
  /**
   * The text that appears in the title `<summary>` that includes the list of CDRs (plural)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-summary.title_other': '{{documentCount}} in {{count}} datasets',
  /**
   * Appears when hovering over the copy button to copy
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-table.copy-id-button.tooltip': 'Copy ID to clipboard',
  /**
   * The header for the dataset column in the list of cross-dataset references found
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-table.dataset.label': 'Dataset',
  /**
   * The header for the document ID column in the list of cross-dataset references found
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-table.document-id.label': 'Document ID',
  /**
   * The toast title when the copy button has been clicked but copying failed
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-table.id-copied-toast.title-failed': 'Failed to copy document ID',
  /**
   * The header for the project ID column in the list of cross-dataset references found
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.cdr-table.project-id.label': 'Project ID',
  /**
   * The text in the "Delete anyway" button in the confirm delete dialog that confirms the action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-anyway-button.text_delete': 'Delete all versions anyway',
  /**
   * The text in the "Delete anyway" button when the document only has a single version
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-anyway-button.text_delete_one': 'Delete anyway',
  /**
   * The text in the "Delete anyway" button when the document has multiple versions
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-anyway-button.text_delete_other': 'Delete all versions anyway',
  /**
   * The text in the "Unpublish anyway" button in the confirm delete dialog that confirms the action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-anyway-button.text_unpublish': 'Unpublish anyway',
  /**
   * The text in the "Delete now" button in the confirm delete dialog that confirms the action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-button.text_delete': 'Delete all versions',
  /**
   * The text in the "Delete now" button when the document only has a single version
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-button.text_delete_one': 'Delete document',
  /**
   * The text in the "Delete now" button when the document has multiple versions
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-button.text_delete_other': 'Delete all versions',
  /**
   * The text in the "Unpublish now" button in the confirm delete dialog that confirms the action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirm-button.text_unpublish': 'Unpublish now',
  /**
   * If no referring documents are found, this text appears above the cancel and confirmation buttons
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirmation.text_delete':
    'Are you sure you want to delete all the versions of this document?',
  /**
   * The confirmation text when the document only has a single version
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirmation.text_delete_one':
    'Are you sure you want to delete this document?',
  /**
   * The confirmation text when the document has multiple versions
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirmation.text_delete_other':
    'Are you sure you want to delete all the versions of this document?',
  /**
   * If no referring documents are found, this text appears above the cancel and confirmation buttons
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.confirmation.text_unpublish':
    'Are you sure you want to unpublish “<DocumentTitle/>”?',
  /**
   * The text body of the error dialog.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.error.message.text':
    'An error occurred while loading referencing documents.',
  /**
   * The text in the retry button of the confirm delete dialog if an error occurred.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.error.retry-button.text': 'Retry',
  /**
   * The header of the confirm delete dialog if an error occurred while the confirm delete dialog was open.
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.error.title.text': 'Error',
  /**
   * The header of the confirm delete dialog
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.header.text_delete': 'Delete document?',
  /**
   * The header of the confirm delete dialog
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.header.text_unpublish': 'Unpublish document?',
  /**
   * The text that appears while the referring documents are queried
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.loading.text': 'Looking for referring documents…',
  /**
   * Shown if there are references to other documents but the user does not have the permission to see the relevant document IDs
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.other-reference-count.title_one': '1 other reference not show',
  /**
   * Shown if there are references to other documents but the user does not have the permission to see the relevant document IDs
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.other-reference-count.title_other': '{{count}} other references not shown',
  /**
   * Text in the tooltip of this component if hovering over the info icon
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.other-reference-count.tooltip':
    "We can't display metadata for these references due to a missing access token for the related datasets.",
  /**
   * Appears when unable to render a document preview in the referring document list
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.preview-item.preview-unavailable.subtitle': 'ID: {{documentId}}',
  /**
   * Appears when unable to render a document preview in the referring document list
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.preview-item.preview-unavailable.title': 'Preview unavailable',
  /**
   * Warns the user of affects to other documents if the action is confirmed (delete)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.referential-integrity-disclaimer.text_delete':
    'If you delete this document, documents that refer to it will no longer be able to access it.',
  /**
   * Warns the user of affects to other documents if the action is confirmed (unpublish)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.referential-integrity-disclaimer.text_unpublish':
    'If you unpublish this document, documents that refer to it will no longer be able to access it.',
  /**
   * Tells the user the count of how many other referring documents there are before listing them. (singular)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.referring-document-count.text_one':
    '1 document refers to “<DocumentTitle/>”',
  /**
   * Tells the user the count of how many other referring documents there are before listing them. (plural)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.referring-document-count.text_other':
    '{{count}} documents refer to “<DocumentTitle/>”',
  /**
   * Describes the list of documents that refer to the one trying to be deleted (delete)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.referring-documents-descriptor.text_delete':
    'You may not be able to delete “<DocumentTitle/>” because the following documents refer to it:',
  /**
   * Describes the list of documents that refer to the one trying to be deleted (unpublish)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-delete-dialog.referring-documents-descriptor.text_unpublish':
    'You may not be able to unpublish “<DocumentTitle/>” because the following documents refer to it:',

  /**
   * The text for the cancel button in the confirm dialog used in document action shortcuts if none is provided
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-dialog.cancel-button.fallback-text': 'Cancel',
  /**
   * The text for the confirm button in the confirm dialog used in document action shortcuts if none is provided
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'confirm-dialog.confirm-button.fallback-text': 'Confirm',

  /** For the default structure definition, the title for the "Content" pane */
  'default-definition.content-title': 'Content',

  /** The text shown if there was an error while getting the document's title via a preview value */
  'doc-title.error.text': 'Error: {{errorMessage}}',
  /**
   * The text shown if the preview value for a document is non-existent or empty
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'doc-title.fallback.text': 'Untitled',
  /**
   * The text shown if a document's title via a preview value cannot be determined due to an unknown schema type
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'doc-title.unknown-schema-type.text': 'Unknown schema type: {{schemaType}}',

  /**
   * Accessibility label for the close button of the "Inspect" inspector
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.close-button.aria-label': 'Close inspector',
  /**
   * Tooltip text shown for the close button of the document inspector
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.close-button.tooltip': 'Close',
  /**
   * Accessibility label and tooltip of the button on the top line of the "Inspect" inspector, which copies the whole document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.copy-document-button.label': 'Copy document',
  /**
   * Accessibility label and tooltip of the button of a line in the "Inspect" inspector, right after it copied the line's value
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.copy-value-button.copied': 'Copied',
  /**
   * Accessibility label and tooltip of the button that copies the value of a line in the "Inspect" inspector
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.copy-value-button.label': 'Copy value',
  /**
   * Title of the toast shown when the "Inspect" inspector could not copy a line's value
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.copy-value-toast.title-failed': 'Failed to copy value',
  /**
   * The title shown in the dialog header, when inspecting a valid document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.dialog.title': 'Inspecting <DocumentTitle/>',
  /**
   * The title shown in the dialog header, when the document being inspected is not created yet/has no value
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.dialog.title-no-value': 'No value',
  /**
   * Accessibility label for the close button shown when an inspector panel failed to render
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.error.close-button.aria-label': 'Close panel',
  /**
   * Text explaining that the inspector panel failed to render
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.error.description': 'An error occurred while rendering this panel.',
  /**
   * Label for the button that attempts to render the inspector panel again
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.error.retry-button.text': 'Retry',
  /**
   * The title shown in the inspector panel header when the panel failed to render
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.error.title': 'Something went wrong',
  /**
   * Title of the "Inspect" inspector, shown in its header and in the menu item that opens it
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.menu-item.title': 'Inspect',
  /**
   * the placeholder text for the search input of the "Inspect" inspector
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.search.placeholder': 'Search',
  /**
   * The "parsed" view mode, meaning the JSON is searchable, collapsible etc
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.view-mode.parsed': 'Parsed',
  /**
   * The "raw" view mode, meaning the JSON is presented syntax-highlighted, but with no other features - optimal for copying
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-inspector.view-mode.raw-json': 'Raw JSON',

  /** Placeholder of the filter input in the variants and releases menus of the document header */
  'document-panel-navigation.filter-placeholder': 'Find',
  /**
   * Placeholder of the search field in the releases menu of the document header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.filter-placeholder': 'Search releases…',
  /**
   * Label of the releases menu trigger in the document header when no release is selected
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.button.text': 'Releases',
  /**
   * A scheduled release in the releases menu of the document header: its title and publish date
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.item.title-with-date': '{{title}} · {{date}}',
  /**
   * Section header listing the releases the document has a version in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.section.in-releases_one': 'In {{count}} release',
  /**
   * Section header listing the releases the document has a version in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.section.in-releases_other': 'In {{count}} releases',
  /**
   * Tooltip on the "In 0 releases" section header of the releases menu in the document header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.section.no-releases-tooltip':
    "This document isn't in any release yet. Pick one below to add it.",
  /**
   * Section header listing the releases the document has a version in, with how many
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.section.with-document':
    'Releases with this document ({{count}})',
  /**
   * Section header listing the releases the document has no version in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.section.other': 'Other releases',
  /**
   * Section header listing the releases the document can be added to, when it is in none yet
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.section.add-to': 'Add this document to',
  /**
   * Section header listing the releases the document can be added to, below the ones it is already in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.releases.section.add-to-more': 'Add to more releases',
  /**
   * Placeholder of the search field in the scheduled drafts menu of the document header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.scheduled-drafts.filter-placeholder': 'Search scheduled drafts…',
  /**
   * Label of the scheduled drafts menu trigger in the document header when none is open
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.scheduled-drafts.button.text': 'Scheduled drafts',
  /**
   * Section header listing the dates the scheduled drafts of the document go out
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.scheduled-drafts.section.scheduled-for': 'Scheduled for',
  /**
   * Placeholder of the search field in the variants menu of the document header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.filter-placeholder': 'Search variant definitions…',
  /**
   * Label of the variants menu trigger in the document header when no variant is selected
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.button.text': 'Variants',
  /**
   * Section header listing the variants the document has versions in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.section.has-variants_one': 'Has {{count}} variant',
  /**
   * Section header listing the variants the document has versions in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.section.has-variants_other': 'Has {{count}} variants',
  /**
   * Tooltip on the "Has no variants" section header of the variants menu in the document header
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.section.no-variants-tooltip':
    "This document doesn't have any variants yet. Pick one below to create a variant",
  /**
   * Section header listing the variants the document has versions in, with how many
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.section.of-document': 'Variants of this document ({{count}})',
  /**
   * Section header listing the variants the document has no version in
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.section.other': 'Other variants',
  /**
   * Tooltip on the version count of a variants menu item. `{{bundles}}` lists the bundle titles
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.versions-tooltip_one': '{{count}} version: {{bundles}}',
  /**
   * Tooltip on the version count of a variants menu item. `{{bundles}}` lists the bundle titles
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-panel-navigation.variants.versions-tooltip_other': '{{count}} versions: {{bundles}}',

  /**
   * The text for when a form is hidden
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.form-hidden': 'This form is hidden',
  /**
   * Fallback title shown when a form title is not provided
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.form-title-fallback': 'Untitled',
  /**
   * The text for when the form view is loading a document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.loading': 'Loading document…',
  /**
   * The description of the sync lock toast on the form view
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-lock-toast.description':
    'Please hold tight while the document is synced. This usually happens right after the document has been published, and it should not take more than a few seconds',
  /**
   * The title of the sync lock toast on the form view
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-lock-toast.title': 'Syncing document…',
  /**
   * Description of the toast shown when recent edits haven't synced for a while (still retrying)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-pending.description':
    "We'll keep trying. Your changes are kept in your browser in the meantime.",
  /**
   * Title of the toast shown when recent edits haven't synced for a while (still retrying)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-pending.title': "Your changes aren't saving",
  /**
   * Description of the toast shown when the connection is back and buffered edits are being submitted
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-recovering.description':
    'Editing resumes as soon as your changes are saved.',
  /**
   * Title of the toast shown when the connection is back and buffered edits are being submitted
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-recovering.title': 'Saving your changes…',
  /**
   * Description of the toast shown when edits have been unsynced long enough that editing is locked
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-stalled.description':
    'Editing is paused until they save. Your changes are kept in your browser, so keep this tab open while we keep trying.',
  /**
   * Title of the toast shown when edits have been unsynced long enough that editing is locked
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document-view.form-view.sync-stalled.title': "Your changes still aren't saving",

  /**
   * The description for the document favorite action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document.favorites.add-to-favorites': 'Add to favorites',
  /**
   * The description for the document unfavorite action
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document.favorites.remove-from-favorites': 'Remove from favorites',

  /**
   * Details about a singleton document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document.singleton.details': 'This is a singleton document with id "{{documentGroupId}}"',
  /**
   * The label describing singleton documents
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'document.singleton.label': 'Singleton',

  /**
   * The description for the events inspector when we can't load the document so we default to compare with published
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'events.compare-with-published.description':
    "We're unable to load the changes for this document, probably due to history retention policy of your plan, this shows you how the <strong>{{version}}</strong> version compares to the <strong>published</strong> version.",

  /**
   * The title for the events inspector when we can't load the document so we default to compare with published
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'events.compare-with-published.title': 'Comparing with published',

  /**
   * The title for the menu items that will be shown when expanding a publish release event to inspect the document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'events.inspect.release': 'Inspect <VersionBadge>{{releaseTitle}}</VersionBadge> document',
  /**
   * The title for the menu items that will be shown when expanding a publish draft event to inspect the draft document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'events.open.draft': 'Open <VersionBadge>draft</VersionBadge> document',
  /**
   * The title for the menu items that will be shown when expanding a publish release event to inspect the release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'events.open.release': 'Open <VersionBadge>{{releaseTitle}}</VersionBadge> release',
  /**
   * The text for the add reference item in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.add-reference-item': 'Add item',
  /**
   * The aria-label for the incoming references list
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.list-label': 'Incoming references of type {{type}}',
  /**
   * The text for the no items in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.no-items': 'No items',
  /**
   * The text for the reference from in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.reference-from': 'Reference from {{type}}',
  /**
   * The text for the schema type not found in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.schema-type-not-found': 'Schema type {{type}} not found',
  /**
   * The text for the type to search in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.type-to-search': 'Type to search',
  /**
   * The text for the loading state in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.types-loading': 'Loading documents...',
  /**
   * The text for the loading state in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.types-loading-cross-dataset': 'Loading cross dataset documents...',
  /**
   * The text for the no references defined in the incoming references input
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-input.types-not-defined':
    'No incoming references defined for this type, see the docs for more information.',

  /**
   * The text shown if there are no incoming references in the inspector
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-pane.no-references': 'No incoming references found.',
  /**
   * The text shown if there are no incoming references for a type
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-pane.no-references-found': 'No references of this type found.',
  /**
   * The text shown if there is no schema type found for a document in the incoming references pane
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'incoming-references-pane.schema-type-not-found': 'Schema type {{type}} not found',
  /** The loading messaging for when the tooltip is still loading permission info */
  'insufficient-permissions-message-tooltip.loading-text': 'Loading…',

  /** --- Menu items --- */
  /** The menu item group title to use for the Action menu items */
  'menu-item-groups.actions-group': 'Actions',
  /** The menu item group title to use for the Layout menu items */
  'menu-item-groups.layout-group': 'Layout',
  /** The menu item group title to use for the Sort menu items */
  'menu-item-groups.sorting-group': 'Sort',

  /** The menu item title to use the compact view */
  'menu-items.layout.compact-view': 'Compact view',
  /** The menu item title to use the detailed view */
  'menu-items.layout.detailed-view': 'Detailed view',
  /** The menu item title that restores the structure-configured default layout */
  'menu-items.layout.restore-default': 'Default view',
  /** Tooltip shown when the restore-default layout item is disabled (default already in use) */
  'menu-items.layout.restore-default.disabled-reason': 'Already using the default view',
  /** The menu item title to Sort by Created */
  'menu-items.sort-by.created': 'Sort by Created',
  /** The menu item title to Sort by Last Edited */
  'menu-items.sort-by.last-edited': 'Sort by Last Edited',
  /** The menu item title that restores the structure-configured default sort order */
  'menu-items.sort-by.restore-default': 'Default sort',
  /** Tooltip shown when the restore-default sort item is disabled (default already in use) */
  'menu-items.sort-by.restore-default.disabled-reason': 'Already using the default sort order',

  /** The link text of the no document type screen that appears directly below the subtitle */
  'no-document-types-screen.link-text': 'Learn how to add a document type →',
  /** The subtitle of the no document type screen that appears directly below the title */
  'no-document-types-screen.subtitle': 'Please define at least one document type in your schema.',

  /** The title of the no document type screen */
  'no-document-types-screen.title': 'No document types',

  /**
   * Text shown on back button visible on smaller breakpoints
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'pane-header.back-button.text': 'Back',
  /** tooltip text (via `title` attribute) for the menu button */
  'pane-header.context-menu-button.tooltip': 'Show menu',
  /** Appears in a document list pane header if there are more than one option for create. This is the label for that menu */
  'pane-header.create-menu.label': 'Create',
  /** Tooltip displayed on the create new button in document lists */
  'pane-header.create-new-button.tooltip': 'Create new document',
  /** The `aria-label` for the disabled button in the pane header if create permissions are granted */
  'pane-header.disabled-created-button.aria-label': 'Insufficient permissions',
  /** The text shown in the tooltip of pane item previews of documents if there are unpublished edits */
  'pane-item.draft-status.has-draft.tooltip': 'Edited <RelativeTime/>',
  /** The text shown in the tooltip of pane item previews of documents if there are no unpublished edits */
  'pane-item.draft-status.no-draft.tooltip': 'No unpublished edits',
  /** The subtitle tor pane item previews if there isn't a matching schema type found */
  'pane-item.missing-schema-type.subtitle': 'Document: <Code>{{documentId}}</Code>',
  /** The title tor pane item previews if there isn't a matching schema type found */
  'pane-item.missing-schema-type.title': 'No schema found for type <Code>{{documentType}}</Code>',
  /** The text shown in the tooltip of pane item previews of documents if there are unpublished edits */
  'pane-item.published-status.has-published.tooltip': 'Published <RelativeTime/>',
  /** The text shown in the tooltip of pane item previews of documents if there are no unpublished edits */
  'pane-item.published-status.no-published.tooltip': 'No unpublished edits',
  /**
   * The text used in the document header title if there is an error
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-header-title.error.text': 'Error: {{error}}',
  /**
   * The text used in the document header title if creating a new item
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-header-title.new.text': 'New {{schemaType}}',
  /** The text used in the document header title if no other title can be determined */
  'panes.document-header-title.untitled.text': 'Untitled',
  /** The help text saying that we have given up on automatic retry */
  'panes.document-list-pane.error.max-retries-attempted':
    'Not automatically retrying after {{count}} unsuccessful attempts.',
  /** The help text saying that we'll retry fetching the document list */
  'panes.document-list-pane.error.retrying': 'Retrying…',
  /** The error text on the document list pane */
  'panes.document-list-pane.error.text': 'Encountered an error while fetching documents.',
  /** The error text on the document list pane */
  'panes.document-list-pane.error.text.dev': 'Error: <Code>{{error}}</Code>',
  /** The error text on the document list pane if the browser appears to be offlline */
  'panes.document-list-pane.error.text.offline': 'The Internet connection appears to be offline.',
  /** The error title on the document list pane */
  'panes.document-list-pane.error.title': 'Could not fetch list items',
  /** The help text saying that we'll retry fetching the document list */
  'panes.document-list-pane.error.will-retry-automatically_one': 'Retrying…',
  'panes.document-list-pane.error.will-retry-automatically_other': 'Retrying… (#{{count}}).',
  /** The text of the document list pane if more than a maximum number of documents are returned */
  'panes.document-list-pane.max-items.text': 'Displaying a maximum of {{limit}} documents',
  /** The text of the document list pane if no documents are found for a specified type */
  'panes.document-list-pane.no-documents-of-type.text': 'No documents of this type',
  /** The text of the document list pane if no documents are found */
  'panes.document-list-pane.no-documents.text': 'No results found',
  /** The text of the document list pane if no documents are found matching specified criteria */
  'panes.document-list-pane.no-matching-documents.text': 'No matching documents',
  /** The search input for the search input on the document list pane */
  'panes.document-list-pane.reconnecting': 'Trying to connect…',
  /** The aria-label for the search input on the document list pane */
  'panes.document-list-pane.search-input.aria-label': 'Search list',
  /** The search input for the search input on the document list pane */
  'panes.document-list-pane.search-input.placeholder': 'Search list',
  /** The aria-label for the sort-order control shown beneath the document list search input */
  'panes.document-list-pane.search-ordering.aria-label': 'Change search result ordering',
  /** The label for the sort-order control beneath the search input, summarising the applied ordering (e.g. "Sorted by relevance") */
  'panes.document-list-pane.search-ordering.label': 'Sorted by {{order}}',
  /** The label for the relevance (best match) option in the document list search sort-order control */
  'panes.document-list-pane.search-ordering.relevance': 'Relevance',
  /** The sort-order control summary shown when results are ranked by relevance */
  'panes.document-list-pane.search-ordering.summary-relevance': 'Sorted by relevance',
  /** The tooltip text shown when a sort menu item references fields not present in the current schema */
  'panes.document-list-pane.sort-order.disabled-reason':
    'This sorting option uses fields that are not part of this document type',
  /**
   * The summary title when displaying an error for a document operation result
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.error.summary.title': 'Details',
  /**
   * The text when a generic operation failed (fallback, generally not shown)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-error': 'An error occurred during {{context}}',
  /**
   * The text when a delete operation failed
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-error_delete':
    'An error occurred while attempting to delete this document. This usually means that there are other documents that refers to it.',
  /**
   * The text when an unpublish operation failed
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-error_unpublish':
    'An error occurred while attempting to unpublish this document. This usually means that there are other documents that refers to it.',
  /**
   * The text when a generic operation succeeded (fallback, generally not shown)
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success': 'Successfully performed {{op}} on document',
  /**
   * The text when copy document ID operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_copy-id': 'Document ID copied to clipboard',
  /**
   * The text when copy URL operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_copy-url': 'Document URL copied to clipboard',
  /** @deprecated no longer in use */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_createVersion':
    '<Strong>{{title}}</Strong> was added to the release',
  /**
   * The text when a delete operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_delete':
    'The document was successfully deleted',
  /**
   * The text when a discard changes operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_discardChanges':
    'All changes has now been discarded. The discarded draft can still be recovered from history',
  /**
   * The text when a duplicate operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_duplicate':
    'The document was successfully duplicated',
  /**
   * The text when a publish operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_publish':
    '<Strong>{{title}}</Strong> was published',
  /**
   * The text when a publish operation succeeded in an anonymous version
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_publishVersion': 'Version was published',
  /**
   * The text when a restore operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_restore':
    '<Strong>{{title}}</Strong> was restored',
  /**
   * The text when an unpublish operation succeeded
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_unpublish':
    '<Strong>{{title}}</Strong> was unpublished. A draft has been created from the latest published revision.',
  /**
   * The text when an unpublish operation succeeded for a document in a release
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-success_unpublishVersion':
    'Version will be unpublished when the release is published',
  /**
   * The document title shown when document title is "undefined" in operation message
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-operation-results.operation-undefined-title': 'Untitled',
  /** The loading message for the document not found pane */
  'panes.document-pane.document-not-found.loading': 'Loading document…',
  /** The loading message shown while the document targeted by the selected variant is resolving */
  'panes.document-pane.variant-target.loading': 'Loading document…',
  /** The text of the document not found pane if the schema is known */
  'panes.document-pane.document-not-found.text':
    'The document type is not defined, and a document with the <Code>{{id}}</Code> identifier could not be found.',
  /** The title of the document not found pane if the schema is known */
  'panes.document-pane.document-not-found.title': 'The document was not found',
  /**
   * The text of the document not found pane if the schema is not found
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-pane.document-unknown-type.text':
    'This document has the schema type <Code>{{documentType}}</Code>, which is not defined as a type in the local content studio schema.',
  /**
   * The title of the document not found pane if the schema is not found or unknown
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-pane.document-unknown-type.title':
    'Unknown document type: <Code>{{documentType}}</Code>',
  /**
   * The title of the document not found pane if the schema is unknown
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'panes.document-pane.document-unknown-type.without-schema.text':
    'This document does not exist, and no schema type was specified for it.',
  /** Default message shown while resolving the structure definition for an asynchronous node */
  'panes.resolving.default-message': 'Loading…',
  /** Message shown in place of the structure while a document opened from a link is being found in it */
  'panes.resolving.finding-document-message': 'Finding the document in the structure…',
  /** Message shown while resolving the structure definition for an asynchronous node and it is taking a while (more than 5s) */
  'panes.resolving.slow-resolve-message': 'Still loading…',
  /** The text to display when type is missing */
  'panes.unknown-pane-type.missing-type.text':
    'Structure item is missing required <Code>type</Code> property.',
  /** The title of the unknown pane */
  'panes.unknown-pane-type.title': 'Unknown pane type',
  /** The text to display when type is unknown */
  'panes.unknown-pane-type.unknown-type.text':
    'Structure item of type <Code>{{type}}</Code> is not a known entity.',

  /**
   * The text for the "Open preview" action for a document
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'production-preview.menu-item.title': 'Open preview',

  /**
   * The text for the confirm button in the request permission dialog used in the permissions banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'request-permission-dialog.confirm-button.text': 'Send request',
  /**
   * The description text for the request permission dialog used in the permissions banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'request-permission-dialog.description.text':
    "Your request will be sent to the project administrator(s). If you'd like, you can also include a note",
  /**
   * The header/title for the request permission dialog used in the permissions banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'request-permission-dialog.header.text': 'Ask for edit access',
  /** The text describing the note input for the request permission dialog used in the permissions banner */
  'request-permission-dialog.note-input.description.text': "If you'd like, you can add a note",
  /**
   * The placeholder for the note input in the request permission dialog used in the permissions banner
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'request-permission-dialog.note-input.placeholder.text': 'Add note...',
  /**
   * The error/warning text in the request permission dialog when the user's request has been declined
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'request-permission-dialog.warning.denied.text':
    'Your request to access this project has been declined.',
  /**
   * The error/warning text in the request permission dialog when the user's request has been denied due to too many outstanding requests
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'request-permission-dialog.warning.limit-reached.text':
    "You've reached the limit for role requests across all projects. Please wait before submitting more requests or contact an administrator for assistance.",

  /**
   * Label for button when status is saved
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'status-bar.document-status-pulse.status.saved.text': 'Saved',
  /**
   * Label for button when status is syncing
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'status-bar.document-status-pulse.status.syncing.text': 'Saving...',
  /** Accessibility label indicating when the document was last published, in relative time, eg "3 weeks ago" */
  'status-bar.publish-status-button.last-published-time.aria-label':
    'Last published {{relativeTime}}',
  /** Text for tooltip showing explanation of timestamp/relative time, eg "Last published <RelativeTime/>" */
  'status-bar.publish-status-button.last-published-time.tooltip': 'Last published <RelativeTime/>',
  /** Accessibility label indicating when the document was last updated, in relative time, eg "2 hours ago" */
  'status-bar.publish-status-button.last-updated-time.aria-label': 'Last updated {{relativeTime}}',
  /** Text for tooltip showing explanation of timestamp/relative time, eg "Last updated <RelativeTime/>" */
  'status-bar.publish-status-button.last-updated-time.tooltip': 'Last updated <RelativeTime/>',
  /** Aria label for the button */
  'status-bar.review-changes-button.aria-label': 'Review changes',
  /** Label for button when status is saved */
  'status-bar.review-changes-button.status.saved.text': 'Saved!',
  /** Label for button when status is syncing */
  'status-bar.review-changes-button.status.syncing.text': 'Saving...',
  /** Text for the secondary text for tooltip for the button */
  'status-bar.review-changes-button.tooltip.changes-saved': 'Changes saved',
  /** Primary text for tooltip for the button */
  'status-bar.review-changes-button.tooltip.text': 'Review changes',

  /** The text that appears in side the documentation link */
  'structure-error.docs-link.text': 'View documentation',
  /** Labels the error message or error stack of the structure error screen */
  'structure-error.error.label': 'Error',
  /** The header that appears at the top of the error screen */
  'structure-error.header.text': 'Encountered an error while reading structure',
  /** The text in the reload button to retry rendering the structure */
  'structure-error.reload-button.text': 'Reload',
  /** Labels the structure path of the structure error screen */
  'structure-error.structure-path.label': 'Structure path',

  /**
   * The aria label for the menu button in the timeline item
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'timeline-item.menu-button.aria-label': 'Open action menu',
  /**
   * The text for the tooltip in menu button the timeline item
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'timeline-item.menu-button.tooltip': 'Actions',
  /**
   * The text for the collapse action in the timeline item menu
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'timeline-item.menu.action-collapse': 'Collapse',
  /**
   * The text for the expand action in the timeline item menu
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'timeline-item.menu.action-expand': 'Expand',

  /**
   * The text for the published event menu tooltip when the release is not found
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'timeline-item.not-found-release.tooltip': 'Release with id "{{releaseId}}" not found',

  /**
   * The text for the "Inline changes" action, which is used to toggle the visibility of content diffs inside inputs
   * @deprecated no longer in use
   */
  // oxlint-disable-next-line no-deprecated -- kept for studios on older versions that still read it
  'toggle-inline-changes.menu-item.title': 'Inline changes',
})

/**
 * @alpha
 */
export type StructureLocaleResourceKeys = keyof typeof structureLocaleStrings

export default structureLocaleStrings
